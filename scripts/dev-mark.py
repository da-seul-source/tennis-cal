"""개발 사이트용 표시: 홈 화면 아이콘에 빨간 DEV 띠, 앱 이름 앞에 DEV. deploy-dev.sh 가 임시 폴더에 대고 부른다"""
import sys, os, re, json
from PIL import Image, ImageDraw, ImageFont
root = sys.argv[1]
FONT = next((f for f in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"] if os.path.exists(f)), None)
def stamp(path):
    im = Image.open(path).convert("RGBA"); w, h = im.size
    d = ImageDraw.Draw(im)
    bh = int(h * 0.26); y0 = h - bh - int(h * 0.12)   # 둥근 모서리에 안 잘리게 아래쪽 안쪽에 띠
    d.rectangle([0, y0, w, y0 + bh], fill=(229, 72, 77, 255))
    f = ImageFont.truetype(FONT, int(bh * 0.72)) if FONT else ImageFont.load_default()
    bb = d.textbbox((0, 0), "DEV", font=f)
    d.text(((w - (bb[2] - bb[0])) / 2 - bb[0], y0 + (bh - (bb[3] - bb[1])) / 2 - bb[1]), "DEV", font=f, fill="white")
    im.convert("RGB").save(path)
for dp, _, fs in os.walk(root):
    for n in fs:
        p = os.path.join(dp, n)
        if re.fullmatch(r"(icon-\d+|apple-touch-icon)\.png", n): stamp(p)
        elif n == "manifest.webmanifest":
            m = json.load(open(p, encoding="utf-8"))
            for k in ("name", "short_name"):
                if k in m: m[k] = "DEV " + m[k]
            json.dump(m, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        elif n.endswith(".html"):
            s = open(p, encoding="utf-8").read()
            s2 = re.sub(r'(<meta name="apple-mobile-web-app-title" content=")', r'\1DEV ', s)
            if s2 != s: open(p, "w", encoding="utf-8").write(s2)
