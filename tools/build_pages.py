"""依 content.js 重新產生：
  s/<旅程代號>/index.html   每個旅程的獨立網頁（Google 收錄、分享到 LINE/IG 時的標題和預覽圖）
  s/<舊城市代號>/index.html 舊網址轉到新旅程的對應章節（例如 s/busan/ → 大邱・釜山・慶州 的釜山章）
  about/index.html  series/index.html  關於、旅程系列總覽的獨立網頁
  photos/og/<代號>.jpg      分享預覽圖（1200×630，從封面裁切）
  sitemap.xml

什麼時候要跑：新增或改名旅程、換封面、改介紹之後。只改照片簡述不用跑。
用法（在網站資料夾裡執行）：python tools/build_pages.py
"""
import html, re, sys
from datetime import date
from pathlib import Path
from PIL import Image

try:  # Windows 終端機預設不是 UTF-8，中文和符號會印不出來
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
sys.path.insert(0, str(Path(__file__).resolve().parent))
from contentjs import load_content, ROOT

BASE = 'https://erich-5245.github.io/'


def page(idx, base, title, desc, url, og, noscript, start):
    """拿 index.html 當底，換掉標題、說明、分享預覽，並告訴 app.js 一打開要顯示哪一頁"""
    h = idx.replace('<head>\n<meta charset="utf-8">', f'<head>\n<meta charset="utf-8">\n<base href="{base}">', 1)
    h = h.replace('<title>Eric Hung｜攝影作品集</title>', f'<title>{html.escape(title)}</title>')
    for pat, val in [(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{html.escape(desc)}">'),
                     (r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{html.escape(title)}">'),
                     (r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{html.escape(desc)}">'),
                     (r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{url}">'),
                     (r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="{BASE}{og}">'),
                     (r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">')]:
        h = re.sub(pat, lambda m, v=val: v, h)
    return h.replace('<div id="app"></div>',
                     f'<div id="app"><noscript>{noscript}</noscript></div>\n<script>window.START="{start}"</script>', 1)


def write(rel, text):
    d = ROOT / rel; d.mkdir(parents=True, exist_ok=True)
    (d / 'index.html').write_text(text, encoding='utf-8')


def main():
    C = load_content()
    idx = (ROOT / 'index.html').read_text(encoding='utf-8')
    (ROOT / 'photos/og').mkdir(parents=True, exist_ok=True)
    alias, urls = {}, [BASE]
    for s in C['series']:
        for c in s.get('chapters', []):
            if c['dir'] != s['id'] and c['dir'] not in alias:
                alias[c['dir']] = s['id']
    for s in C['series']:
        sid = s['id']
        cover = s.get('cover') or s['photos'][0]['file']
        im = Image.open(ROOT / 'photos/series' / s.get('coverDir', sid) / cover).convert('RGB')
        W, H = 1200, 630
        r = max(W / im.width, H / im.height)
        im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
        x, y = (im.width - W) // 2, (im.height - H) // 2
        og = f'photos/og/{sid}.jpg'
        im.crop((x, y, x + W, y + H)).save(ROOT / og, quality=82, optimize=True, progressive=True)

        zh, en, loose = s['name']['zh'], s['name']['en'], s.get('kind') == 'singles'
        title = f"{zh}{'' if loose else '系列'} · {en}｜Eric Hung 攝影作品集"
        intro = (s.get('intro') or {}).get('zh') or f'洪翊宸 Eric Hung 的{zh}攝影系列。'
        meta = ' · '.join(x for x in [s.get('year', ''), f"{len(s['photos'])} 張照片"] if x)
        desc = f"{intro}{'' if intro.endswith(('。', '！', '？')) else '。'}{meta}。"
        url = f'{BASE}s/{sid}/'
        caps = ''.join(f"<li>{html.escape(p['caption']['zh'])}</li>" for p in s['photos'] if p.get('caption'))
        write(f's/{sid}', page(idx, '../../', title, desc, url, og,
                               f'<h1>{html.escape(zh)} {html.escape(en)}</h1><p>{html.escape(intro)}</p><ul>{caps}</ul>', f's-{sid}'))
        urls.append(url)
        print('  ✓', f's/{sid}/', title)
    for old, new in alias.items():
        d = ROOT / 's' / old; d.mkdir(parents=True, exist_ok=True)
        (d / 'index.html').write_text(f'''<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><title>Eric Hung｜攝影作品集</title>
<link rel="canonical" href="{BASE}s/{new}/"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=../../#s-{old}">
<script>location.replace('../../'+(location.protocol==='file:'?'index.html':'')+'#s-{old}')</script></head><body><a href="../../#s-{old}">→</a></body></html>''', encoding='utf-8')
        print('  ↪', f's/{old}/ → s/{new}/')
    # 關於
    t = lambda o: (o or {}).get('zh', '') if isinstance(o, dict) else (o or '')
    name = f"{C['name']['zh']} {C['name']['en']}"
    awards = ''.join(f"<li>{html.escape(v['year'])} {html.escape(t(v['contest']))} {html.escape(t(v['award']))}《{html.escape(t(v['title']))}》</li>"
                     for w in C['works'] for v in w['versions'])
    exp = ''.join(f"<li>{html.escape(e['time'])} {html.escape(t(e['title']))}</li>" for e in C['experience'])
    projs = ''.join(f"<li><a href=\"{html.escape(p['links'][0]['url'])}\">{html.escape(p['name'])}</a>：{html.escape(t(p['desc']))}</li>" for p in C.get('projects', []))
    url = f'{BASE}about/'
    write('about', page(idx, '../', f'關於 {name}｜Eric Hung 攝影作品集', t(C['about']), url, 'photos/og.jpg',
                        f'<h1>{html.escape(name)}</h1><p>{html.escape(t(C["about"]))}</p><h2>獲獎</h2><ul>{awards}</ul><h2>經歷</h2><ul>{exp}</ul><h2>其他作品</h2><ul>{projs}</ul>', 'about'))
    urls.append(url); print('  ✓ about/')
    # 旅程系列總覽
    trips = [s for s in C['series'] if s.get('kind') != 'singles']
    li = ''.join(f"<li><a href=\"s/{s['id']}/\">{html.escape(s['name']['zh'])} {html.escape(s['name']['en'])}</a> {html.escape(s.get('year', ''))}</li>" for s in C['series'])
    url = f'{BASE}series/'
    write('series', page(idx, '../', '旅程系列 · Travel series｜Eric Hung 攝影作品集',
                         f'洪翊宸 Eric Hung 的旅程攝影：{"、".join(s["name"]["zh"] for s in trips)}，共 {len(trips)} 趟旅程，附足跡地圖。', url, 'photos/og.jpg',
                         f'<h1>旅程系列 Travel series</h1><ul>{li}</ul>', 'series'))
    urls.append(url); print('  ✓ series/')
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + \
         ''.join(f'  <url><loc>{u}</loc><lastmod>{date.today()}</lastmod></url>\n' for u in urls) + '</urlset>\n'
    (ROOT / 'sitemap.xml').write_text(sm, encoding='utf-8')
    print(f'sitemap.xml：{len(urls)} 個網址')


if __name__ == '__main__':
    main()
