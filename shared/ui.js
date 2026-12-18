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
