/* tenniszip 공통 데이터 창구.
   화면 코드는 "일정 저장해 줘"만 부르고, 실제로 어디에 두는지는 여기만 안다.
   - 이 기기(device): 로그인 안 한 사람. localStorage 한 칸(tc-local)에 { profile, events }. 서버로 안 보낸다
   - 클라우드(cloud): 로그인한 사람. Firestore users/{uid}/events
   나중에 서버(API)를 붙이면 이 파일 안쪽만 바꾸면 된다 */
import { collection, doc, onSnapshot, setDoc, updateDoc, deleteDoc, writeBatch, getDocs, getDoc } from "https://www.gstatic.com/firebasejs/11.3.1/firebase-firestore.js";
import { db } from "./firebase.js?v=2c611a38";

/* ── 이 기기 저장 ── */
const LKEY = "tc-local", OKKEY = "tc-local-ok";
let local = { profile: null, events: {} };
function load() {
  let x = null;
  try { x = JSON.parse(localStorage.getItem(LKEY) || "null"); } catch (e) {}
  local = x && typeof x === "object" ? x : { profile: null, events: {} };
  if (!local.events || typeof local.events !== "object") local.events = {};
}
function save() { try { localStorage.setItem(LKEY, JSON.stringify(local)); return true; } catch (e) { return false; } }
export const device = {
  load,
  count: () => Object.keys(local.events).length,
  items: () => Object.keys(local.events).map(id => ({ id: id, data: JSON.parse(JSON.stringify(local.events[id])) })),
  profile: () => local.profile || null,
  setProfile(p) { local.profile = p; return save(); },
  /* '로그인 없이 써 보기'를 고른 적 있는지 */
  ok() { try { return localStorage.getItem(OKKEY) === "1"; } catch (e) { return false; } },
  markOk() { try { localStorage.setItem(OKKEY, "1"); } catch (e) {} },
  clear(forgetOk) {
    try { localStorage.removeItem(LKEY); if (forgetOk) localStorage.removeItem(OKKEY); } catch (e) {}
    local = { profile: null, events: {} };
  }
};

/* ── 지금 어디에 쓰는지 + 바뀔 때 알려 주기 ──
   listener(docs, meta): docs = [{ id, data }], meta = { pending: 서버에 아직 안 올라감, fromServer: 서버에서 받은 것, local: 이 기기 } */
let mode = "device", col = null, unsub = null, listener = null;
export function isCloud() { return mode === "cloud"; }
export function unwatch() { if (unsub) { unsub(); unsub = null; } listener = null; }
function emitDevice() { if (listener) listener(device.items(), { pending: false, fromServer: false, local: true }); }
export function watchDevice(cb) {
  unwatch(); mode = "device"; col = null; listener = cb; load(); emitDevice();
}
export function watchCloud(uid, cb, onErr) {
  unwatch(); mode = "cloud"; col = collection(db, "users", uid, "events"); listener = cb;
  unsub = onSnapshot(col, { includeMetadataChanges: true },
    snap => cb(snap.docs.map(d => ({ id: d.id, data: d.data() })), { pending: snap.metadata.hasPendingWrites, fromServer: !snap.metadata.fromCache, local: false }),
    onErr);
}
function commitDevice() {
  const ok = save(); emitDevice();
  return ok ? Promise.resolve() : Promise.reject(new Error("이 기기 저장 공간이 부족해요."));
}

/* ── 일정 쓰기 ── */
export function put(id, data) {
  if (mode === "device") { local.events[id] = data; return commitDevice(); }
  return setDoc(doc(col, id), data);
}
/* cloudPatch: 서버에만 쓰는 특별한 값(배열에 더하기 등)이 있을 때. 없으면 patch 그대로 */
export function patch(id, p, cloudPatch) {
  if (mode === "device") {
    if (!local.events[id]) return Promise.reject(new Error("일정을 찾지 못했어요."));
    Object.assign(local.events[id], p); return commitDevice();
  }
  return updateDoc(doc(col, id), cloudPatch || p);
}
export function remove(id) {
  if (mode === "device") { delete local.events[id]; return commitDevice(); }
  return deleteDoc(doc(col, id));
}
/* 여러 개 한꺼번에 덮어쓰기 ([{ id, data }]). 서버는 400개씩 나눠 쓴다 */
export async function putAll(items) {
  if (mode === "device") { items.forEach(x => { local.events[x.id] = x.data; }); return commitDevice(); }
  for (let i = 0; i < items.length; i += 400) {
    const b = writeBatch(db);
    items.slice(i, i + 400).forEach(x => b.set(doc(col, x.id), x.data));
    await b.commit();
  }
}
/* 지금 저장된 일정 전부 다시 읽기 ([{ id, data }]) */
export async function readAll() {
  if (mode === "device") return device.items();
  return (await getDocs(col)).docs.map(d => ({ id: d.id, data: d.data() }));
}

/* ── 프로필 (users/{uid}) ── */
export async function loadProfile(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? snap.data() : null;
}
export function saveProfile(uid, prof) { return setDoc(doc(db, "users", uid), prof, { merge: true }); }
export function updateProfile(uid, p) { return updateDoc(doc(db, "users", uid), p); }
/* 탈퇴: 일정 전부(400개씩) + 프로필 지우기 */
export async function wipeUser(uid) {
  unwatch();
  const snap = await getDocs(collection(db, "users", uid, "events"));
  const refs = []; snap.docs.forEach(d => refs.push(d.ref || doc(db, "users", uid, "events", d.id)));
  for (let i = 0; i < refs.length; i += 400) {
    const b = writeBatch(db); refs.slice(i, i + 400).forEach(r => b.delete(r)); await b.commit();
  }
  await deleteDoc(doc(db, "users", uid));
}
