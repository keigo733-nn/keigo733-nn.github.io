"""作品集的字型：只留頁面用得到的字，檔案從 3.5 MB 降到約 0.3 MB。
改了 works/index.html 的文字之後跑一次：python3 works/fonts/build.py
沒跑也不會壞，新的字會先用電腦或手機內建的黑體顯示。
字型來源 Google Fonts：Chiron Hei HK（昭源黑體）、Noto Serif TC，SIL Open Font License 1.1。"""
import pathlib, re, subprocess, sys, urllib.parse
HERE = pathlib.Path(__file__).parent
PAGE = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent / "index.html"
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else HERE
UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1"   # 這樣才會拿到最小的 woff2

def get(url):
    return subprocess.run(["curl", "-sf", "-A", UA, url], capture_output=True, check=True).stdout

def fetch(family, chars, name):
    css = get(f"https://fonts.googleapis.com/css2?family={family}&text={urllib.parse.quote(''.join(sorted(chars)))}").decode()
    urls = set(re.findall(r"url\(([^)]+)\)", css))
    assert len(urls) == 1 and "woff2" in css, css[:300]
    data = get(urls.pop()); assert data[:4] == b"wOF2"
    (OUT / name).write_bytes(data); print(name, len(chars), "字", len(data) // 1024, "KB")

page = PAGE.read_text(encoding="utf-8")
chars = {c for c in page if 32 < ord(c) < 0x1F000} | set("0123456789")
fetch("Chiron+Hei+HK:wght@400..900", chars, "hei.woff2")
serif = {c for t in re.findall(r'cat: "白紙系列", title: "([^"]+)"', page) for c in t} | set("白紙系列")
fetch("Noto+Serif+TC:wght@900", serif, "serif.woff2")
