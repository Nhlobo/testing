import sys; sys.path.insert(0,'/tmp/claude-0/-home-claude/b3425179-0b50-59ff-af43-e725ed808083/scratchpad')
import srv
from playwright.sync_api import sync_playwright
O='/home/claude/mdsn-enh/shots/'
FIX='.top{position:static!important}.rv{opacity:1!important}.wa-fab{display:none!important}'
with srv.serve(root='/home/claude/mdsn-enh',port=8779):
  with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    for name,vw,vh,mob in [('desktop',1440,900,False),('phone',390,844,True)]:
      c=b.new_context(viewport={'width':vw,'height':vh},device_scale_factor=2 if mob else 1,is_mobile=mob,has_touch=mob)
      pg=c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.route('**/fonts.g*/**',lambda r:r.abort())
      pg.goto('http://localhost:8779/index.html'); pg.add_style_tag(content=FIX); pg.wait_for_timeout(500)
      pg.screenshot(path=O+f'home-{name}.jpg',type='jpeg',quality=86)
      pg.locator('#pests').screenshot(path=O+f'tiles-{name}.jpg',type='jpeg',quality=86)
      pg.locator('.tile').nth(0).click(); pg.wait_for_timeout(400); pg.screenshot(path=O+f'drawer-{name}.jpg',type='jpeg',quality=86); pg.keyboard.press('Escape')
      pg.locator('.real').screenshot(path=O+f'real-{name}.jpg',type='jpeg',quality=86)
      pg.locator('#estimate').scroll_into_view_if_needed(); pg.fill('#rooms','4'); pg.fill('[data-ex=rodents] input','1'); pg.select_option('#disc','first'); pg.wait_for_timeout(300)
      pg.locator('#estimate').screenshot(path=O+f'estimate-{name}.jpg',type='jpeg',quality=86)
      if mob: pg.locator('#estimate .quote').screenshot(path=O+'quote-phone.jpg',type='jpeg',quality=86)
      pg.locator('.prices').screenshot(path=O+f'prices-{name}.jpg',type='jpeg',quality=86)
      for u in ['pricing','contact','about']:
        pg.goto(f'http://localhost:8779/{u}.html'); pg.add_style_tag(content=FIX); pg.wait_for_timeout(300); pg.screenshot(path=O+f'{u}-{name}.jpg',type='jpeg',quality=86)
      for u in ['index','pricing','contact','about']:
        pg.goto(f'http://localhost:8779/{u}.html'); print(name,u,pg.evaluate("document.documentElement.scrollWidth"),vw)
      c.close()
    print('errors',errs)
