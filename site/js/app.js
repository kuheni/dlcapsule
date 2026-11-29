(() => {
  "use strict";

  const CFG = window.CAPSULE_CONFIG;
  const I18N = window.I18N;
  const LANGS = [["ko", "한국어"], ["ja", "日本語"], ["zh", "中文"], ["en", "English"]];
  const $ = (s) => document.querySelector(s);

  // HTML에 끼워 넣는 값은 모두 이스케이프한다
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // 링크·이미지는 DLsite 주소일 때만 쓴다
  const dlsiteUrl = (u) => (/^https:\/\/www\.dlsite\.com\//.test(u || "") ? u : "#");
  const imageUrl = (u) => (/^https:\/\/img\.dlsite\.jp\//.test(u || "") ? u : "");

  // ---------- 저장소 (실패해도 동작하도록 감싼다) ----------
  const store = {
    get(area, key, fallback) {
      try { const v = window[area].getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
    },
    set(area, key, val) {
      try { window[area].setItem(key, JSON.stringify(val)); } catch { /* 무시 */ }
    },
  };

  // ---------- 상태 ----------
  let lang = store.get("localStorage", "tc_lang", null) || detectLang();
  let adult = store.get("sessionStorage", "tc_adult", null); // "yes" | "no" | null
  // 표지 모자이크는 기본 켜짐
  // 오늘의 작품 종류는 접속할 때마다 보이스·ASMR로 시작한다 (저장하지 않음)
  let drawType = "voice";
  try { localStorage.removeItem("tc_prefs"); } catch { /* 예전 버전 설정 정리 */ }
  let currentWork = null;
  let countdownTimer = null;

  function detectLang() {
    const n = (navigator.language || "ko").toLowerCase();
    if (n.startsWith("ja")) return "ja";
    if (n.startsWith("zh")) return "zh";
    if (n.startsWith("ko")) return "ko";
    return "en";
  }
  const t = (key) => (I18N[lang] && I18N[lang][key]) || I18N.ko[key] || key;

  // 사용자 기기 시간대 기준 오늘 날짜
  function todayStr(d = new Date()) {
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  // ---------- 언어 ----------
  function applyLang() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
    document.title = t("siteName");
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $("#lang").value = lang;
    document.querySelectorAll(".gate-lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
    fillDays(); // 월 이름 갱신
    if (currentWork) renderWork(currentWork, false);
    renderBday();
    refreshStatus();
  }
  function setLang(l) { lang = l; store.set("localStorage", "tc_lang", l); applyLang(); }

  function buildLangControls() {
    const sel = $("#lang");
    LANGS.forEach(([code, name]) => sel.add(new Option(name, code)));
    sel.addEventListener("change", () => setLang(sel.value));
    const row = $(".gate-lang");
    LANGS.forEach(([code, name]) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = name; b.dataset.lang = code;
      b.addEventListener("click", () => setLang(code));
      row.appendChild(b);
    });
  }

  // ---------- 성인 확인 ----------
  // 성인만 이용 가능. "아니요"를 누르면 이 탭에서는 들어갈 수 없다.
  function initGate() {
    if (adult === "yes") { openApp(); return; }
    $("#gate").hidden = false;
    if (adult === "no") { blockEntry(); return; }
    $("#gate-yes").addEventListener("click", () => { adult = "yes"; store.set("sessionStorage", "tc_adult", "yes"); openApp(); });
    $("#gate-no").addEventListener("click", () => { adult = "no"; store.set("sessionStorage", "tc_adult", "no"); blockEntry(); });
  }
  function blockEntry() {
    $("#gate-ask").hidden = true;
    $("#gate-blocked").hidden = false;
  }

  function openApp() {
    $("#gate").hidden = true;
    $("#app").hidden = false;
    initControls();
    restoreToday();
  }

  // ---------- 필터·토글 ----------
  function initControls() {
    document.querySelectorAll('input[name="type"]').forEach((r) => {
      r.checked = r.value === drawType;
      r.addEventListener("change", () => { drawType = r.value; });
    });
    $("#draw").addEventListener("click", draw);
  }

  // ---------- 오늘의 작품 ----------
  // 저장하는 것은 날짜와 작품 번호뿐. 작품 정보는 매번 DLsite에서 새로 조회한다.
  function getDaily() {
    const d = store.get("localStorage", "tc_daily", null);
    return d && d.date === todayStr() ? d : null;
  }

  async function api(path) {
    const res = await fetch(CFG.API_BASE + path, { cache: "no-store" });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error(body.error || "error"); e.code = body.error; throw e; }
    return body;
  }

  async function restoreToday() {
    const daily = getDaily();
    if (!daily) { refreshStatus(); return; }
    setMachine("opened");
    try {
      const work = await api("/work?id=" + encodeURIComponent(daily.id));
      renderWork(work, false);
    } catch {
      const box = $("#result");
      box.hidden = false;
      box.innerHTML = `<p class="card error-card"></p>`;
      box.firstChild.textContent = t("error");
    }
    refreshStatus();
  }

  async function draw() {
    if (getDaily()) return;
    const btn = $("#draw");
    btn.disabled = true;
    btn.textContent = t("drawing");
    showStatus("");
    $("#result").hidden = true;
    setMachine("spinning");

    const wait = new Promise((r) => setTimeout(r, 1700));
    const params = new URLSearchParams({ type: drawType });
    // 전연령 작품은 드물어서, 못 찾으면 자동으로 몇 번 더 요청한다.
    const findWork = async () => {
      for (let i = 0; i < 6; i++) {
        try { return await api("/random?" + params); }
        catch (e) { if (e.code !== "no_match" || i === 5) throw e; }
      }
    };
    try {
      const [work] = await Promise.all([findWork(), wait]);
      store.set("localStorage", "tc_daily", { date: todayStr(), id: work.id });
      setMachine("opened");
      renderWork(work, true);
    } catch (e) {
      await wait;
      setMachine("");
      showStatus(e.code === "no_match" ? t("noMatch") : e.code === "rate_limited" ? t("tooMany") : t("error"));
    }
    btn.textContent = t("draw");
    refreshStatus();
  }

  function setMachine(state) {
    const m = $("#machine");
    m.classList.remove("spinning", "opened");
    if (state) { void m.offsetWidth; m.classList.add(state); }
  }

  function typeLabel(type) { return type === "SOU" ? t("typeVoice") : type === "MNG" ? t("typeManga") : type; }
  function ageLabel(age) { return age === 3 ? "R18" : age === 2 ? "R15" : t("ageAll"); }

  // 표지는 항상 모자이크. 한 번 누르면 3초 동안 원본을 보여 준다.
  function makeCover(work, showHint) {
    const cover = document.createElement("div");
    cover.className = "cover mosaic";
    cover.innerHTML = `<img alt="" referrerpolicy="no-referrer" loading="lazy">` +
      (showHint ? `<span class="peek-hint">${esc(t("tapToReveal"))}</span>` : "");
    const img = cover.querySelector("img");
    img.onerror = () => cover.classList.add("broken");
    const src = imageUrl(work.image);
    if (src) img.src = src; else cover.classList.add("broken");
    let timer = null;
    cover.addEventListener("click", (e) => {
      e.preventDefault();      // 생일 목록 카드 안에서는 링크로 이동하지 않고 표지만 보여 준다
      e.stopPropagation();
      cover.classList.add("peek");
      clearTimeout(timer);
      timer = setTimeout(() => cover.classList.remove("peek"), 3000);
    });
    return cover;
  }
  // 표지가 모자이크인 동안 성인 작품 제목은 DLsite가 가려 둔 제목을 쓴다
  const shownTitle = (w) => (w.age !== 1 ? w.titleMasked : w.title);

  function renderWork(work, animate) {
    currentWork = work;
    const title = shownTitle(work);
    const link = dlsiteUrl(work.url) + `?locale=${window.DLSITE_LOCALE[lang]}`;

    const box = $("#result");
    box.innerHTML = "";
    box.hidden = false;
    box.classList.toggle("pop", !!animate);

    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="info">
        <div class="badges">
          <span class="badge type">${esc(typeLabel(work.type))}</span>
          <span class="badge age a${Number(work.age) || 0}">${esc(ageLabel(work.age))}</span>
        </div>
        <h3 class="title"></h3>
        <p class="meta">${esc(t("released"))} · ${esc(work.date)}</p>
        <a class="btn btn-mint" target="_blank" rel="noopener noreferrer"></a>
      </div>`;
    card.querySelector(".title").textContent = title;
    const a = card.querySelector("a");
    a.href = link;
    a.textContent = t("viewOnDlsite") + " ↗";
    card.prepend(makeCover(work, true));
    box.appendChild(card);
  }

  // ---------- 상태 문구·카운트다운 ----------
  function showStatus(msg, kind = "msg") {
    const el = $("#status");
    el.textContent = msg;
    el.dataset.kind = kind;
  }

  function refreshStatus() {
    clearInterval(countdownTimer);
    const btn = $("#draw");
    if (!btn) return;
    if (!getDaily()) {
      btn.disabled = false;
      btn.textContent = t("draw");
      if ($("#status").dataset.kind === "count") showStatus("");
      return;
    }
    btn.disabled = true;
    btn.textContent = t("drawnToday");
    const tick = () => {
      const now = new Date();
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const ms = next - now;
      if (ms <= 0 || !getDaily()) { refreshStatus(); return; }
      const h = Math.floor(ms / 3.6e6), m = Math.floor((ms % 3.6e6) / 6e4), s = Math.floor((ms % 6e4) / 1000);
      const p = (n) => String(n).padStart(2, "0");
      showStatus(t("nextIn").replace("{t}", `${p(h)}:${p(m)}:${p(s)}`), "count");
    };
    tick();
    countdownTimer = setInterval(tick, 1000);
  }

  // ---------- 생일 작품 ----------
  // 해마다 그날 발매된 작품을 중계 서버로 한 해씩 조회해서 한 목록으로 합친다.
  // 생일과 결과는 이 페이지의 메모리에만 있고 어디에도 저장하지 않는다.
  let bdayWorks = null;
  let bdayRun = 0;
  let bdayState = null; // { done, total, failed, finished }

  async function apiPost(path, text) {
    // text/plain 본문이라 날짜가 주소(URL)에 남지 않는다.
    const res = await fetch(CFG.API_BASE + path, { method: "POST", body: text, cache: "no-store" });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || "error");
    return body;
  }

  async function searchBday(m, d, type) {
    const run = ++bdayRun;
    const p = (n) => String(n).padStart(2, "0");
    const now = new Date();
    const dates = [];
    for (let y = now.getFullYear(); y >= 2003; y--) {
      const dt = new Date(y, m - 1, d);
      if (dt.getMonth() !== m - 1 || dt > now) continue; // 윤년이 아닌 해의 2/29, 아직 오지 않은 날짜 제외
      dates.push(`${y}-${p(m)}-${p(d)}`);
    }
    bdayWorks = [];
    bdayState = { done: 0, total: dates.length, failed: 0, limited: false, finished: false };
    $("#bday-out").hidden = false;
    renderBday();

    const queue = [...dates];
    const worker = async () => {
      while (queue.length) {
        const date = queue.shift();
        try {
          const r = await apiPost("/birthday", `${date}|${type}`);
          if (run !== bdayRun) return;
          bdayWorks.push(...(r.works || []));
        } catch (e) {
          if (run !== bdayRun) return;
          bdayState.failed++;
          if (e.message === "rate_limited") bdayState.limited = true;
        }
        bdayState.done++;
        renderBday();
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]); // 동시에 4개 연도씩
    if (run !== bdayRun) return;
    bdayState.finished = true;
    renderBday();
  }

  function renderBday() {
    if (!bdayState) return;
    const s = bdayState;
    let msg;
    if (!s.finished) msg = t("bdaySearching").replace("{done}", s.done).replace("{total}", s.total);
    else if (bdayWorks.length) msg = t("bdayCount").replace("{n}", bdayWorks.length);
    else msg = t("bdayNone");
    if (s.finished && s.failed) msg += " " + t(s.limited ? "tooMany" : "bdayPartial");
    $("#bday-status").textContent = msg;

    const grid = $("#bday-grid");
    grid.innerHTML = "";
    [...bdayWorks].sort((a, b) => b.date.localeCompare(a.date)).forEach((w) => {
      const a = document.createElement("a");
      a.className = "mini";
      a.href = dlsiteUrl(w.url) + `?locale=${window.DLSITE_LOCALE[lang]}`;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.innerHTML = `
        <div class="badges">
          <span class="badge type">${esc(typeLabel(w.type))}</span>
          <span class="badge age a${Number(w.age) || 0}">${esc(ageLabel(w.age))}</span>
        </div>
        <p class="mini-title"></p>
        <p class="mini-date">${esc(w.date)}</p>`;
      a.querySelector(".mini-title").textContent = shownTitle(w);
      a.prepend(makeCover(w, false));
      grid.appendChild(a);
    });
  }

  function fillMonths() {
    const m = $("#bday-m");
    for (let i = 1; i <= 12; i++) m.add(new Option(String(i), String(i)));
    m.addEventListener("change", fillDays);
  }
  function fillDays() {
    const m = Number($("#bday-m").value || 1);
    const dSel = $("#bday-d");
    const keep = Number(dSel.value || 1);
    const max = new Date(2000, m, 0).getDate(); // 2000년은 윤년 → 2월 29일 포함
    dSel.innerHTML = "";
    for (let i = 1; i <= max; i++) dSel.add(new Option(String(i), String(i)));
    dSel.value = String(Math.min(keep, max));
  }

  function initBday() {
    fillMonths();
    fillDays();
    $("#bday-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const m = Number($("#bday-m").value), d = Number($("#bday-d").value);
      const type = (document.querySelector('input[name="btype"]:checked') || {}).value || "both";
      searchBday(m, d, type);
    });
  }

  // ---------- 시작 ----------
  buildLangControls();
  initBday();
  applyLang();
  initGate();
})();
