#!/usr/bin/env python3
"""Делает стартовые префабы из нынешней графики. Запускать только чтобы начать заново:
перезаписывает assets/{duck,drake,duckling,gull,fox,cat,catfish,owl}.prefab.json."""
import base64, io, json, pathlib
from PIL import Image, ImageDraw, ImageChops, ImageFilter
from playwright.sync_api import sync_playwright
A = pathlib.Path(__file__).resolve().parent.parent / 'assets'

def uri(im):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=90, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

def part(name, im, left, top, px, py, scale=1, **k):
    """left, top: где лежит картинка в координатах префаба; px, py: ось вращения"""
    d = dict(name=name, img=uri(im), x=round(px + (left - px) / scale, 2), y=round(py + (top - py) / scale, 2),
             px=round(px, 2), py=round(py, 2), scale=round(scale, 4), rot=0, swing=0, speed=3, phase=0, open=0,
             shift=0, slide=0, when='always', gait=False)
    d.update(k); return d

# ---------- рисованные кодом: каждая часть рисуется отдельно в 4 раза крупнее ----------
K = 4
JS = """([code,rect])=>{const[x,y,w,h]=rect,c=document.createElement('canvas');c.width=w*4;c.height=h*4;const g=c.getContext('2d');
g.scale(4,4);g.translate(-x,-y);const oval=(x,y,a,b,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
new Function('g','oval',code)(g,oval);return c.toDataURL('image/png')}"""
page = None
def draw(code, rect):
    data = page.evaluate(JS, [code, list(rect)])
    im = Image.open(io.BytesIO(base64.b64decode(data.split(',')[1]))).convert('RGBA')
    box = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
    return im.crop(box), rect[0] + box[0] / K, rect[1] + box[1] / K   # картинка и её левый верх в игровых единицах

def vector(name, title, game, specs):
    gx, gy, gw, gh = game; parts = []
    for pname, code, (px, py), k in specs:
        im, left, top = draw(code, (-90, -70, 180, 150))
        parts.append(part(pname, im, (left - gx) * K, (top - gy) * K, (px - gx) * K, (py - gy) * K, **k))
    return dict(name=name, title=title, w=gw * K, h=gh * K, game=dict(x=gx, y=gy, w=gw, h=gh), parts=parts)

def gull():
    wing = lambda k: f"g.scale({k},1);g.fillStyle='#b9c4cc';g.beginPath();g.moveTo(5,-8);g.quadraticCurveTo(26,-18,48,0);g.quadraticCurveTo(24,2,5,9);g.fill();g.fillStyle='#2b3238';g.beginPath();g.moveTo(35,-9);g.lineTo(48,0);g.lineTo(33,0);g.fill()"
    leg = lambda k: f"g.strokeStyle='#e8933a';g.lineWidth=2.5;g.beginPath();g.moveTo({4*k},8);g.lineTo({6*k},20);g.stroke()"
    S = [('leg left', leg(-1), (-4, 8), dict(when='land')), ('leg right', leg(1), (4, 8), dict(when='land'))]
    for k, n in ((-1, 'left'), (1, 'right')):
        S.append((f'wing {n}', wing(k), (5 * k, 0), dict(when='action', swing=12 * k, speed=18)))
    S.append(('body', "oval(0,0,10,18,'#f8fafb');g.fillStyle='#f8fafb';g.beginPath();g.moveTo(-7,12);g.lineTo(0,27);g.lineTo(7,12);g.fill()", (0, 0), {}))
    for k, n in ((-1, 'left'), (1, 'right')):
        S.append((f'folded wing {n}', f"oval({6*k},3,5,15,'#aeb9c2')", (6 * k, -8), dict(when='rest')))
    S.append(('tail tip', "g.fillStyle='#2b3238';g.beginPath();g.moveTo(-6,12);g.lineTo(0,26);g.lineTo(6,12);g.fill()", (0, 13), dict(when='rest', swing=5, speed=2.5)))
    S.append(('head', "oval(0,-18,7.5,8,'#fff');g.fillStyle='#f2b21c';g.beginPath();g.moveTo(-3,-24);g.lineTo(0,-36);g.lineTo(3,-24);g.fill();for(const k of[-1,1])oval(k*4,-20,1.4,1.4,'#1c2226')", (0, -13), dict(swing=5, speed=1.7)))
    return vector('gull', 'Чайка', (-50, -40, 100, 72), S)

