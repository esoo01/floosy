const { JSDOM } = require('jsdom'); const fs=require('fs');
const dom = new JSDOM(fs.readFileSync('/workspace/floosy/index.html','utf8'), { runScripts:'dangerously', resources:'usable', url:'http://localhost:8765/', pretendToBeVisual:true, beforeParse(w){ w.scrollTo=()=>{}; w.confirm=()=>true; } });
const d=dom.window.document, W=dom.window;
setTimeout(()=>{
  d.querySelector('[data-action="demo"]').dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const s=W.Core.get(); s.settings.monthlyTarget=5000000; W.Core.save(); W.Core.get(); location=null;
  // force re-render through a route click
  d.querySelector('[data-route="activity"]').dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  d.querySelector('[data-route="home"]').dispatchEvent(new W.MouseEvent('click',{bubbles:true}));
  const card=[...d.querySelectorAll('.stat')].find(e=>e.textContent.includes('آمن للصرف'));
  console.log('CAPPED CARD:', card.textContent.replace(/\s+/g,' ').trim());
}, 700);
