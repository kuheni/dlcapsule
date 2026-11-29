// 이용약관·개인정보처리방침 (4개 국어)
(() => {
  "use strict";

  const UPDATED = "2026-11-29";

  const TERMS = {
    ko: {
      title: "이용약관 및 개인정보처리방침",
      back: "← 오늘의 캡슐로 돌아가기",
      updated: "최종 수정일",
      sections: [
        ["이용약관", null],
        ["1. 서비스 소개", [
          "오늘의 캡슐(이하 '이 사이트')은 DLsite 여성향 작품을 하루 한 번 무작위로 소개하고, 생일에 발매된 작품을 찾아 주는 비공식 팬사이트입니다.",
          "이 사이트는 개인이 운영하며, DLsite 및 주식회사 에이시스와는 관계가 없습니다.",
        ]],
        ["2. 이용 대상", [
          "이 사이트에는 성인 대상 작품 정보가 포함되어 있습니다. 성인만 이용할 수 있습니다.",
        ]],
        ["3. 상표와 저작권", [
          "DLsite는 주식회사 에이시스의 등록상표입니다.",
          "이 사이트에 표시되는 작품 정보와 표지 이미지의 권리는 각 권리자에게 있습니다.",
          "표지 이미지는 DLsite 서버에서 직접 불러와 표시하며, 이 사이트에 복사하거나 저장하지 않습니다.",
        ]],
        ["4. 수익 활동", [
          "이 사이트는 광고, 제휴(어필리에이트) 링크 등 어떠한 수익 활동도 하지 않습니다.",
        ]],
        ["5. 작품 정보", [
          "작품 정보는 DLsite에 공개된 정보를 볼 때마다 실시간으로 조회해 표시합니다. 이 사이트는 작품 정보를 수집하거나 저장하지 않습니다.",
          "작품 구매 등은 DLsite에서 이루어지며, DLsite의 이용약관이 적용됩니다.",
        ]],
        ["6. 면책", [
          "이 사이트는 있는 그대로 제공되며, 정보의 정확성·완전성·지속적인 이용 가능성을 보장하지 않습니다.",
          "이 사이트 이용으로 발생한 손해에 대해 운영자는 책임을 지지 않습니다.",
        ]],
        ["7. 변경 및 종료", [
          "이 약관과 서비스는 예고 없이 변경되거나 종료될 수 있습니다.",
          "권리자의 요청, 법적 문제, DLsite 정책 변경 등 문제가 발생하면 운영자는 사전 안내 없이 서비스의 전부 또는 일부를 즉시 중단하거나 종료할 수 있습니다.",
        ]],
        ["개인정보처리방침", null],
        ["1. 수집하지 않는 정보", [
          "이 사이트는 이름, 이메일, 연락처 등 개인을 식별할 수 있는 정보를 수집하지 않습니다.",
          "생일 작품 검색에 입력한 생일(월·일)은 DLsite 검색에만 사용되며, 이 사이트와 중계 서버 어디에도 저장되지 않습니다.",
        ]],
        ["2. 이용자의 브라우저에 저장되는 정보", [
          "localStorage: 오늘 뽑은 작품 번호와 날짜, 언어 설정. 이 정보는 서버로 전송되지 않으며 브라우저 설정에서 언제든 삭제할 수 있습니다.",
          "sessionStorage: 성인 확인 결과. 탭이나 브라우저를 닫으면 삭제됩니다.",
          "분석 도구나 광고용 쿠키는 사용하지 않습니다.",
        ]],
        ["3. 외부 서비스", [
          "GitHub Pages(사이트 호스팅)와 Cloudflare Workers(작품 정보 중계 서버)를 이용합니다. 접속 기록은 각 회사의 개인정보처리방침에 따라 처리됩니다.",
          "작품 정보는 DLsite(주식회사 에이시스)에서 조회합니다. 표지 이미지를 표시할 때 이용자의 브라우저가 DLsite 서버에 직접 접속합니다.",
          "글꼴은 Google Fonts에서 불러옵니다.",
          "과도한 호출을 막기 위해 중계 서버(Cloudflare)가 접속 IP별 요청 횟수를 1분 단위로 셉니다. 이 횟수는 저장하지 않습니다.",
        ]],
      ],
    },
    ja: {
      title: "利用規約・プライバシーポリシー",
      back: "← 今日のカプセルに戻る",
      updated: "最終更新日",
      sections: [
        ["利用規約", null],
        ["1. サービスについて", [
          "今日のカプセル（以下「本サイト」）は、DLsiteの女性向け作品を1日1回ランダムに紹介し、誕生日に発売された作品を探せる非公式ファンサイトです。",
          "本サイトは個人が運営しており、DLsiteおよび株式会社エイシスとは一切関係ありません。",
        ]],
        ["2. 対象", [
          "本サイトには成人向け作品の情報が含まれます。成人の方のみご利用いただけます。",
        ]],
        ["3. 商標・著作権", [
          "DLsiteは株式会社エイシスの登録商標です。",
          "本サイトに表示される作品情報および表紙画像の権利は、各権利者に帰属します。",
          "表紙画像はDLsiteのサーバーから直接読み込んで表示しており、本サイトに複製・保存していません。",
        ]],
        ["4. 収益活動", [
          "本サイトは広告やアフィリエイトリンクなど、一切の収益活動を行っていません。",
        ]],
        ["5. 作品情報", [
          "作品情報はDLsiteで公開されている情報を、表示のたびにリアルタイムで取得しています。本サイトは作品情報を収集・保存しません。",
          "作品の購入などはDLsite上で行われ、DLsiteの利用規約が適用されます。",
        ]],
        ["6. 免責", [
          "本サイトは現状のまま提供され、情報の正確性・完全性・継続的な利用可能性を保証しません。",
          "本サイトの利用により生じた損害について、運営者は責任を負いません。",
        ]],
        ["7. 変更・終了", [
          "本規約およびサービスは、予告なく変更・終了する場合があります。",
          "権利者からの要請、法的な問題、DLsiteの方針変更などの問題が生じた場合、運営者は事前の告知なくサービスの全部または一部を直ちに停止・終了することがあります。",
        ]],
        ["プライバシーポリシー", null],
        ["1. 収集しない情報", [
          "本サイトは、氏名・メールアドレス・連絡先など個人を特定できる情報を収集しません。",
          "誕生日作品検索で入力した誕生日（月・日）はDLsiteの検索にのみ使われ、本サイトおよび中継サーバーのどこにも保存されません。",
        ]],
        ["2. ブラウザに保存される情報", [
          "localStorage：今日引いた作品番号と日付、言語設定。サーバーには送信されず、ブラウザの設定からいつでも削除できます。",
          "sessionStorage：年齢確認の結果。タブやブラウザを閉じると削除されます。",
          "アクセス解析ツールや広告用Cookieは使用していません。",
        ]],
        ["3. 外部サービス", [
          "GitHub Pages（サイトのホスティング）とCloudflare Workers（作品情報の中継サーバー）を利用しています。アクセスログは各社のプライバシーポリシーに従って処理されます。",
          "作品情報はDLsite（株式会社エイシス）から取得しています。表紙画像の表示時には、ご利用のブラウザがDLsiteのサーバーに直接接続します。",
          "フォントはGoogle Fontsから読み込んでいます。",
          "過剰なアクセスを防ぐため、中継サーバー（Cloudflare）がIPアドレスごとのリクエスト数を1分単位で数えています。この回数は保存しません。",
        ]],
      ],
    },
    en: {
      title: "Terms of Use & Privacy Policy",
      back: "← Back to Today's Capsule",
      updated: "Last updated",
      sections: [
        ["Terms of Use", null],
        ["1. About this site", [
          "Today's Capsule (\"this site\") is an unofficial fan site that introduces one random DLsite otome/josei work per day and finds works released on your birthday.",
          "This site is run by an individual and is not affiliated with DLsite or EISYS, Inc.",
        ]],
        ["2. Who can use it", [
          "This site contains information about adult works. It may only be used by adults.",
        ]],
        ["3. Trademarks and copyright", [
          "DLsite is a registered trademark of EISYS, Inc.",
          "All rights to the work information and cover images shown on this site belong to their respective owners.",
          "Cover images are loaded directly from DLsite's servers and are not copied or stored by this site.",
        ]],
        ["4. No revenue", [
          "This site makes no revenue of any kind, including ads or affiliate links.",
        ]],
        ["5. Work information", [
          "Work information is fetched in real time from what DLsite makes publicly available, every time it is shown. This site does not collect or store work information.",
          "Purchases are made on DLsite and are subject to DLsite's terms.",
        ]],
        ["6. Disclaimer", [
          "This site is provided as is, with no guarantee of accuracy, completeness, or continued availability.",
          "The operator is not liable for any damages arising from the use of this site.",
        ]],
        ["7. Changes and termination", [
          "These terms and the service may be changed or ended without notice.",
          "If a problem arises, such as a request from a rights holder, a legal issue, or a change in DLsite's policies, the operator may immediately suspend or end all or part of the service without prior notice.",
        ]],
        ["Privacy Policy", null],
        ["1. Information we don't collect", [
          "This site does not collect personally identifiable information such as names, email addresses, or contact details.",
          "The birthday (month and day) you enter for the birthday search is used only for the DLsite search and is never stored by this site or its relay server.",
        ]],
        ["2. Information stored in your browser", [
          "localStorage: today's work number and date, and your language setting. This is never sent to a server and can be deleted at any time in your browser settings.",
          "sessionStorage: your age confirmation. It is deleted when you close the tab or browser.",
          "No analytics tools or advertising cookies are used.",
        ]],
        ["3. Third-party services", [
          "This site uses GitHub Pages (hosting) and Cloudflare Workers (relay server for work information). Access logs are handled under each company's privacy policy.",
          "Work information is fetched from DLsite (EISYS, Inc.). When cover images are shown, your browser connects directly to DLsite's servers.",
          "Fonts are loaded from Google Fonts.",
          "To prevent abuse, the relay server (Cloudflare) counts requests per IP address in one-minute windows. These counts are not stored.",
        ]],
      ],
    },
    zh: {
      title: "使用条款与隐私政策",
      back: "← 返回今日扭蛋",
      updated: "最后更新日期",
      sections: [
        ["使用条款", null],
        ["1. 关于本网站", [
          "今日扭蛋（以下简称\"本网站\"）是一个非官方粉丝网站，每天随机介绍一部DLsite女性向作品，并可查找生日当天发售的作品。",
          "本网站由个人运营，与DLsite及株式会社EISYS（エイシス）没有任何关系。",
        ]],
        ["2. 使用对象", [
          "本网站包含成人作品信息，仅限成年人使用。",
        ]],
        ["3. 商标与著作权", [
          "DLsite是株式会社EISYS的注册商标。",
          "本网站显示的作品信息及封面图片的权利归各权利人所有。",
          "封面图片直接从DLsite服务器加载显示，本网站不进行复制或保存。",
        ]],
        ["4. 营利活动", [
          "本网站不进行任何营利活动，包括广告和联盟（推广）链接。",
        ]],
        ["5. 作品信息", [
          "作品信息在每次显示时从DLsite公开的信息中实时获取。本网站不收集或保存作品信息。",
          "作品的购买等行为在DLsite上进行，适用DLsite的使用条款。",
        ]],
        ["6. 免责声明", [
          "本网站按现状提供，不保证信息的准确性、完整性或持续可用性。",
          "对于因使用本网站而产生的任何损失，运营者不承担责任。",
        ]],
        ["7. 变更与终止", [
          "本条款及服务可能在不另行通知的情况下变更或终止。",
          "如发生权利人提出要求、法律问题、DLsite政策变更等问题，运营者可不经事先通知，立即暂停或终止全部或部分服务。",
        ]],
        ["隐私政策", null],
        ["1. 不收集的信息", [
          "本网站不收集姓名、电子邮箱、联系方式等可识别个人身份的信息。",
          "生日作品搜索中输入的生日（月·日）仅用于DLsite搜索，本网站及中继服务器均不保存。",
        ]],
        ["2. 保存在浏览器中的信息", [
          "localStorage：今天抽到的作品编号和日期、语言设置。这些信息不会发送到服务器，可随时在浏览器设置中删除。",
          "sessionStorage：年龄确认结果。关闭标签页或浏览器后即被删除。",
          "不使用分析工具或广告Cookie。",
        ]],
        ["3. 第三方服务", [
          "本网站使用GitHub Pages（网站托管）和Cloudflare Workers（作品信息中继服务器）。访问日志依照各公司的隐私政策处理。",
          "作品信息从DLsite（株式会社EISYS）获取。显示封面图片时，您的浏览器会直接连接DLsite服务器。",
          "字体从Google Fonts加载。",
          "为防止过度访问，中继服务器（Cloudflare）会以1分钟为单位统计每个IP地址的请求次数。该次数不会被保存。",
        ]],
      ],
    },
  };

  const LANGS = [["ko", "한국어"], ["ja", "日本語"], ["zh", "中文"], ["en", "English"]];
  let lang;
  try { lang = JSON.parse(localStorage.getItem("tc_lang")); } catch { /* 무시 */ }
  if (!TERMS[lang]) {
    const n = (navigator.language || "ko").toLowerCase();
    lang = n.startsWith("ja") ? "ja" : n.startsWith("zh") ? "zh" : n.startsWith("ko") ? "ko" : "en";
  }

  function render() {
    const T = TERMS[lang];
    document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
    document.title = T.title;
    const root = document.getElementById("terms");
    root.innerHTML = "";
    const h1 = document.createElement("h1");
    h1.className = "panel-title";
    h1.textContent = T.title;
    root.appendChild(h1);
    const upd = document.createElement("p");
    upd.className = "hint";
    upd.textContent = `${T.updated}: ${UPDATED}`;
    root.appendChild(upd);
    T.sections.forEach(([head, items]) => {
      const h = document.createElement(items ? "h3" : "h2");
      h.className = items ? "terms-h3" : "terms-h2";
      h.textContent = head;
      root.appendChild(h);
      if (items) {
        const ul = document.createElement("ul");
        items.forEach((txt) => { const li = document.createElement("li"); li.textContent = txt; ul.appendChild(li); });
        root.appendChild(ul);
      }
    });
    document.getElementById("back").textContent = T.back;
    document.querySelectorAll("#terms-lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
  }

  const row = document.getElementById("terms-lang");
  LANGS.forEach(([code, name]) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = name; b.dataset.lang = code;
    b.addEventListener("click", () => {
      lang = code;
      try { localStorage.setItem("tc_lang", JSON.stringify(code)); } catch { /* 무시 */ }
      render();
    });
    row.appendChild(b);
  });
  render();
})();