def fox():
    S = [('tail', "oval(0,38,11,23,'#d9691f');oval(0,55,7,10,'#fbf3ea')", (0, 20), dict(swing=17, speed=2))]
    for n, k, y, ph, sh in (('front left', -1, -10, 3.14, -14), ('front right', 1, -10, 0, -14), ('back left', -1, 16, 0, 8), ('back right', 1, 16, 3.14, 8)):
        S.append((f'leg {n}', f"oval({13*k},{y},4,9,'#3a2418')", (13 * k, y), dict(gait=True, slide=5 * K, speed=11, phase=ph, shift=sh * K)))
    S.append(('body', "oval(0,3,14,24,'#e8772a');oval(0,6,7,17,'#d9691f')", (0, 3), {}))
    S.append(('head', """g.fillStyle='#e8772a';g.beginPath();g.moveTo(-13,-24);g.lineTo(0,-48);g.lineTo(13,-24);g.quadraticCurveTo(0,-14,-13,-24);g.fill();
for(const k of[-1,1]){g.fillStyle='#3a2418';g.beginPath();g.moveTo(k*5,-24);g.lineTo(k*15,-18);g.lineTo(k*13,-32);g.fill();g.fillStyle='#fbf3ea';g.beginPath();g.moveTo(k*11,-25);g.lineTo(0,-48);g.lineTo(k*3,-30);g.fill();oval(k*5,-30,1.8,1.8,'#1c130d')}
oval(0,-47,3,3,'#1c130d')""", (0, -20), dict(swing=4, speed=1.5)))
    return vector('fox', 'Лиса', (-28, -54, 56, 124), S)

def cat():
    S = [('tail', "g.strokeStyle='#8b8f99';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(0,18);g.quadraticCurveTo(0,34,6,46);g.stroke()", (0, 18), dict(swing=22, speed=2))]
    for n, k, y, sh in (('front left', -1, -10, -14), ('front right', 1, -10, -14), ('back left', -1, 14, 0), ('back right', 1, 14, 0)):
        S.append((f'paw {n}', f"oval({11*k},{y},4,8,'#f4f1ea')", (11 * k, y), dict(shift=sh * K)))
    S.append(('body', "oval(0,3,12,20,'#8b8f99');g.strokeStyle='#666b76';g.lineWidth=2.5;g.beginPath();for(const k of[-4,4,12]){g.moveTo(-9,k);g.lineTo(9,k)}g.stroke()", (0, 3), {}))
    S.append(('head', """for(const k of[-1,1]){g.fillStyle='#8b8f99';g.beginPath();g.moveTo(k*4,-28);g.lineTo(k*12,-37);g.lineTo(k*12,-21);g.fill()}
oval(0,-22,11,10,'#9aa0aa');for(const k of[-1,1]){oval(k*4.5,-25,2.6,3,'#c9e86a');oval(k*4.5,-25,1,2.6,'#1c130d')}
oval(0,-31,2.2,1.6,'#f29a9a');g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();for(const k of[-1,1])for(const j of[-2,3]){g.moveTo(k*4,-29);g.lineTo(k*17,-29+j)}g.stroke()""", (0, -15), dict(swing=5, speed=1.3)))
    return vector('cat', 'Кот', (-22, -42, 44, 94), S)

# ---------- утки: картинка режется на голову, тело и хвост, крылья для полёта дорисованы ----------
def wing_code(k, size, col, tip, blue):
    s = size / 60
    c = f"g.scale({k*s},{s});g.fillStyle='{col}';g.beginPath();g.moveTo(6,-18);g.quadraticCurveTo(36,-34,66,-6);g.lineTo(60,0);g.lineTo(62,7);g.lineTo(52,7);g.lineTo(52,15);g.quadraticCurveTo(28,8,6,14);g.fill();g.fillStyle='{tip}';g.beginPath();g.moveTo(44,-18);g.quadraticCurveTo(58,-14,66,-6);g.lineTo(60,0);g.lineTo(62,7);g.lineTo(52,7);g.lineTo(52,15);g.lineTo(42,6);g.fill();"
    return c + (f"g.fillStyle='{blue}';g.fillRect(16,3,24,6)" if blue else '')

def cut(im, shape):
    m = Image.new('L', (im.width * 4, im.height * 4), 0); shape(ImageDraw.Draw(m), 4)
    m = m.resize(im.size, Image.LANCZOS)
    out = im.copy(); out.putalpha(ImageChops.multiply(im.getchannel('A'), m)); return out

def cropped(name, im, pivot, **k):
    box = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
    return part(name, im.crop(box), box[0], box[1], *pivot, **k)

