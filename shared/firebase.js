/* tenniszip 공통: Firebase 연결 하나. 캘린더·대진표·허브가 같은 프로젝트·같은 로그인을 쓴다 */
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.3.1/firebase-app.js";
import { initializeFirestore, getFirestore, persistentLocalCache, persistentMultipleTabManager } from "https://www.gstatic.com/firebasejs/11.3.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.3.1/firebase-auth.js";

/* 개발 사이트(dev.tenniszip.com)·내 컴퓨터인지 */
export const IS_DEV = /^dev\.|^localhost$|^127\./.test(location.hostname);

/* ── Firebase 연결 정보 ─────────────────────────────────────────
   비밀번호가 아니라 "어느 프로젝트인지" 적는 주소라 공개돼도 괜찮다.
   누가 뭘 할 수 있는지는 Firestore 보안 규칙(firestore.rules)이 정한다. */
const firebaseConfig = {
  apiKey: "AIzaSyAAUYmz7Xc-8BDccnr54Z3VKV3pX0qvv3E",
  // 로그인 처리 파일(/__/auth/)을 우리 주소에 직접 둔다: 아이폰 홈 화면 앱이 다른 주소의 로그인 결과를 막아서,
  // 그리고 구글 계정 선택 화면에 firebaseapp.com 대신 tenniszip.com 이 보이게. 내 컴퓨터에서 열 때만 원래 주소
  authDomain: /^(dev\.)?tenniszip\.com$/.test(location.hostname) ? location.hostname : "tennis-cal-96495.firebaseapp.com",
  projectId: "tennis-cal-96495",
  storageBucket: "tennis-cal-96495.firebasestorage.app",
  messagingSenderId: "820729296126",
  appId: "1:820729296126:web:f6d5e9b74278f8e8ffa1af",
  measurementId: "G-SS55YR817N"
};

export const app = initializeApp(firebaseConfig);
export let db;
try {
  // 브라우저에 데이터를 남겨 두어 다음에 열 때 즉시 그리고, 오프라인에서도 보인다
  db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
} catch (e) {
  db = getFirestore(app);
}
export const auth = getAuth(app);
/* 방문 통계 (Google 애널리틱스). 광고 차단기 등으로 실패해도 앱은 그대로 */
if (!IS_DEV) import("https://www.gstatic.com/firebasejs/11.3.1/firebase-analytics.js")
  .then(m => m.isSupported().then(ok => { if (ok) m.getAnalytics(app); })).catch(() => {});
