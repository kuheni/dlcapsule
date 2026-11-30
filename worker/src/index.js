// 오늘의 캡슐 - DLsite 중계 서버 (Cloudflare Worker)
// 요청이 올 때마다 DLsite 공개 작품 정보를 조회해서 결과를 바로 넘겨준다.
// 아무 데이터도 저장하거나 캐시하지 않는다.

const AJAX = "https://www.dlsite.com/girls/product/info/ajax?product_id=";
const SEARCH = "https://www.dlsite.com/girls/fsr/ajax/=/";
const UA = { "User-Agent": "today-capsule fan site (non-commercial)" };
const BATCH = 100;      // 한 번에 조회할 작품 번호 수
const MAX_TRIES = 3;    // 조건에 맞는 작품을 못 찾으면 최대 몇 번 다시 조회할지 (무료 요금제 처리 시간 한도 고려)

// 작품 번호 범위. 신작(8자리)을 더 자주 뽑는다.
const RANGES = [
  { fmt: (n) => "RJ" + String(n).padStart(8, "0"), lo: 1000000, hi: 1780000, weight: 0.8 },
  { fmt: (n) => "RJ" + String(n).padStart(6, "0"), lo: 100000, hi: 999999, weight: 0.2 },
];

const TYPES = { voice: ["SOU"], manga: ["MNG"], both: ["SOU", "MNG"] };

function randomId() {
  const range = Math.random() < RANGES[0].weight ? RANGES[0] : RANGES[1];
  const n = range.lo + Math.floor(Math.random() * (range.hi - range.lo + 1));
  return range.fmt(n);
}

// 번역판은 original_workno(원작 번호)가 있거나 is_parent/is_child로 표시된다.
function isOriginal(w) {
  const ti = w.translation_info || {};
  return !ti.original_workno && !ti.is_parent && !ti.is_child;
}

// 사이트에 보여줄 수 있는 작품인지 (여성향, 종류 일치, 홍보 거부 아님, 판매 중, 원작, 표지 있음)
function isShowable(w, types) {
  return (
    w &&
    w.site_id === "girls" &&
    types.includes(w.work_type) &&
    w.affiliate_deny === 0 &&
    w.on_sale !== 0 &&
    isOriginal(w) &&
    w.work_image && !w.work_image.includes("no_img")
  );
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  const ok = allowed.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : allowed[0] || "null",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    Vary: "Origin",
  };
}

