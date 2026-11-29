// 중계 서버(Cloudflare Worker) 주소. 끝에 / 없이.
// 로컬 중계 서버(npx wrangler@4 dev)로 테스트하려면 http://localhost:8787 로 바꾸고,
// index.html의 Content-Security-Policy connect-src에도 같은 주소를 넣어야 합니다.
window.CAPSULE_CONFIG = {
  API_BASE: "https://today-capsule.nishatodawn.workers.dev",
};
