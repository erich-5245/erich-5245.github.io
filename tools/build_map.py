"""重新產生足跡地圖的陸地輪廓 assets/map.js（Natural Earth 1:50m，公有領域）。
平常不用跑；只有地圖要涵蓋新的區域（例如去了東南亞、歐洲）時才需要改範圍再跑。

用法：python tools/build_map.py              # 用預設範圍（東亞）
      python tools/build_map.py 95 145 5 45  # 經度 西 東、緯度 南 北
第一次執行會從 GitHub 下載 ne_50m_land.geojson（約 1.6MB）到 tools/.cache/。
改了範圍之後，content.js 的 places 不用動，app.js 會讀 map.js 裡的範圍自動換算位置。
"""
import json, math, sys, urllib.request
from pathlib import Path

try:  # Windows 終端機預設不是 UTF-8，中文和符號會印不出來
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
ROOT = Path(__file__).resolve().parent.parent
URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson'


def main():
    L0, L1, B0, B1 = (map(float, sys.argv[1:5]) if len(sys.argv) >= 5 else (101, 143, 20.6, 42.6))
    cache = Path(__file__).resolve().parent / '.cache' / 'ne_50m_land.geojson'
    if not cache.exists():
        cache.parent.mkdir(exist_ok=True); print('下載 Natural Earth 陸地資料…'); urllib.request.urlretrieve(URL, cache)
    d = json.loads(cache.read_text(encoding='utf-8'))
    W = 1000
    my = lambda lat: math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
    s = W / math.radians(L1 - L0); H = round(s * (my(B1) - my(B0)))
    P = lambda lon, lat: (math.radians(lon - L0) * s, (my(B1) - my(lat)) * s)
    paths = []
    for f in d['features']:
        g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        for poly in polys:
            for ring in poly:
                xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
                if max(xs) < L0 - 1 or min(xs) > L1 + 1 or max(ys) < B0 - 1 or min(ys) > B1 + 1: continue
                pts, last = [], None
                for lon, lat in ring:
                    x, y = P(max(-179, min(179, lon)), max(-80, min(84, lat)))
                    inside = -20 < x < W + 20 and -20 < y < H + 20
                    if last and abs(x - last[0]) + abs(y - last[1]) < (1.0 if inside else 40): continue
                    pts.append((x, y)); last = (x, y)
                if len(pts) >= 3: paths.append('M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + 'Z')
    js = ('/* 足跡地圖的陸地輪廓（Natural Earth 1:50m，公有領域），麥卡托投影，由 tools/build_map.py 產生，不用手改 */\n'
          f"window.MAPDATA={{w:{W},h:{H},L0:{L0:g},B1:{B1:g},s:{s:.4f},d:'{''.join(paths)}'}};\n")
    (ROOT / 'assets/map.js').write_text(js, encoding='utf-8')
    print(f'assets/map.js 已更新：{W}×{H}，{len(paths)} 塊陸地，{len(js) // 1024} KB')
    print('注意：style.css 裡 .fwrap 的寬度用到 1000/622 這個比例，如果高度變了要一起改。')


if __name__ == '__main__':
    main()
