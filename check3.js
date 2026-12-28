const { JSDOM } = require('jsdom'); const fs=require('fs');
const dom = new JSDOM(fs.readFileSync('/workspace/floosy/index.html','utf8'), { runScripts:'dangerously', resources:'usable', url:'http://localhost:8765/', pretendToBeVisual:true, beforeParse(w){ w.scrollTo=()=>{}; w.confirm=()=>true; } });
const d=dom.window.document, W=dom.window;
const click=(s)=>{const e=typeof s==='string'?d.querySelector(s):s; if(!e){console.log('MISSING',s);return;} e.dispatchEvent(new W.MouseEvent('click',{bubbles:true}));};
setTimeout(()=>{
  click('[data-action="demo"]');
  // 1) safe to spend capped by cash
  const st=JSON.parse(W.localStorage.getItem('floosy.v1'));
  const cash = st.wallets.reduce((sum,w)=>{let b=w.opening||0; for(const t of st.txns){ if(t.type==='income'&&t.walletId===w.id)b+=t.amount; else if(t.type==='expense'&&t.walletId===w.id)b-=t.amount; else if(t.type==='transfer'){ if(t.walletId===w.id)b-=t.amount; if(t.toWalletId===w.id)b+=t.amount; } } return sum+b;},0);
  const card = [...d.querySelectorAll('.stat')].find(e=>e.textContent.includes('آمن للصرف'));
  console.log('CASH', cash/100, '| card:', card ? card.textContent.replace(/\s+/g,' ').trim() : 'none');
  // 2) version
  click('[data-route="more"]'); click('[data-route="settings"]');
  console.log('settings version:', [...d.querySelectorAll('.kv')].map(e=>e.textContent.replace(/\s+/g,' ')).find(x=>x.includes('نسخة')));
  // 3) font-face present
  const css=[...d.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href);
  console.log('styles:', css.length);
  // 4) quick add direct save + unknown term fallback
  click('[data-route="home"]');
  const before=JSON.parse(W.localStorage.getItem('floosy.v1')).txns.length;
  const inp=d.querySelector('#home-nl'); inp.value='زرفنة 60';
  click('[data-action="home-nl-go"]');
  const after=JSON.parse(W.localStorage.getItem('floosy.v1')).txns;
  console.log('direct save unknown term:', before, '->', after.length, '| last cat:', after[after.length-1].categoryId, '| note:', after[after.length-1].note);
  console.log('undo btn:', !!d.querySelector('#toast-undo'));
}, 800);