def bird(name, title, file, game, wing, head, beak_cut, tail_from=None, feet=None):
    im = Image.open(A / f'{file}.webp').convert('RGBA'); W, H = im.size
    gx, gy, gw, gh = game; u = W / gw; parts = []
    size, col, tip, blue = wing
    # лапы под водой: pivot в игровых единицах (±dx, dy), ширина лапы w
    dx, dy, fw, rot, swing, speed = feet
    foot = Image.open(A / 'feet_underwater.webp').convert('RGBA')
    for k, n in ((-1, 'left'), (1, 'right')):
        sc = fw * u / foot.width; px, py = (k * dx - gx) * u, (dy - gy) * u
        parts.append(part(f'foot {n}', foot.transpose(Image.FLIP_LEFT_RIGHT) if k < 0 else foot, px - fw * u / 2, py, px, py, sc,
                          when='swim', rot=-k * rot, swing=-k * swing, speed=speed, phase=0 if k < 0 else 3.14, slide=round(1.5 * u * fw / 24, 2)))
    for k, n in ((-1, 'left'), (1, 'right')):
        w, left, top = draw(wing_code(k, size, col, tip, blue), (-100, -60, 200, 100))
        parts.append(part(f'wing {n}', w, (left - gx) * u, (top - gy) * u, (6 * k * size / 60 - gx) * u, (-gy) * u,
                          u / K, when='action', swing=14 * k, speed=17))
    if tail_from:
        parts.append(cropped('tail', cut(im, lambda d, s: d.rectangle([0, tail_from * s, W * s, H * s], fill=255)),
                             (W / 2, tail_from + 8), swing=4, speed=2.6))
    def body(d, s):
        d.rectangle([0, beak_cut * s, W * s, ((tail_from + 14) if tail_from else H) * s], fill=255)
    parts.append(cropped('body', cut(im, body), (W / 2, H / 2)))
    cx, cy, rx, ry, neck = head
    def h(d, s):
        d.ellipse([(cx - rx) * s, (cy - ry) * s, (cx + rx) * s, (cy + ry) * s], fill=255)
        d.rectangle([(cx - rx * .6) * s, 0, (cx + rx * .6) * s, cy * s], fill=255)
    parts.append(cropped('head', cut(im, h), (cx, neck), swing=4, speed=1.6))
    return dict(name=name, title=title, w=W, h=H, game=dict(x=gx, y=gy, w=gw, h=gh), parts=parts)

# ---------- сова на суку; моргание: в действии видны закрытые глаза ----------
def owl():
    ov = lambda x, y, a, b, c: f"oval({x},{y},{a},{b},'{c}');"
    tri = lambda c, *p: f"g.fillStyle='{c}';g.beginPath();" + ''.join(f'g.lineTo({p[i]},{p[i+1]});' for i in range(0, len(p), 2)) + 'g.fill();'
    head_move = dict(swing=3, speed=1.1)
    S = [('tail', tri('#3d322b', -9, -4, 9, -4, 0, 16), (0, -4), {}),
         ('body', ov(0, -23, 19, 25, '#6d5a4a') + ov(0, -18, 13, 18, '#a8957e') + ''.join(ov(i * 7 + (r % 2) * 3 - 1.5, -28 + r * 7, 1.4, 3, '#4a3c32') for r in range(4) for i in (-1, 0, 1)), (0, 0), {}),
         ('wing left', ov(-15, -20, 7, 19, '#54453a'), (-13, -36), {}), ('wing right', ov(15, -20, 7, 19, '#54453a'), (13, -36), {}),
         ('head', tri('#3d322b', -17, -52, -21, -72, -5, -57) + tri('#3d322b', 17, -52, 21, -72, 5, -57) + ov(0, -47, 18, 16, '#7a6553') + ov(-7.5, -47, 9, 9.5, '#b3a18a') + ov(7.5, -47, 9, 9.5, '#b3a18a'), (0, -38), head_move),
         ('eyes', ''.join(ov(k * 7.5, -47, 6, 6, '#2a221d') + ov(k * 7.5, -47, 4.8, 4.8, '#d9a24a') for k in (-1, 1)), (0, -38), dict(head_move, when='rest')),
         ('pupils', ''.join(ov(k * 7.5, -46.5, 2.4, 2.4, '#14100d') + ov(k * 7.5 - 1, -48, .9, .9, '#fff') for k in (-1, 1)), (0, -38), dict(head_move, when='rest', look=8)),
         ('eyes closed', "g.strokeStyle='#3d322b';g.lineWidth=2;" + ''.join(f"g.beginPath();g.arc({k * 7.5},-49,5,.35,Math.PI-.35);g.stroke();" for k in (-1, 1)), (0, -38), dict(head_move, when='action')),
         ('beak', "g.strokeStyle='#3d322b';g.lineWidth=3;g.beginPath();g.moveTo(-15,-58);g.lineTo(-2,-51);g.moveTo(15,-58);g.lineTo(2,-51);g.stroke();" + tri('#2f2924', -3, -43, 3, -43, 0, -34), (0, -38), head_move),
         ('claws', ''.join(ov(k * 7 + i * 3.4, 1, 1.5, 4, '#2f2924') for k in (-1, 1) for i in (-1, 0, 1)), (0, 0), {})]
    return vector('owl', 'Сова', (-24, -74, 48, 92), S)

