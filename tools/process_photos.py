"""把相機原檔處理成網站用的照片：壓縮、WebP、縮圖、讀相機參數。

用法（在網站資料夾裡執行）：
  python tools/process_photos.py 系列/單張            # 處理這個原檔資料夾裡「還沒處理過」的照片
  python tools/process_photos.py 系列/單張 --force    # 全部重做
  python tools/process_photos.py 開場                 # 首頁輪播用的橫圖（長邊 2560）

每張會產生：
  photos/series/<資料夾>/<檔名>.jpg 和 .webp       長邊 2000px
  photos/thumbs/series/<資料夾>/<檔名>.jpg 和 .webp 縮圖（照片牆用）
最後印出可以直接貼進 content.js 的照片清單（caption 留空，要自己補中英簡述）。
原檔不會被修改或刪除。需要：pip install pillow
"""
import sys, json
from pathlib import Path
from PIL import Image, ImageOps, ExifTags

try:  # Windows 終端機預設不是 UTF-8，中文和符號會印不出來
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

Image.MAX_IMAGE_PIXELS = None
ROOT = Path(__file__).resolve().parent.parent

# 原檔資料夾名稱 → photos/series/ 底下的資料夾代號（新增旅程時在這裡加一行）
FOLDERS = {
    '2024.07 北京': 'beijing', '2024.07 西安': 'xian-2024', '2024.07 廈門': 'xiamen',
    '2024.08 日本北陸': 'hokuriku', '2025.01 西安': 'xian-2025', '2025.01 廈門泉州': 'xiamen-quanzhou',
    '2025.01武當山': 'wudang', '2025.09 大邱': 'daegu', '2025.09 釜山': 'busan', '2025.09 慶州': 'gyeongju',
    '2026.01 成都': 'chengdu', '2026.01 首爾': 'seoul', '2026.06 日本四國': 'shikoku',
    '2026.10 泉州福州': 'quanzhou-fuzhou', '2026.12 玉山': 'yushan', '單張': 'singles',
}
CAMERAS = {'ILCE-7M4': 'Sony A7 IV', 'ILCE-7CM2': 'Sony A7C II', 'RICOH GR IIIx': 'Ricoh GR IIIx', 'Canon EOS 700D': 'Canon EOS 700D'}
FULL, THUMB_JPG, THUMB_WEBP = 2000, 800, 720


def num(v):
    try: return float(v)
    except Exception: return None


def read_exif(im):
    e = im.getexif()
    t = {ExifTags.TAGS.get(k, k): v for k, v in {**dict(e.items()), **dict(e.get_ifd(0x8769).items())}.items()}
    d = {}
    model = str(t.get('Model') or '').strip().strip('\x00')
    if model: d['camera'] = CAMERAS.get(model, model)
    f35, fl = t.get('FocalLengthIn35mmFilm'), num(t.get('FocalLength'))
    if f35: d['focal'] = f'{int(f35)}mm'
    elif fl: d['focal'] = f'{round(fl)}mm'
    fn = num(t.get('FNumber'))
    if fn: d['aperture'] = f'f/{fn:g}' if fn < 10 else f'f/{round(fn)}'
    et = num(t.get('ExposureTime'))
    if et: d['shutter'] = f'1/{round(1 / et)}s' if et < 1 else f'{et:g}s'
    iso = t.get('ISOSpeedRatings') or t.get('PhotographicSensitivity')
    if isinstance(iso, (tuple, list)): iso = iso[0]
    if iso: d['iso'] = str(int(iso))
    return d, str(t.get('DateTimeOriginal') or t.get('DateTime') or '')


def save_pair(im, jpg: Path, edge: int, q_jpg: int, q_webp: int, icc):
    im = im.copy(); im.thumbnail((edge, edge), Image.LANCZOS)
    jpg.parent.mkdir(parents=True, exist_ok=True)
    extra = {'icc_profile': icc} if icc else {}
    im.save(jpg, 'JPEG', quality=q_jpg, optimize=True, progressive=True, **extra)
    im.save(jpg.with_suffix('.webp'), 'WEBP', quality=q_webp, method=6, **extra)
    return im.size


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    force = '--force' in sys.argv
    if not args: print(__doc__); return
    src = (ROOT / args[0]).resolve()
    top = src.relative_to(ROOT).parts[0]
    if top == '開場':
        out_dir, thumbs, edge = ROOT / 'photos/hero', None, 2560
    elif top == '系列':
        folder = src.name
        if folder not in FOLDERS:
            sys.exit(f'不認得資料夾「{folder}」，請先在 tools/process_photos.py 的 FOLDERS 加上它的代號')
        out_dir, thumbs, edge = ROOT / 'photos/series' / FOLDERS[folder], ROOT / 'photos/thumbs/series' / FOLDERS[folder], FULL
    else:
        sys.exit('目前支援 系列/<資料夾> 和 開場')
    files = sorted(p for p in src.iterdir() if p.suffix.lower() in ('.jpg', '.jpeg'))
    rows = []
    for p in files:
        name = p.stem.lower().replace(' ', '-') + '.jpg'
        dest = out_dir / name
        if dest.exists() and dest.with_suffix('.webp').exists() and not force:
            continue
        im = Image.open(p); icc = im.info.get('icc_profile')
        exif, dt = read_exif(im)
        im = ImageOps.exif_transpose(im).convert('RGB')
        w, h = save_pair(im, dest, edge, 80, 80, icc)
        if thumbs:  # 縮圖：JPG 長邊 800、WebP 長邊 720
            extra = {'icc_profile': icc} if icc else {}
            (thumbs).mkdir(parents=True, exist_ok=True)
            t = im.copy(); t.thumbnail((THUMB_JPG, THUMB_JPG), Image.LANCZOS)
            t.save(thumbs / name, 'JPEG', quality=78, optimize=True, progressive=True, **extra)
            t.thumbnail((THUMB_WEBP, THUMB_WEBP), Image.LANCZOS)
            t.save((thumbs / name).with_suffix('.webp'), 'WEBP', quality=76, method=6, **extra)
        rows.append((dt, name, w, h, exif))
        print(f'  ✓ {p.name} → {dest.relative_to(ROOT)}  ({w}×{h}, {dt or "無拍攝時間"})')
    if not rows:
        print('沒有新照片（已處理過的會跳過，要重做請加 --force）'); return
    rows.sort()
    print('\n貼進 content.js 對應章節的 photos（依拍攝時間排序，caption 記得補）：\n')
    for dt, name, w, h, exif in rows:
        print(f"            {{ file: '{name}', caption: {{ zh: '', en: '' }}, w: {w}, h: {h}, exif: {json.dumps(exif, ensure_ascii=False)} }},  // {dt}")


if __name__ == '__main__':
    main()
