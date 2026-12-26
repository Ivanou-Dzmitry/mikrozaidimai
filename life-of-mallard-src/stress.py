import pathlib,random
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':540,'height':960});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.clock.install();pg.goto(pathlib.Path('duck.html').resolve().as_uri());pg.clock.run_for(500)
    pg.mouse.click(270,400);pg.clock.run_for(100);pg.screenshot(path='s1.png')
    # long random play, stepping the game logic directly
    n=pg.evaluate("""()=>{let n=0;for(let i=0;i<40000;i++){if(i%90===0){S.tx=40+Math.random()*460;S.ty=-110+Math.random()*140;main=1}if(i%200===0)dive();S.hp=100;S.mode='play';update(.03);if(i%40===0){draw();ui();n++}}return [n,Math.round(S.d)]}""")
    print('frames',n)
    pg.evaluate("S=fresh();seed();S.mode='play'");pg.clock.run_for(200);pg.screenshot(path='s2.png')
    # state saved by the previous version
    pg.evaluate("S.next.bank=1;S.ty=-100;main=1");a=pg.evaluate("S.d");pg.clock.run_for(3000);print('moved',pg.evaluate("S.d")-a)
    print(errs);b.close()
