"""공통 파일(/shared/)을 쓰는 곳마다 주소 뒤에 같은 버전(?v=...)을 붙인다.
- 배포 직후 어떤 파일은 새것, 어떤 건 옛것으로 섞이는 걸 막고(브라우저가 10분 동안 기억해서)
- 공통 파일이 바뀌면 화면 파일(index.html)도 바뀌어서 자동 업데이트가 알아챈다
- 버전은 공통 파일 전체 내용으로 정해서, 모든 곳이 똑같은 주소를 쓴다(자바스크립트 모듈이 두 번 안 뜨게)
커밋 전에 python3 scripts/stamp.py  /  확인만: python3 scripts/stamp.py --check"""
import hashlib, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = re.compile(r"\?v=[0-9a-f]{8}")
shared = sorted(f for f in os.listdir(os.path.join(ROOT, "shared")) if f.endswith((".js", ".css")))
h = hashlib.sha1()
for f in shared:
    h.update(f.encode()); h.update(V.sub("", open(os.path.join(ROOT, "shared", f), encoding="utf-8").read()).encode())
ver = h.hexdigest()[:8]
targets = []
for dp, dns, fs in os.walk(ROOT):
    dns[:] = [d for d in dns if not d.startswith((".", "__", "node_modules"))]
    for f in fs:
        if f.endswith(".html") or (os.path.basename(dp) == "shared" and f.endswith(".js")): targets.append(os.path.join(dp, f))
html_ref = re.compile(r'(["\'](?:\.\./|/)*shared/[\w.-]+\.(?:css|js))(?:\?v=[0-9a-f]{8})?(?=["\'])')
js_ref = re.compile(r'(["\']\./[\w.-]+\.js)(?:\?v=[0-9a-f]{8})?(["\'])')
changed = []
for p in targets:
    s = open(p, encoding="utf-8").read()
    t = js_ref.sub(lambda m: m.group(1) + "?v=" + ver + m.group(2), s) if p.endswith(".js") else html_ref.sub(lambda m: m.group(1) + "?v=" + ver, s)
    if t != s:
        changed.append(os.path.relpath(p, ROOT))
        if "--check" not in sys.argv: open(p, "w", encoding="utf-8").write(t)
if "--check" in sys.argv:
    if changed: print("버전 번호가 안 맞아요: python3 scripts/stamp.py 를 돌려 주세요 →", ", ".join(changed)); sys.exit(1)
    print("ok", ver)
else:
    print("v=" + ver, "고친 파일:", ", ".join(changed) or "없음")
