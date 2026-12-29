#!/usr/bin/env python3
"""Собирает src/ и assets/ в один файл dist/index.html."""
import base64, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'src'
# порядок подключения: сначала основа, потом объекты, потом то, что ими пользуется
order = sorted(src.glob('0[0-6]_*.js')) \
      + [src / 'entities' / f'{n}.js' for n in ('00_entity', 'floe', 'log', 'sheet', 'food', 'nest', 'toxic', 'rod', 'catfish', 'boat', 'pair', 'hunters', 'village', 'stump', 'shallow', 'kid', 'whirl', 'rapids', 'fork', 'snowfield', 'oil', 'wreck', 'tracks', 'lake')] \
      + sorted(p for p in src.glob('*.js') if p.name >= '07')
code = '\n'.join(f'// ===== {p.relative_to(src)} =====\n{p.read_text(encoding="utf-8")}' for p in order)
code = re.sub(r'\{\{img:(\w+)\}\}', lambda m: base64.b64encode((root / 'assets' / f'{m[1]}.webp').read_bytes()).decode(), code)
code = re.sub(r'\{\{prefab:(\w+)\}\}', lambda m: (root / 'assets' / f'{m[1]}.prefab.json').read_text(encoding='utf-8'), code)
code = code.replace('{{levels}}', (root / 'assets' / 'levels.json').read_text(encoding='utf-8').strip())
code = re.sub(r'\{\{font:(\w+)\}\}', lambda m: base64.b64encode((root / 'assets' / 'fonts' / f'{m[1]}.woff2').read_bytes()).decode(), code)
code = re.sub(r'\{\{snd:(\w+)\}\}', lambda m: base64.b64encode((root / 'assets' / 'sounds' / f'{m[1]}.mp3').read_bytes()).decode(), code)
out = root / 'dist' / 'index.html'
out.parent.mkdir(exist_ok=True)
out.write_text((src / 'index.html').read_text(encoding='utf-8').replace('{{code}}', code), encoding='utf-8')
print(out, len(out.read_bytes()) // 1024, 'KB')
# редактор префабов: тот же код отрисовки и щука из игры как заготовка
ed = (root / 'tools' / 'editor.src.html').read_text(encoding='utf-8').replace('{{prefab_js}}', (src / '06_prefab.js').read_text(encoding='utf-8')).replace('{{prefabs}}', '[' + ','.join((root / 'assets' / f'{n}.prefab.json').read_text(encoding='utf-8') for n in ('duck', 'drake', 'duckling', 'gull', 'fox', 'cat', 'pike', 'catfish', 'owl')) + ']')
(root / 'dist' / 'editor.html').write_text(ed, encoding='utf-8')
# редактор порядка локаций
lv = (root / 'tools' / 'levels.src.html').read_text(encoding='utf-8').replace('{{levels}}', (root / 'assets' / 'levels.json').read_text(encoding='utf-8').strip())
(root / 'dist' / 'levels.html').write_text(lv, encoding='utf-8')
