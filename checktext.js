const { JSDOM } = require('jsdom');
const fs = require('fs');
const html = fs.readFileSync('/workspace/floosy/index.html', 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', resources: 'usable', url: 'http://localhost:8765/', pretendToBeVisual: true,
  beforeParse(w){ w.scrollTo=()=>{}; w.confirm=()=>true; } });
const doc = dom.window.document;
setTimeout(() => {
  doc.querySelector('[data-action="demo"]').dispatchEvent(new dom.window.MouseEvent('click',{bubbles:true}));
  const t = doc.querySelector('#view').textContent;
  console.log('HOME:', t.split('\n').filter(x=>x.includes('محفظ')||x.includes('فاضل')||x.includes('دخل')).join(' | '));
  doc.querySelector('[data-route="reports"]').dispatchEvent(new dom.window.MouseEvent('click',{bubbles:true}));
  console.log('REPORTS pill:', doc.querySelector('.pill').textContent);
  doc.querySelector('[data-route="more"]').dispatchEvent(new dom.window.MouseEvent('click',{bubbles:true}));
  console.log('MORE:', [...doc.querySelectorAll('.wrow .tiny')].map(e=>e.textContent).join(' | '));
}, 600);
