import sys; sys.path.insert(0,'/tmp/claude-0/-home-claude/b3425179-0b50-59ff-af43-e725ed808083/scratchpad')
import srv
from playwright.sync_api import sync_playwright
with srv.serve(root='/home/claude/testing',port=8766):
  with sync_playwright() as p:
    b=p.chromium.launch()
    for w in (320,390,820,1440,1920):
      pg=b.new_page(viewport={'width':w,'height':900}); errs=[]; bad=[]
      pg.on('pageerror',lambda e:errs.append(str(e)))
      pg.on('response',lambda r:bad.append(r.url) if r.status>=400 and 'fonts.g' not in r.url else None)
      for u in ['work/projects/madya-swa-nyuku.html','work/index.html']:
        pg.goto('http://localhost:8766/'+u); pg.wait_for_timeout(500)
        for y in range(0,60000,900):
          pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(30)
        sw=pg.evaluate('document.documentElement.scrollWidth')
        broken=pg.evaluate("[...document.images].filter(i=>i.complete&&i.naturalWidth==0).map(i=>i.src)")
        print(w,u,'scrollW',sw,'broken',broken)
      print(w,'errs',errs,'http',bad[:3]); pg.close()
    pg=b.new_page(viewport={'width':1440,'height':900}); pg.goto('http://localhost:8766/work/projects/madya-swa-nyuku.html'); pg.wait_for_timeout(500)
    def read(): return pg.evaluate("[...document.querySelectorAll('#pc-calc .jd-rowv b')].map(e=>e.textContent).join(' | ')+' || '+document.querySelector('#pc-calc .jd-status').textContent")
    print(read())
    for t in ['3-room','12-room','School','Small shop']:
      pg.click(f"#pc-calc .jd-pre button:has-text('{t}')"); print(t,'->',read())
    pg.screenshot(path='/home/claude/mdsn-enh/shots/cs-top.png')
    pg.locator('#pc-calc').screenshot(path='/home/claude/mdsn-enh/shots/cs-calc.png')
    pg.set_viewport_size({'width':390,'height':844}); pg.screenshot(path='/home/claude/mdsn-enh/shots/cs-top-m.png')
