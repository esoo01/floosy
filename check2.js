const { JSDOM } = require('jsdom');
const fs = require('fs');
const dom = new JSDOM(fs.readFileSync('/workspace/floosy/index.html','utf8'), { runScripts:'dangerously', resources:'usable', url:'http://localhost:8765/', pretendToBeVisual:true,
  beforeParse(w){ w.scrollTo=()=>{}; w.confirm=()=>true; } });
const d = dom.window.document, W = dom.window;
const click = (s)=>{const e=typeof s==='string'?d.querySelector(s):s; if(!e){console.log('MISSING',s);return;} e.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));};
setTimeout(()=>{
  click('[data-action="demo"]');
  // home quick add
  const inp = d.querySelector('#home-nl');
  console.log('home quick bar:', !!inp);
  inp.value = 'قهوة 45';
  click('[data-action="home-nl-go"]');
  console.log('sheet opened:', !!d.querySelector('#nl-input'), 'amount:', d.querySelector('#amt-val') && d.querySelector('#amt-val').textContent.trim(), 'cat on:', (d.querySelector('#cat-chips .chip.on')||{}).textContent);
  console.log('footer save present:', !!d.querySelector('.sheet .foot #save-tx'));
  click('#save-tx');
  const st = JSON.parse(W.localStorage.getItem('floosy.v1'));
  const last = st.txns[st.txns.length-1];
  console.log('saved:', last.amount, last.categoryId);
  // reports avg
  click('[data-route="reports"]');
  const t = d.querySelector('#view').textContent;
  const m = t.match(/متوسط اليوم([^ع]*)/);
  console.log('avg block:', m && m[1].trim().slice(0,20), '| sub:', (t.match(/على مدى[^\n]*/)||[''])[0].slice(0,24));
  console.log('cmp label present:', t.includes('نفس الفترة'));
  click('[data-route="home"]');
  console.log('hero cmp:', (d.querySelector('#view').textContent.match(/[▲▼]\s\d+%[^\n]*/)||[''])[0].slice(0,40));
}, 700);
