"""讀取 content.js（JavaScript 物件）並轉成 Python dict，給其他工具用。不需要 Node.js。

用法：from contentjs import load_content; C = load_content()
"""
import json, re
from pathlib import Path
import sys
try:  # Windows 終端機預設不是 UTF-8，中文和符號會印不出來
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent


def _to_json(src: str) -> str:
    i = src.index('{')                      # 從 const C = { 開始
    out, n, depth = [], len(src), 0
    while i < n:
        c = src[i]
        if src.startswith('/*', i):          # 區塊註解
            i = src.index('*/', i) + 2; continue
        if src.startswith('//', i):          # 單行註解
            j = src.find('\n', i); i = n if j < 0 else j; continue
        if c in '\'"':                       # 字串（單引號轉成 JSON 雙引號）
            q, j, buf = c, i + 1, []
            while src[j] != q:
                if src[j] == '\\':
                    nx = src[j + 1]
                    if nx == "'": buf.append("'")
                    elif nx == 'u': buf.append(src[j:j + 6]); j += 4
                    else: buf.append(src[j:j + 2])
                    j += 2; continue
                if src[j] == '"': buf.append('\\"')
                elif src[j] == '\n': buf.append('\\n')
                else: buf.append(src[j])
                j += 1
            out.append('"' + ''.join(buf) + '"'); i = j + 1; continue
        m = re.match(r'[A-Za-z_$][\w$]*', src[i:])
        if m:                                # 沒加引號的鍵 → 加引號；true/false/null 保留
            w = m.group(0)
            out.append(w if w in ('true', 'false', 'null') else json.dumps(w)); i += len(w); continue
        if c in '{[': depth += 1
        if c in '}]':
            depth -= 1
            k = len(out) - 1                 # 去掉結尾多的逗號
            while k >= 0 and out[k].strip() == '': k -= 1
            if k >= 0 and out[k] == ',': out[k] = ''
            out.append(c); i += 1
            if depth == 0: break
            continue
        out.append(c); i += 1
    return ''.join(out)


def load_content(path=None):
    p = Path(path) if path else ROOT / 'content.js'
    C = json.loads(_to_json(p.read_text(encoding='utf-8')))
    # 和 app.js 一樣：旅程的章節攤平成 photos，每張記住資料夾 dir 和章節 ch
    for s in C['series']:
        if 'chapters' in s:
            s['photos'] = [dict(p, dir=c['dir'], ch=c['key']) for c in s['chapters'] for p in c['photos']]
        else:
            for p in s['photos']:
                p.setdefault('dir', s['id'])
    return C


if __name__ == '__main__':
    C = load_content()
    for s in C['series']:
        print(s['id'], s.get('year', ''), len(s['photos']), '張')