function json(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

function pickFields(id, w) {
  return {
    id,
    title: w.work_name,
    titleMasked: w.work_name_masked || w.work_name,
    date: (w.regist_date || "").slice(0, 10),
    image: w.work_image ? "https:" + w.work_image.replace(/^https?:/, "") : null,
    type: w.work_type,
    age: w.age_category, // 1=전연령 2=R15 3=R18
    url: `https://www.dlsite.com/girls/work/=/product_id/${id}.html`,
  };
}

async function fetchInfo(ids) {
  const res = await fetch(AJAX + ids.join(","), { headers: UA });
  if (!res.ok) throw new Error("dlsite " + res.status);
  const data = await res.json();
  return data && !Array.isArray(data) ? data : {};
}

async function randomWork(types) {
  for (let t = 0; t < MAX_TRIES; t++) {
    const data = await fetchInfo(Array.from({ length: BATCH }, randomId));
    const hits = Object.entries(data).filter(([, w]) => isShowable(w, types));
    if (hits.length) {
      const [id, w] = hits[Math.floor(Math.random() * hits.length)];
      return pickFields(id, w);
    }
  }
  return null;
}

const SUBREQ_LIMIT = 48; // 무료 요금제의 요청 1건당 외부 접속 한도(50)보다 조금 낮게

// "MM-DD"가 실제로 있는 월·일인지 (2/29 허용)
function isMonthDay(s) {
  if (!/^\d{2}-\d{2}$/.test(s || "")) return false;
  const [m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(2000, m - 1, d));
  return dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

// 2003년부터 올해까지, 그 월·일이 실제로 있고 이미 지난 날짜 목록 (최신 연도부터)
function datesFor(md) {
  const [m, d] = md.split("-").map(Number);
  const limit = Date.now() + 86400000; // 시간대 차이를 고려해 하루 여유
  const out = [];
  for (let y = new Date().getUTCFullYear() + 1; y >= 2003; y--) {
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCMonth() !== m - 1 || dt.getTime() > limit) continue;
    out.push(`${y}-${md}`);
  }
  return out;
}

// 특정 날짜 하루에 발매된 작품 번호 (DLsite 검색 첫 페이지만 사용. robots.txt가 허용하는 범위)
async function idsOnDate(date, types) {
  let path = `${SEARCH}regist_date_start/${date}/regist_date_end/${date}/`;
  types.forEach((tp, i) => { path += `work_type%5B${i}%5D/${tp}/`; });
  path += "per_page/100/";
  const res = await fetch(path, { headers: UA });
  if (!res.ok) throw new Error("dlsite " + res.status);
  const text = await res.text(); // JSON을 풀지 않고 작품 번호만 뽑아 처리 시간을 줄인다.
  return [...new Set(text.match(/RJ\d{6,8}(?=\.html)/g) || [])];
}

// 여러 해의 같은 월·일에 발매된 작품을 한 번에 찾는다.
async function birthdayWorks(md, types) {
  const dates = datesFor(md);
  const dateOf = new Map(); // 작품 번호 -> 검색한 날짜
  let failed = 0;

  const queue = [...dates];
  const run = async () => {
    while (queue.length) {
      const date = queue.shift();
      try {
        for (const id of await idsOnDate(date, types)) if (!dateOf.has(id)) dateOf.set(id, date);
      } catch {
        failed++;
      }
    }
  };
  await Promise.all([run(), run(), run(), run()]); // DLsite에 부담을 덜 주려고 동시에 4개 연도씩

  // 모은 작품 번호를 100개씩 묶어서 작품 정보를 조회한다.
  const ids = [...dateOf.keys()];
  const maxBatches = Math.max(0, SUBREQ_LIMIT - dates.length);
  const works = [];
  for (let i = 0; i < ids.length && i / BATCH < maxBatches; i += BATCH) {
    const chunk = ids.slice(i, i + BATCH);
    let info;
    try {
      info = await fetchInfo(chunk);
    } catch {
      failed++;
      continue;
    }
    // DLsite가 날짜 조건을 무시하는 경우를 대비해 발매일이 정확히 그날인 작품만 남긴다.
    for (const id of chunk) {
      const w = info[id];
      if (isShowable(w, types) && (w.regist_date || "").startsWith(dateOf.get(id))) works.push(pickFields(id, w));
    }
  }
  return { works, failed, total: dates.length };
}

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request, env);
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    const url = new URL(request.url);

    // 같은 IP에서 너무 많이 호출하면 잠시 거절한다. 횟수는 Cloudflare가 1분 단위로만 세고 저장하지 않는다.
    if (env.LIMITER) {
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const { success } = await env.LIMITER.limit({ key: ip });
      if (!success) return json({ error: "rate_limited" }, 429, cors);
    }

    try {
      // 생일 작품: 본문에 "MM-DD|종류"를 받는다. 주소(URL)에 날짜가 남지 않도록 POST로만 받는다.
      if (url.pathname === "/birthday" && request.method === "POST") {
        const [md, type] = (await request.text()).trim().split("|");
        if (!isMonthDay(md)) return json({ error: "bad_date" }, 400, cors);
        return json(await birthdayWorks(md, TYPES[type] || TYPES.both), 200, cors);
      }

      if (request.method !== "GET") return json({ error: "not_found" }, 404, cors);

      // 작품 하나 다시 조회 (오늘 이미 뽑은 작품을 다시 보여줄 때)
      if (url.pathname === "/work") {
        const id = url.searchParams.get("id") || "";
        if (!/^RJ\d{6,8}$/.test(id)) return json({ error: "bad_id" }, 400, cors);
        const w = (await fetchInfo([id]))[id];
        if (!w || w.site_id !== "girls") return json({ error: "no_match" }, 404, cors);
        return json(pickFields(id, w), 200, cors);
      }

      if (url.pathname === "/random") {
        const work = await randomWork(TYPES[url.searchParams.get("type")] || TYPES.both);
        if (!work) return json({ error: "no_match" }, 404, cors);
        return json(work, 200, cors);
      }

      return json({ error: "not_found" }, 404, cors);
    } catch (e) {
      return json({ error: "upstream" }, 502, cors);
    }
  },
};