# ---------- сом: фото сбоку, нос влево ----------
def catfish():
    im = Image.open(A / 'som.webp').convert('RGBA')
    def poly(*pts):
        return lambda d, s: d.polygon([(x * s, y * s) for x, y in pts], fill=255)
    upper = poly((0, 27), (31, 27), (31, 43), (24, 43), (20, 37), (0, 45))
    lower = poly((43, 71), (56, 62), (68, 66), (76, 106), (60, 106), (58, 80), (50, 84), (43, 79))
    jaw = poly((21, 50), (36, 61), (52, 68), (68, 69), (69, 80), (50, 80), (32, 71), (21, 60))
    dorsal = poly((119, 0), (131, 0), (131, 12), (119, 14))
    pec = poly((104, 66), (117, 68), (137, 86), (133, 91), (116, 87), (106, 75))
    pelvic = poly((154, 63), (167, 63), (174, 72), (160, 72))
    tail = lambda d, s: d.rectangle([306 * s, 0, im.width * s, im.height * s], fill=255)
    gone = Image.new('L', (im.width * 4, im.height * 4), 0); d = ImageDraw.Draw(gone)
    for f in (upper, lower, jaw, poly((119, 0), (131, 0), (131, 10), (119, 11)), poly((106, 76), (117, 75), (137, 86), (133, 91), (116, 87)), poly((157, 66), (174, 66), (174, 72), (160, 72))): f(d, 4)
    d.rectangle([318 * 4, 0, gone.width, gone.height], fill=255)
    body = im.copy(); body.putalpha(ImageChops.multiply(im.getchannel('A'), ImageChops.invert(gone.resize(im.size, Image.LANCZOS))))
    mouth = Image.new('RGBA', (im.width * 4, im.height * 4), (0, 0, 0, 0))
    ImageDraw.Draw(mouth).polygon([(x * 4, y * 4) for x, y in ((24, 52), (38, 61), (54, 68), (66, 68), (58, 75), (40, 70), (26, 60))], fill=(60, 24, 30, 255))
    mouth = mouth.resize(im.size, Image.LANCZOS)
    parts = [cropped('whisker top', cut(im, upper), (28, 39), swing=7, speed=1.8),
             cropped('dorsal fin', cut(im, dorsal), (125, 12), swing=6, speed=2.2),
             cropped('mouth', mouth, (66, 70), when='action'),
             cropped('jaw', cut(im, jaw), (66, 71), open=-20),
             cropped('tail', cut(im, tail), (312, 40), swing=8, speed=2.4, phase=2.5),
             cropped('body', body, (190, 45)),
             cropped('whisker bottom', cut(im, lower), (56, 66), swing=8, speed=2.1, phase=1.3),
             cropped('pelvic fin', cut(im, pelvic), (158, 65), swing=10, speed=3, phase=.7),
             cropped('pectoral fin', cut(im, pec), (110, 70), swing=11, speed=3)]
    return dict(name='catfish', title='Сом', w=im.width, h=im.height, game=dict(x=0, y=0, w=im.width, h=im.height), parts=parts)

with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page()
    duck_rect = (-23, -54, 46, 105)
    all_ = [bird('duck', 'Утка', 'duck_brown', duck_rect, (78, '#8a6a48', '#4a3624', '#3a55c8'), (78, 74, 31, 50, 116), 40, 295, (12, 16, 24, 35.5, 8, 4)),
            bird('drake', 'Селезень', 'drake', duck_rect, (78, '#9a948c', '#4a4540', '#3a55c8'), (81, 74, 31, 50, 116), 40, 295, (12, 16, 24, 35.5, 8, 4)),
            bird('duckling', 'Утёнок', 'duckling', (-11, -12.34, 22, 24.67), (24, '#f2c22e', '#c9901a', None), (53, 38, 44, 36, 66), 15, feet=(7, 6, 11, 43, 17, 7)),
            gull(), fox(), cat(), catfish(), owl()]
    b.close()
for pf in all_:
    f = A / f"{pf['name']}.prefab.json"; f.write_text(json.dumps(pf, ensure_ascii=False)); print(f.name, f.stat().st_size // 1024, 'KB', len(pf['parts']))
