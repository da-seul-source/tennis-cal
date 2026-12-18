/* tenniszip 공통 화면 도우미. 모양은 /shared/ui.css */

/* 글자를 HTML 에 넣을 때 꼭 거친다 */
export function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
export function el(id) { return document.getElementById(id); }

/* 아래에 잠깐 뜨는 알림. warn 이면 빨간색, 조금 더 오래 */
let toastTimer = null;
export function toast(msg, warn) {
  const t = el("toast");
  t.textContent = msg;
  t.className = "toast" + (warn ? " warn" : "");
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, warn ? 4000 : 2200);
}
export function errText(e) { return (e && (e.message || String(e))) || "잠시 후 다시 시도하세요."; }

/* "이 기기에만 저장돼요" 안내: data-local-note 가 붙은 칸마다 같은 내용을 채운다. 로그인 버튼은 [data-login] */
export const LOCAL_NOTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="ban-ic"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg><div class="ban-t"><b>이 기기에만 저장돼요</b><small>로그인하지 않아서 브라우저 기록을 지우면 사라질 수 있어요.</small></div><button type="button" class="go" data-login>로그인</button>';
export function mountLocalNotes(onLogin) {
  document.querySelectorAll("[data-local-note]").forEach(x => { x.innerHTML = LOCAL_NOTE; });
  document.addEventListener("click", e => { if (e.target.closest("[data-login]")) onLogin(e); });
}

/* 휴대폰 주소창·키보드 때문에 100vh 가 실제 화면보다 길다. 실제로 보이는 높이(--app-h)와 위치(--app-top)를 잰다.
   키보드가 올라오면 시트를 보이는 영역 안에 다시 맞추고, 누른 입력칸이 가운데 오게 스크롤한다 */
(function trackViewport() {
  const vv = window.visualViewport, root = document.documentElement;
  function set() {
    root.style.setProperty("--app-h", Math.round(vv ? vv.height : window.innerHeight) + "px");
    root.style.setProperty("--app-top", Math.round(vv ? vv.offsetTop : 0) + "px");
    // 키보드가 올라와 보이는 높이가 확 줄었으면 시트를 화면 가득 펼친다(.kb)
    root.classList.toggle("kb", !!vv && window.innerHeight - vv.height > 150);
  }
  set();
  window.addEventListener("resize", set);
  if (vv) { vv.addEventListener("resize", set); vv.addEventListener("scroll", set); }
  document.addEventListener("focusin", e => {
    const t = e.target;
    if (!t.matches || !t.matches("input, textarea, select") || !t.closest(".sh-body")) return;
    setTimeout(() => { set(); t.scrollIntoView({ block: "center", behavior: "smooth" }); }, 300);
  });
})();
