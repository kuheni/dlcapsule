# 오늘의 캡슐

DLsite 여성향 작품을 하루 한 번 랜덤으로 뽑아 주고, 내 생일(월·일)에 발매된 작품을 DLsite에서 찾아볼 수 있는 링크를 만들어 주는 **비공식·비상업 팬사이트**입니다.

## 구조
- `site/`: 화면(GitHub Pages). HTML, CSS, JS만 있고 빌드 과정이 없습니다.
- `worker/`: 중계 서버(Cloudflare Workers, 무료). 요청이 올 때마다 DLsite 공개 작품 정보를 조회해서 결과를 바로 넘겨줍니다. **아무것도 저장하지 않습니다.**

## 저장하는 것과 저장하지 않는 것
- DLsite 작품 데이터: 저장하지 않음. 볼 때마다 실시간으로 조회합니다.
- 표지 이미지: 저장하지 않음. DLsite 서버(`img.dlsite.jp`)에서 직접 불러옵니다.
- 생일: 저장하지 않음. 연도별 DLsite 검색 링크만 만듭니다.
- 사용자 브라우저(localStorage)에 저장하는 것: 오늘 날짜 + 뽑은 작품 번호, 필터·모자이크·언어 설정.
- 성인 확인 결과: sessionStorage에 저장합니다. 탭을 닫으면 지워지고, 다시 접속하면 다시 묻습니다.

## 배포 방법
### 1. 중계 서버 (Cloudflare)
```bash
cd worker
npx wrangler login      # 브라우저에서 Cloudflare 계정 로그인(무료 가입)
npx wrangler deploy     # 배포. https://today-capsule.<계정>.workers.dev 주소가 나옵니다
```
`worker/wrangler.toml`의 `ALLOWED_ORIGINS`에는 GitHub Pages 주소를 적습니다(기본값: `https://kuheni.github.io`).
같은 파일의 `[[ratelimits]]`는 같은 IP에서 1분에 60번까지만 호출을 허용하는 설정입니다. 이 설정은 Wrangler 4 이상에서 인식합니다(`npx wrangler`는 최신 버전을 사용합니다).

### 2. 화면 (GitHub Pages)
1. `site/js/config.js`의 `API_BASE`를 위에서 나온 Workers 주소로 바꿉니다.
   - `site/index.html`의 Content-Security-Policy에서 `connect-src`의 `https://*.workers.dev`도 그 주소로 바꾸면 더 안전합니다.
2. GitHub에 저장소를 만들고 push합니다.
3. 저장소 **Settings → Pages → Source**를 **GitHub Actions**로 선택합니다.

## 로컬 테스트
```bash
cd worker && npx wrangler@4 dev        # http://localhost:8787
cd site && python -m http.server 8000  # http://localhost:8000
```
