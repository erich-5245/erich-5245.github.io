"""檢查網站資料有沒有缺東西。改完 content.js 或加照片後跑一次。
用法：python tools/check.py

會檢查：每張照片的 JPG/WebP/縮圖都在、每張系列照片都有中英簡述、
精選與首頁輪播的檔案存在、足跡地圖連到的系列存在、s/ 獨立網頁有沒有跟上。
"""
import sys
from pathlib import Path

try:  # Windows 終端機預設不是 UTF-8，中文和符號會印不出來
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
sys.path.insert(0, str(Path(__file__).resolve().parent))
from contentjs import load_content, ROOT


def main():
    C = load_content(); bad = []
    ids = {s['id'] for s in C['series']}
    alias = {c['dir'] for s in C['series'] for c in s.get('chapters', [])}
    for s in C['series']:
        for p in s['photos']:
            base = f"series/{p['dir']}/{p['file']}"
            for f in [f'photos/{base}', f'photos/thumbs/{base}']:
                for ext in ('.jpg', '.webp'):
                    q = ROOT / (f[:-4] + ext)
                    if not q.exists(): bad.append(f'缺檔：{q.relative_to(ROOT)}')
            cap = p.get('caption') or {}
            if not cap.get('zh') or not cap.get('en'): bad.append(f'沒有簡述：{s["id"]} / {p["file"]}')
        cover = ROOT / 'photos/series' / s.get('coverDir', s['id']) / (s.get('cover') or s['photos'][0]['file'])
        if not cover.exists(): bad.append(f'封面不存在：{s["id"]} → {cover.relative_to(ROOT)}')
        if not (ROOT / 's' / s['id'] / 'index.html').exists(): bad.append(f'少了獨立網頁 s/{s["id"]}/（跑 python tools/build_pages.py）')
    for h in C.get('hero', []):
        if not (ROOT / 'photos' / h['file']).exists(): bad.append(f'輪播照片不存在：{h["file"]}')
    for p in C.get('singles', []):
        if not (ROOT / 'photos' / p['file']).exists(): bad.append(f'精選照片不存在：{p["file"]}')
    for pl in C.get('places', []):
        for sid in pl['series']:
            if sid not in ids and sid not in alias: bad.append(f'足跡地圖「{pl["zh"]}」連到不存在的系列：{sid}')
    if bad:
        print(f'發現 {len(bad)} 個問題：'); [print('  -', b) for b in bad]; sys.exit(1)
    n = sum(len(s['photos']) for s in C['series'])
    print(f'全部正常：{len(C["series"])} 個系列、{n} 張照片、{len(C.get("places", []))} 個地圖地點')


if __name__ == '__main__':
    main()
