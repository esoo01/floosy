/* فلوسي — app: router, sheets, events */
(function () {
  'use strict';
  const C = window.Core, V = window.Views;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const esc = V.esc;

  const st = {
    route: 'home',
    month: C.thisMonth(),
    q: '',
    type: 'all',
    catId: null,
    catKind: 'expense',
    editId: null
  };

  const TABS = [
    ['home', 'الرئيسية', 'home'],
    ['activity', 'الحركة', 'list'],
    ['reports', 'التقارير', 'pie'],
    ['budget', 'الميزانية', 'target'],
    ['more', 'المزيد', 'more']
  ];

  /* ---------------- toast ---------------- */
  let toastTimer;
  function toast(msg, opts) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), (opts && opts.ms) || 2200);
  }

  function toastUndo(msg, undoFn) {
    const el = $('#toast');
    if (!el) return;
    el.innerHTML = `<span>${esc(msg)}</span> <button style="color:#7FE3C6;font-weight:800;margin-inline-start:10px" id="toast-undo">تراجع</button>`;
    el.classList.add('show');
    clearTimeout(toastTimer);
    const hide = () => { el.classList.remove('show'); el.innerHTML = ''; };
    toastTimer = setTimeout(hide, 5000);
    const b = $('#toast-undo');
    if (b) b.onclick = () => { undoFn(); hide(); render(); toast('رجعت ✓'); };
  }

  function quickSave(text) {
    const parsed = parseNatural(text);
    if (!parsed || !parsed.amount) { toast('مش لاقي مبلغ في الجملة، جرّب: قهوة 45'); return false; }
    const w = C.wallets()[0];
    if (!w) { toast('ضيف محفظة الأول'); return false; }
    const row = C.addTxn({
      type: parsed.type, amount: parsed.amount, categoryId: parsed.categoryId,
      walletId: w.id, toWalletId: null, date: C.today(), note: parsed.note || '', tags: []
    });
    render();
    toastUndo('اتسجلت: ' + (parsed.note || C.catName(parsed.categoryId)) + ' ' + C.money(parsed.amount), () => { C.deleteTxn(row.id); });
    return true;
  }

  /* ---------------- sheets ---------------- */
  const sheetStack = [];
  function openSheet(title, body, opts) {
    opts = opts || {};
    const root = $('#sheet-root');
    root.style.pointerEvents = 'auto';
    const wrap = document.createElement('div');
    wrap.className = 'sheet-layer';
    wrap.innerHTML = `<div class="backdrop"></div>
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="grip"></div>
        <div class="head"><h3>${esc(title)}</h3>
          <button class="icon-btn ghost" data-sheet-close aria-label="إغلاق">${V.icon('close', 20)}</button></div>
        <div class="body">${body}</div>
        ${opts.footer ? `<div class="foot">${opts.footer}</div>` : ''}
      </div>`;
    root.appendChild(wrap);
    requestAnimationFrame(() => {
      wrap.querySelector('.backdrop').classList.add('show');
      wrap.querySelector('.sheet').classList.add('show');
    });
    wrap.querySelector('.backdrop').addEventListener('click', () => closeSheet());
    wrap.querySelector('[data-sheet-close]').addEventListener('click', () => closeSheet());
    sheetStack.push(wrap);
    if (opts.onMount) opts.onMount(wrap);
    return wrap;
  }
  function closeSheet() {
    const wrap = sheetStack.pop();
    if (!wrap) { $('#sheet-root').style.pointerEvents = 'none'; return; }
    wrap.querySelector('.backdrop').classList.remove('show');
    wrap.querySelector('.sheet').classList.remove('show');
    setTimeout(() => wrap.remove(), 260);
    if (!sheetStack.length) $('#sheet-root').style.pointerEvents = 'none';
  }
  function closeAllSheets() { while (sheetStack.length) closeSheet(); }

  /* ---------------- router ---------------- */
  function go(route, opts) {
    opts = opts || {};
    st.route = route;
    if (opts.keepFilters !== true && route === 'activity' && opts.reset) {
      st.q = ''; st.type = 'all'; st.catId = null;
    }
    render();
    window.scrollTo({ top: 0, behavior: opts.smooth ? 'smooth' : 'auto' });
  }

  const TITLES = {
    wallets: 'المحافظ', categories: 'التصنيفات', recurring: 'المتكرر والاشتراكات',
    goals: 'أهداف الادخار', debts: 'الديون', settings: 'الإعدادات'
  };

  function render() {
    const s = C.get();
    const view = $('#view');
    const bar = $('#topbar');
    const isOnboarding = !s.settings.onboarded && st.route !== 'demo';

    if (isOnboarding) {
      bar.innerHTML = `<div class="brand"><span class="logo">${V.icon('wallet', 18)}</span><span>فلوسي<small>اعرف فلوسك راحت فين</small></span></div>`;
      view.innerHTML = V.onboarding();
      $('#tabbar').style.display = 'none';
      $('#fab').style.display = 'none';
      return;
    }
    $('#tabbar').style.display = 'flex';
    $('#fab').style.display = st.route === 'activity' || st.route === 'home' ? 'grid' : 'grid';

    const subScreens = ['wallets', 'categories', 'recurring', 'goals', 'debts', 'settings'];
    bar.innerHTML = subScreens.includes(st.route) ? V.topbar({ back: true, title: TITLES[st.route] }) : V.topbar();

    switch (st.route) {
      case 'home': view.innerHTML = V.home(st); break;
      case 'activity': view.innerHTML = V.activity(st); break;
      case 'reports': view.innerHTML = V.reports(st); break;
      case 'budget': view.innerHTML = V.budget(st); break;
      case 'wallets': view.innerHTML = V.wallets(); break;
      case 'categories': view.innerHTML = V.categories(st); break;
      case 'recurring': view.innerHTML = V.recurring(); break;
      case 'goals': view.innerHTML = V.goals(); break;
      case 'debts': view.innerHTML = V.debts(); break;
      case 'more': view.innerHTML = V.more(); break;
      case 'settings': view.innerHTML = V.settings(); break;
      default: view.innerHTML = V.home(st);
    }

    $('#tabbar').innerHTML = TABS.map(([r, label, ic]) =>
      `<button data-action="go" data-route="${r}" class="${st.route === r || (r === 'more' && subScreens.includes(st.route)) ? 'on' : ''}">
        ${V.icon(ic, 23)}<span>${label}</span></button>`).join('');

    const homeNl = $('#home-nl');
    if (homeNl) homeNl.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const txt = homeNl.value.trim();
      if (!txt) return;
      if (quickSave(txt)) homeNl.value = '';
    });

    const searchInput = $('#search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        st.q = e.target.value;
        const rows = $('#view');
        // re-render list only, keep focus
        const pos = e.target.selectionStart;
        render();
        const ni = $('#search-input');
        if (ni) { ni.focus(); ni.setSelectionRange(pos, pos); }
      });
    }
  }

  /* ---------------- number keypad / calculator ---------------- */
  function calc(expr) {
    const t = expr.replace(/[×xX]/g, '*').replace(/[÷]/g, '/').replace(/[−]/g, '-');
    const toks = t.match(/(\d+(?:\.\d+)?)|[+\-*/]/g);
    if (!toks) return null;
    const nums = [], ops = [];
    let expectNum = true;
    for (const tk of toks) {
      if (/^[\d.]/.test(tk)) {
        if (!expectNum) return null;
        nums.push(parseFloat(tk)); expectNum = false;
      } else {
        if (expectNum) { if (tk === '-') { nums.push(0); ops.push('-'); expectNum = true; continue; } return null; }
        ops.push(tk); expectNum = true;
      }
    }
    if (expectNum && ops.length) { ops.pop(); }
    if (!nums.length) return null;
    for (let i = 0; i < ops.length; i++) {
      if (ops[i] === '*' || ops[i] === '/') {
        const a = nums[i], b = nums[i + 1];
        if (b === undefined) break;
        nums[i] = ops[i] === '*' ? a * b : (b === 0 ? a : a / b);
        nums.splice(i + 1, 1); ops.splice(i, 1); i--;
      }
    }
    let res = nums[0];
    for (let i = 0; i < ops.length; i++) {
      const b = nums[i + 1];
      if (b === undefined) break;
      res = ops[i] === '+' ? res + b : res - b;
    }
    return Math.round(res * 100) / 100;
  }

  /* ---------------- add / edit transaction ---------------- */
  const addState = { type: 'expense', expr: '', categoryId: null, walletId: null, date: C.today(), note: '', tags: [] };

  function categoryChips(kind, selected) {
    const cats = C.get().categories.filter((c) => c.kind === kind);
    return cats.map((c) => `<button class="chip ${c.id === selected ? 'on' : ''}" data-pick-cat="${c.id}">
      <span>${c.icon}</span>${esc(c.name)}${c.parentId ? ' <span class="tiny muted">›</span>' : ''}</button>`).join('');
  }

  function addSheet(existing, prefill) {
    const s = C.get();
    addState.type = existing ? existing.type : (prefill && prefill.type ? prefill.type : 'expense');
    addState.expr = existing ? String(existing.amount / 100) : (prefill && prefill.amount ? String(prefill.amount / 100) : '');
    addState.categoryId = existing ? existing.categoryId : (prefill && prefill.categoryId ? prefill.categoryId : null);
    addState.walletId = existing ? existing.walletId : (C.wallets()[0] || {}).id;
    addState.toWalletId = existing ? existing.toWalletId : null;
    addState.date = existing ? existing.date : C.today();
    addState.note = existing ? (existing.note || '') : (prefill && prefill.note ? prefill.note : '');
    addState.tags = existing ? (existing.tags || []) : [];
    st.editId = existing ? existing.id : null;

    const isTransfer = addState.type === 'transfer';
    const body = `
      ${!existing ? `<div class="nlbox">
        <div class="nl-label">⚡ إضافة سريعة بالكلام</div>
        <input class="inp" id="nl-input" placeholder="قهوة 45 • صرفت 250 أكل • دخل 5000 مرتب" autocomplete="off" enterkeyhint="done">
        <div class="nl-hint">اكتب ودوس Enter — أعبّي المبلغ والتصنيف، وإنت تراجع وتدوس سجّل.</div>
      </div>` : ''}
      <div class="seg" id="type-seg" style="margin-bottom:12px">
        ${[['expense', 'مصروف'], ['income', 'دخل'], ['transfer', 'تحويل']].map(([v, l]) =>
          `<button data-pick-type="${v}" aria-selected="${addState.type === v}">${l}</button>`).join('')}
      </div>
      <div class="amount-box">
        <div class="val" id="amt-val">0<span class="cur">${C.CUR[s.settings.currency] || ''}</span></div>
        <div class="hint" id="amt-hint"></div>
      </div>
      <div class="pad" id="pad">
        ${['1','2','3','÷','4','5','6','×','7','8','9','−','.','0','⌫','+'].map((k) =>
          `<button data-key="${k}" class="${'÷×−+'.includes(k) ? 'op' : k === '⌫' ? 'del' : ''}">${k}</button>`).join('')}
        <button data-key="=" class="eq" style="grid-column:span 2">=</button>
        <button data-key="clear" class="del" style="grid-column:span 2">مسح</button>
      </div>

      <div id="cat-block" style="margin-top:16px;${isTransfer ? 'display:none' : ''}">
        <label style="display:block;font-size:12.5px;font-weight:700;color:var(--ink-2);margin-bottom:8px">التصنيف</label>
        <div class="chips" id="cat-chips">${categoryChips(addState.type === 'income' ? 'income' : 'expense', addState.categoryId)}</div>
      </div>

      <div style="margin-top:16px">
        <label style="display:block;font-size:12.5px;font-weight:700;color:var(--ink-2);margin-bottom:8px">${isTransfer ? 'من محفظة' : 'المحفظة'}</label>
        <div class="chips" id="wallet-chips">
          ${C.wallets().map((w) => `<button class="chip ${w.id === addState.walletId ? 'on' : ''}" data-pick-wallet="${w.id}">
            <span style="width:8px;height:8px;border-radius:50%;background:${w.color};display:inline-block"></span>${esc(w.name)}</button>`).join('')}
        </div>
      </div>

      <div id="to-wallet-block" style="margin-top:14px;${isTransfer ? '' : 'display:none'}">
        <label style="display:block;font-size:12.5px;font-weight:700;color:var(--ink-2);margin-bottom:8px">إلى محفظة</label>
        <div class="chips" id="to-wallet-chips">
          ${C.wallets().filter((w) => w.id !== addState.walletId).map((w) => `<button class="chip ${w.id === addState.toWalletId ? 'on' : ''}" data-pick-to="${w.id}">
            <span style="width:8px;height:8px;border-radius:50%;background:${w.color};display:inline-block"></span>${esc(w.name)}</button>`).join('')}
        </div>
      </div>

      <div class="row" style="gap:10px;margin-top:16px">
        <div style="flex:1"><label style="display:block;font-size:12.5px;font-weight:700;color:var(--ink-2);margin-bottom:6px">التاريخ</label>
          <input type="date" class="inp" id="tx-date" value="${addState.date}"></div>
      </div>
      <div class="field" style="margin-top:12px"><label>ملاحظة (اختياري)</label>
        <input class="inp" id="tx-note" value="${esc(addState.note)}" placeholder="مثلاً: غدا مع الشلة"></div>
      <div class="field"><label>تاجات (اختياري، بفاصلة)</label>
        <input class="inp" id="tx-tags" value="${esc((addState.tags || []).join(', '))}" placeholder="فرح، عربية"></div>
    `;

    const wrap = openSheet(existing ? 'تعديل حركة' : 'حركة جديدة', body, {
      footer: `<button class="btn" id="save-tx">${existing ? 'احفظ التعديل' : 'سجّل الحركة'}</button>
        ${existing ? `<button class="btn danger" id="del-tx" style="margin-top:8px">امسح الحركة</button>` : ''}`,
      onMount(el) {
        const valEl = $('#amt-val', el);
        const hintEl = $('#amt-hint', el);
        function paint() {
          const v = addState.expr || '0';
          valEl.innerHTML = `${esc(v)}<span class="cur">${C.CUR[C.get().settings.currency] || ''}</span>`;
          const r = addState.expr.match(/[+\-*/×÷−]/) ? calc(addState.expr) : null;
          hintEl.textContent = r !== null && r !== undefined ? '= ' + C.fmtNum(r, r % 1 ? 2 : 0) : '';
        }
        el.addEventListener('click', (ev) => {
          const k = ev.target.closest('[data-key]');
          if (k) {
            const key = k.dataset.key;
            if (key === 'clear') addState.expr = '';
            else if (key === '⌫') addState.expr = addState.expr.slice(0, -1);
            else if (key === '=') { const r = calc(addState.expr); if (r !== null) addState.expr = String(r); }
            else if ('÷×−+'.includes(key)) {
              if (!addState.expr) addState.expr = '0' + key;
              else if (/[+\-*/×÷−]$/.test(addState.expr)) addState.expr = addState.expr.slice(0, -1) + key;
              else addState.expr += key;
            } else if (key === '.') {
              const last = addState.expr.split(/[^0-9.]/).pop();
              if (!last.includes('.')) addState.expr += (last ? '.' : '0.');
            } else {
              if (addState.expr === '0') addState.expr = key;
              else addState.expr += key;
            }
            paint();
            return;
          }
          const t = ev.target.closest('[data-pick-type]');
          if (t) {
            addState.type = t.dataset.pickType;
            $$('#type-seg button', el).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.pickType === addState.type)));
            const isT = addState.type === 'transfer';
            if (isT && !addState.toWalletId) {
              const other = C.wallets().find((w) => w.id !== addState.walletId);
              if (other) addState.toWalletId = other.id;
              const twc = $('#to-wallet-chips', el);
              if (twc) twc.innerHTML = C.wallets().filter((x) => x.id !== addState.walletId).map((x) =>
                `<button class="chip ${x.id === addState.toWalletId ? 'on' : ''}" data-pick-to="${x.id}">
                  <span style="width:8px;height:8px;border-radius:50%;background:${x.color};display:inline-block"></span>${esc(x.name)}</button>`).join('');
            }
            $('#cat-block', el).style.display = isT ? 'none' : '';
            $('#to-wallet-block', el).style.display = isT ? '' : 'none';
            if (!isT) {
              addState.categoryId = null;
              $('#cat-chips', el).innerHTML = categoryChips(addState.type === 'income' ? 'income' : 'expense', null);
            }
            return;
          }
          const c = ev.target.closest('[data-pick-cat]');
          if (c) {
            addState.categoryId = c.dataset.pickCat;
            $$('#cat-chips .chip', el).forEach((b) => b.classList.toggle('on', b.dataset.pickCat === addState.categoryId));
            return;
          }
          const w = ev.target.closest('[data-pick-wallet]');
          if (w) {
            addState.walletId = w.dataset.pickWallet;
            $$('#wallet-chips .chip', el).forEach((b) => b.classList.toggle('on', b.dataset.pickWallet === addState.walletId));
            const tw = $('#to-wallet-chips', el);
            if (tw) tw.innerHTML = C.wallets().filter((x) => x.id !== addState.walletId).map((x) =>
              `<button class="chip ${x.id === addState.toWalletId ? 'on' : ''}" data-pick-to="${x.id}">
                <span style="width:8px;height:8px;border-radius:50%;background:${x.color};display:inline-block"></span>${esc(x.name)}</button>`).join('');
            return;
          }
          const tw = ev.target.closest('[data-pick-to]');
          if (tw) {
            addState.toWalletId = tw.dataset.pickTo;
            $$('#to-wallet-chips .chip', el).forEach((b) => b.classList.toggle('on', b.dataset.pickTo === addState.toWalletId));
            return;
          }
        });

        const nl = $('#nl-input', el);
        if (nl) nl.addEventListener('keydown', (ev) => {
          if (ev.key !== 'Enter') return;
          ev.preventDefault();
          const parsed = parseNatural(nl.value);
          if (!parsed) { toast('مش فاهم الجملة، جرّب: قهوة 45'); return; }
          addState.expr = String(parsed.amount / 100);
          if (parsed.type) {
            addState.type = parsed.type;
            $$('#type-seg button', el).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.pickType === addState.type)));
            $('#cat-block', el).style.display = parsed.type === 'transfer' ? 'none' : '';
            $('#to-wallet-block', el).style.display = parsed.type === 'transfer' ? '' : 'none';
            $('#cat-chips', el).innerHTML = categoryChips(parsed.type === 'income' ? 'income' : 'expense', parsed.categoryId);
          }
          if (parsed.categoryId) {
            addState.categoryId = parsed.categoryId;
            $$('#cat-chips .chip', el).forEach((b) => b.classList.toggle('on', b.dataset.pickCat === parsed.categoryId));
          }
          if (parsed.note) { addState.note = parsed.note; $('#tx-note', el).value = parsed.note; }
          paint();
          toast('اتقرأت ✓ ' + C.money(parsed.amount));
        });

        $('#save-tx', el).addEventListener('click', () => {
          const expr = addState.expr;
          const val = /[+\-*/×÷−]/.test(expr) ? calc(expr) : parseFloat(expr || '0');
          const minor = Math.round((val || 0) * 100);
          if (!minor || minor <= 0) { toast('اكتب المبلغ الأول'); return; }
          const date = $('#tx-date', el).value || C.today();
          const note = $('#tx-note', el).value.trim();
          const tags = $('#tx-tags', el).value.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 5);
          if (!addState.walletId) { toast('اختار محفظة'); return; }
          if (addState.type === 'transfer' && (!addState.toWalletId || addState.toWalletId === addState.walletId)) {
            toast('اختار محفظتين مختلفتين'); return;
          }
          if (addState.type !== 'transfer' && !addState.categoryId) { toast('اختار تصنيف'); return; }
          const payload = {
            type: addState.type, amount: minor, categoryId: addState.type === 'transfer' ? null : addState.categoryId,
            walletId: addState.walletId, toWalletId: addState.type === 'transfer' ? addState.toWalletId : null,
            date, note, tags
          };
          if (existing) {
            C.updateTxn(existing.id, payload);
            toast('اتعدّلت ✓');
          } else {
            C.addTxn(payload);
            toast('اتسجلت ✓');
          }
          closeSheet();
          render();
        });

        const del = $('#del-tx', el);
        if (del) del.addEventListener('click', () => {
          const row = C.deleteTxn(existing.id);
          closeSheet();
          render();
          toast('اتمسحت', { ms: 4000 });
          setTimeout(() => {
            const t = $('#toast');
            if (t && t.classList.contains('show')) {
              t.innerHTML = `<span>اتمسحت</span> <button style="color:#7FE3C6;font-weight:800;margin-inline-start:8px" id="undo-del">تراجع</button>`;
              const u = $('#undo-del');
              if (u) u.onclick = () => { if (row) C.restoreTxn(row); render(); toast('رجعت ✓'); };
            }
          }, 60);
        });
        paint();
      }
    });
    return wrap;
  }

  /* ---------------- natural language parse ---------------- */
  const KW = [
    [/عيش|خضار|فاكه|لحمة|لحم|فراخ|جزار|فرن|بقالة|سوبر ماركت/i, 'c-food'],
    [/صيانة|سباك|كهربائي|نجار|تنظيف|شغالة|بواب/i, 'c-home'],
    [/تحليل|أشعة|اشعة|أسنان|اسنان|دكتور|عيادة|مستشفى|دوا|صيدلية/i, 'c-health'],
    [/حلاق|كوافير|جيم|تمرين|نادي/i, 'c-fun'],
    [/قسط|أقساط|اقساط|جمعية|سلفة|سلفه/i, 'c-other'],
    [/قهو|كافيه|كافي|coffee|نسكافيه|starbucks|ستاربكس/i, 'c-coffee'],
    [/أكل|اكل|غدا|غداء|عشا|عشاء|فطار|فطور|مطعم|ساندوتش|برجر|بيتزا|food|lunch|dinner|breakfast/i, 'c-food'],
    [/تاكسي|اوبر|أوبر|اوبر|مواصلات|بنزين|مترو|أتوبيس|اتوبيس|uber|taxi|بنزينة|باص/i, 'c-trans'],
    [/فاتورة|فواتير|كهربا|غاز|نت|إنترنت|انترنت|مياه|موبايل|bill|internet/i, 'c-bills'],
    [/سوبر|ماركت|تسوق|هدوم|تيشيرت|جزمة|shop|market|ملابس/i, 'c-shop'],
    [/بيت|إيجار|ايجار|أثاث|اثاث|تصليح|home|rent/i, 'c-home'],
    [/دوا|دكتور|صيدلية|مستشفى|علاج|health|pharmacy|doctor/i, 'c-health'],
    [/كتاب|كورس|تعليم|مدرسة|جامعة|book|course/i, 'c-edu'],
    [/سينما|لعبة|ترفيه|خروجة|cinema|game|netflix|نتفلكس|سبوتيفاي/i, 'c-fun']
  ];

  function parseNatural(text) {
    if (!text || !text.trim()) return null;
    const raw = text.trim();
    const arDigits = raw.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    const m = arDigits.match(/(\d+(?:[.,]\d+)?)/);
    if (!m) return null;
    const amount = Math.round(parseFloat(m[1].replace(',', '.')) * 100);
    if (!amount) return null;
    let type = 'expense';
    if (/دخل|قبض|استلم|مرتب|دخلت|income|salary|بعت|كسبت/i.test(raw)) type = 'income';
    let categoryId = null;
    for (const [re, id] of KW) {
      if (re.test(raw)) { categoryId = id; break; }
    }
    if (type === 'income' && !categoryId) categoryId = 'i-other';
    if (type === 'expense' && !categoryId) categoryId = 'c-other';
    const note = raw.replace(m[0], '').replace(/صرفت|دفعت|دخل|قبضت|استلمت|من|على|في|بـ|ب/g, '').trim().replace(/\s+/g, ' ');
    return { amount, type, categoryId, note: note || raw.replace(m[0], '').trim() };
  }

  /* ---------------- other sheets ---------------- */
  function walletSheet(w) {
    const isNew = !w;
    w = w || { id: null, name: '', kind: 'cash', color: '#0E7C66', opening: 0, exclude: false };
    const colors = ['#0E7C66', '#3E7BD6', '#8A63D2', '#D2508C', '#E2574C', '#E39B2E', '#2E9E6B', '#5B8DEF', '#7C8B85'];
    openSheet(isNew ? 'محفظة جديدة' : 'تعديل المحفظة', `
      <div class="field"><label>اسم المحفظة</label><input class="inp" id="w-name" value="${esc(w.name)}" placeholder="كاش، بنك مصر، ڤودافون كاش…"></div>
      <div class="field"><label>النوع</label>
        <div class="chips" id="w-kind">
          ${[['cash', '💵 كاش'], ['bank', '🏦 بنك'], ['card', '💳 كارت'], ['mobile', '📱 محفظة موبايل']].map(([v, l]) =>
            `<button class="chip ${w.kind === v ? 'on' : ''}" data-kind="${v}">${l}</button>`).join('')}
        </div></div>
      <div class="field"><label>اللون</label>
        <div class="chips" id="w-color">${colors.map((c) => `<button class="chip" data-color="${c}" style="background:${c};width:38px;height:38px;padding:0;border:3px solid ${w.color === c ? 'var(--ink)' : 'transparent'}"></button>`).join('')}</div></div>
      <div class="field"><label>الرصيد الافتتاحي</label><input class="inp num" id="w-opening" inputmode="decimal" value="${w.opening ? w.opening / 100 : ''}"></div>
      <div class="switchrow"><div><div style="font-weight:700">استبعدها من الإجمالي</div><div class="tiny muted">مثلاً كارت ائتمان مش داخل في فلوسك</div></div>
        <div class="switch ${w.exclude ? 'on' : ''}" id="w-exclude"><i></i></div></div>
      <button class="btn" id="save-wallet" style="margin-top:14px">${isNew ? 'ضيف المحفظة' : 'احفظ'}</button>
      ${!isNew ? `<button class="btn danger" id="del-wallet" style="margin-top:8px">امسح المحفظة</button>` : ''}
    `, {
      onMount(el) {
        let kind = w.kind, color = w.color, exclude = w.exclude;
        el.addEventListener('click', (ev) => {
          const k = ev.target.closest('[data-kind]');
          if (k) { kind = k.dataset.kind; $$('#w-kind .chip', el).forEach((b) => b.classList.toggle('on', b.dataset.kind === kind)); }
          const c = ev.target.closest('[data-color]');
          if (c) { color = c.dataset.color; $$('#w-color .chip', el).forEach((b) => b.style.borderColor = b.dataset.color === color ? 'var(--ink)' : 'transparent'); }
          const x = ev.target.closest('#w-exclude');
          if (x) { exclude = !exclude; x.classList.toggle('on', exclude); }
        });
        $('#save-wallet', el).addEventListener('click', () => {
          const name = $('#w-name', el).value.trim();
          if (!name) { toast('اكتب اسم المحفظة'); return; }
          const opening = C.parseAmount($('#w-opening', el).value);
          const s = C.get();
          if (isNew) s.wallets.push({ id: C.uid('w'), name, kind, color, opening, exclude });
          else Object.assign(C.wallet(w.id), { name, kind, color, opening, exclude });
          C.save(); closeSheet(); render(); toast(isNew ? 'اتضافت ✓' : 'اتحفظت ✓');
        });
        const d = $('#del-wallet', el);
        if (d) d.addEventListener('click', () => {
          const s = C.get();
          const used = s.txns.some((t) => t.walletId === w.id || t.toWalletId === w.id);
          if (used && !confirm('المحفظة فيها حركات. هتتشال من القايمة والحركات هتفضل موجودة. تكمل؟')) return;
          s.wallets = s.wallets.filter((x) => x.id !== w.id);
          C.save(); closeSheet(); render(); toast('اتمسحت');
        });
      }
    });
  }

  function categorySheet(c, kind) {
    const isNew = !c;
    c = c || { id: null, name: '', icon: '📦', color: '#7C8B85', kind: kind || 'expense', parentId: null };
    const icons = ['🍽️','☕','🚕','🧾','🛍️','🏠','💊','📚','🎬','📦','💼','🧑‍💻','🎁','➕','✈️','🐾','🎓','👶','🕌','💡','🚗','📱'];
    const colors = ['#E2574C','#A9704B','#3E7BD6','#8A63D2','#D2508C','#0E7C66','#2E9E6B','#C79A2E','#5B8DEF','#7C8B85'];
    const parents = C.get().categories.filter((x) => x.kind === c.kind && !x.parentId && x.id !== c.id);
    openSheet(isNew ? 'تصنيف جديد' : 'تعديل التصنيف', `
      <div class="field"><label>الاسم</label><input class="inp" id="c-name" value="${esc(c.name)}" placeholder="مثلاً: قهوة"></div>
      <div class="field"><label>الشكل</label><div class="chips" id="c-icon">${icons.map((i) => `<button class="chip ${c.icon === i ? 'on' : ''}" data-ico="${i}" style="font-size:18px;padding:7px 10px">${i}</button>`).join('')}</div></div>
      <div class="field"><label>اللون</label><div class="chips" id="c-color">${colors.map((x) => `<button class="chip" data-color="${x}" style="background:${x};width:36px;height:36px;padding:0;border:3px solid ${c.color === x ? 'var(--ink)' : 'transparent'}"></button>`).join('')}</div></div>
      <div class="field"><label>تابع لتصنيف (اختياري)</label>
        <select class="inp" id="c-parent"><option value="">— تصنيف رئيسي —</option>
          ${parents.map((p) => `<option value="${p.id}" ${c.parentId === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
        </select></div>
      <button class="btn" id="save-cat" style="margin-top:8px">${isNew ? 'ضيف' : 'احفظ'}</button>
      ${!isNew ? `<button class="btn danger" id="del-cat" style="margin-top:8px">امسح التصنيف</button>` : ''}
    `, {
      onMount(el) {
        let ic = c.icon, color = c.color;
        el.addEventListener('click', (ev) => {
          const i = ev.target.closest('[data-ico]');
          if (i) { ic = i.dataset.ico; $$('#c-icon .chip', el).forEach((b) => b.classList.toggle('on', b.dataset.ico === ic)); }
          const x = ev.target.closest('[data-color]');
          if (x) { color = x.dataset.color; $$('#c-color .chip', el).forEach((b) => b.style.borderColor = b.dataset.color === color ? 'var(--ink)' : 'transparent'); }
        });
        $('#save-cat', el).addEventListener('click', () => {
          const name = $('#c-name', el).value.trim();
          if (!name) { toast('اكتب اسم التصنيف'); return; }
          const parentId = $('#c-parent', el).value || null;
          const s = C.get();
          if (isNew) s.categories.push({ id: C.uid('c'), name, icon: ic, color, kind: c.kind, parentId });
          else Object.assign(C.cat(c.id), { name, icon: ic, color, parentId });
          C.save(); closeSheet(); render(); toast('تمام ✓');
        });
        const d = $('#del-cat', el);
        if (d) d.addEventListener('click', () => {
          const s = C.get();
          s.categories = s.categories.filter((x) => x.id !== c.id && x.parentId !== c.id);
          s.budgets = s.budgets.filter((b) => b.categoryId !== c.id);
          C.save(); closeSheet(); render(); toast('اتمسح');
        });
      }
    });
  }

  function budgetSheet(b) {
    const isNew = !b;
    b = b || { id: null, categoryId: null, amount: 0 };
    const used = new Set(C.get().budgets.filter((x) => x.active !== false).map((x) => x.categoryId));
    const cats = C.get().categories.filter((c) => c.kind === 'expense' && !c.parentId && (isNew ? !used.has(c.id) : true));
    openSheet(isNew ? 'ميزانية تصنيف' : 'تعديل الميزانية', `
      <div class="field"><label>التصنيف</label>
        <select class="inp" id="b-cat" ${isNew ? '' : 'disabled'}>
          ${cats.map((c) => `<option value="${c.id}" ${b.categoryId === c.id ? 'selected' : ''}>${c.icon} ${esc(c.name)}</option>`).join('')}
        </select></div>
      ${cats.length ? '' : '<p class="small muted" style="margin-bottom:12px">كل التصنيفات عندها ميزانية خلاص. تقدر تعدّلها من الشاشة.</p>'}
      <div class="field"><label>السقف الشهري</label><input class="inp num" id="b-amount" inputmode="decimal" value="${b.amount ? b.amount / 100 : ''}" placeholder="مثلاً 3000"></div>
      <button class="btn" id="save-budget">${isNew ? 'حدد الميزانية' : 'احفظ'}</button>
      ${!isNew ? `<button class="btn danger" id="del-budget" style="margin-top:8px">امسح الميزانية</button>` : ''}
    `, {
      onMount(el) {
        $('#save-budget', el).addEventListener('click', () => {
          const amount = C.parseAmount($('#b-amount', el).value);
          if (!amount) { toast('اكتب المبلغ'); return; }
          const s = C.get();
          if (isNew) {
            const categoryId = $('#b-cat', el).value;
            const ex = s.budgets.find((x) => x.categoryId === categoryId);
            if (ex) ex.amount = amount;
            else s.budgets.push({ id: C.uid('b'), categoryId, amount, active: true });
          } else b.amount = amount;
          C.save(); closeSheet(); render(); toast('تمام ✓');
        });
        const d = $('#del-budget', el);
        if (d) d.addEventListener('click', () => {
          const s = C.get();
          s.budgets = s.budgets.filter((x) => x.id !== b.id);
          C.save(); closeSheet(); render(); toast('اتمسحت');
        });
      }
    });
  }

  function targetSheet() {
    openSheet('الميزانية الشهرية', `
      <p class="small muted" style="margin-bottom:12px">إجمالي اللي ناوي تصرفه في الشهر. ده اللي بيحسب منه «آمن للصرف النهاردة».</p>
      <div class="field"><input class="inp num" id="t-amount" inputmode="decimal" value="${C.monthlyTarget() ? C.monthlyTarget() / 100 : ''}" placeholder="8000"></div>
      <button class="btn" id="save-target">احفظ</button>
    `, {
      onMount(el) {
        $('#save-target', el).addEventListener('click', () => {
          C.get().settings.monthlyTarget = C.parseAmount($('#t-amount', el).value);
          C.save(); closeSheet(); render(); toast('تمام ✓');
        });
      }
    });
  }

  function recurringSheet(r) {
    const isNew = !r;
    r = r || { id: null, name: '', amount: 0, categoryId: 'c-bills', walletId: (C.wallets()[0] || {}).id, type: 'expense', day: 1, active: true };
    const cats = C.get().categories;
    openSheet(isNew ? 'بند متكرر' : 'تعديل البند', `
      <div class="field"><label>الاسم</label><input class="inp" id="r-name" value="${esc(r.name)}" placeholder="نت البيت، سبوتيفاي، المرتب…"></div>
      <div class="field"><label>المبلغ</label><input class="inp num" id="r-amount" inputmode="decimal" value="${r.amount ? r.amount / 100 : ''}"></div>
      <div class="field"><label>النوع</label><div class="seg" id="r-type">
        <button data-rt="expense" aria-selected="${r.type === 'expense'}">مصروف</button>
        <button data-rt="income" aria-selected="${r.type === 'income'}">دخل</button></div></div>
      <div class="field"><label>التصنيف</label><select class="inp" id="r-cat">
        ${cats.map((c) => `<option value="${c.id}" ${r.categoryId === c.id ? 'selected' : ''}>${c.icon} ${esc(c.name)}</option>`).join('')}</select></div>
      <div class="field"><label>المحفظة</label><select class="inp" id="r-wallet">
        ${C.wallets().map((w) => `<option value="${w.id}" ${r.walletId === w.id ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select></div>
      <div class="field"><label>يوم الشهر</label><input class="inp num" id="r-day" inputmode="numeric" value="${r.day || 1}"></div>
      <button class="btn" id="save-rec">${isNew ? 'ضيف البند' : 'احفظ'}</button>
      ${!isNew ? `<button class="btn danger" id="del-rec" style="margin-top:8px">امسح البند</button>` : ''}
    `, {
      onMount(el) {
        let type = r.type;
        el.addEventListener('click', (ev) => {
          const t = ev.target.closest('[data-rt]');
          if (t) { type = t.dataset.rt; $$('#r-type button', el).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.rt === type))); }
        });
        $('#save-rec', el).addEventListener('click', () => {
          const name = $('#r-name', el).value.trim();
          const amount = C.parseAmount($('#r-amount', el).value);
          if (!name || !amount) { toast('اكتب الاسم والمبلغ'); return; }
          const payload = {
            name, amount, type, categoryId: $('#r-cat', el).value, walletId: $('#r-wallet', el).value,
            day: Math.min(Math.max(parseInt($('#r-day', el).value, 10) || 1, 1), 28)
          };
          const s = C.get();
          if (isNew) s.recurring.push(Object.assign({ id: C.uid('r'), active: true }, payload));
          else Object.assign(r, payload);
          C.save(); closeSheet(); render(); toast('تمام ✓');
        });
        const d = $('#del-rec', el);
        if (d) d.addEventListener('click', () => {
          const s = C.get(); s.recurring = s.recurring.filter((x) => x.id !== r.id);
          C.save(); closeSheet(); render(); toast('اتمسح');
        });
      }
    });
  }

  function goalSheet(g) {
    const isNew = !g;
    g = g || { id: null, name: '', target: 0, saved: 0, deadline: '' };
    openSheet(isNew ? 'هدف ادخار' : 'تعديل الهدف', `
      <div class="field"><label>اسم الهدف</label><input class="inp" id="g-name" value="${esc(g.name)}" placeholder="لابتوب، رحلة، عربية…"></div>
      <div class="field"><label>المبلغ المطلوب</label><input class="inp num" id="g-target" inputmode="decimal" value="${g.target ? g.target / 100 : ''}"></div>
      <div class="field"><label>اللي جمعته لحد دلوقتي</label><input class="inp num" id="g-saved" inputmode="decimal" value="${g.saved ? g.saved / 100 : ''}"></div>
      <div class="field"><label>تاريخ مستهدف (اختياري)</label><input class="inp" type="date" id="g-deadline" value="${g.deadline || ''}"></div>
      <button class="btn" id="save-goal">${isNew ? 'ضيف الهدف' : 'احفظ'}</button>
      ${!isNew ? `<button class="btn danger" id="del-goal" style="margin-top:8px">امسح الهدف</button>` : ''}
    `, {
      onMount(el) {
        $('#save-goal', el).addEventListener('click', () => {
          const name = $('#g-name', el).value.trim();
          const target = C.parseAmount($('#g-target', el).value);
          if (!name || !target) { toast('اكتب الاسم والمبلغ'); return; }
          const payload = { name, target, saved: C.parseAmount($('#g-saved', el).value), deadline: $('#g-deadline', el).value || '' };
          const s = C.get();
          if (isNew) s.goals.push(Object.assign({ id: C.uid('g') }, payload));
          else Object.assign(g, payload);
          C.save(); closeSheet(); render(); toast('تمام ✓');
        });
        const d = $('#del-goal', el);
        if (d) d.addEventListener('click', () => {
          const s = C.get(); s.goals = s.goals.filter((x) => x.id !== g.id);
          C.save(); closeSheet(); render(); toast('اتمسح');
        });
      }
    });
  }

  function goalAddSheet(g) {
    openSheet('ضيف مبلغ للهدف', `
      <p class="small muted" style="margin-bottom:12px">${esc(g.name)} — جمعت ${C.money(g.saved)} من ${C.money(g.target)}</p>
      <div class="field"><input class="inp num" id="ga-amount" inputmode="decimal" placeholder="المبلغ"></div>
      <button class="btn" id="save-ga">ضيف</button>
    `, {
      onMount(el) {
        $('#save-ga', el).addEventListener('click', () => {
          const v = C.parseAmount($('#ga-amount', el).value);
          if (!v) return;
          g.saved += v; C.save(); closeSheet(); render(); toast('اتضاف ✓');
        });
      }
    });
  }

  function debtSheet(d) {
    const isNew = !d;
    d = d || { id: null, person: '', direction: 'owing', amount: 0, paid: 0, note: '', date: C.today() };
    openSheet(isNew ? 'دين جديد' : 'تعديل الدين', `
      <div class="field"><label>مع مين؟</label><input class="inp" id="d-person" value="${esc(d.person)}" placeholder="اسم الشخص"></div>
      <div class="field"><label>النوع</label><div class="seg" id="d-dir">
        <button data-dir="owing" aria-selected="${d.direction === 'owing'}">عليك</button>
        <button data-dir="owed" aria-selected="${d.direction === 'owed'}">ليك</button></div></div>
      <div class="field"><label>المبلغ</label><input class="inp num" id="d-amount" inputmode="decimal" value="${d.amount ? d.amount / 100 : ''}"></div>
      <div class="field"><label>ملاحظة</label><input class="inp" id="d-note" value="${esc(d.note || '')}"></div>
      <button class="btn" id="save-debt">${isNew ? 'سجّل' : 'احفظ'}</button>
      ${!isNew ? `<button class="btn danger" id="del-debt" style="margin-top:8px">امسح</button>` : ''}
    `, {
      onMount(el) {
        let dir = d.direction;
        el.addEventListener('click', (ev) => {
          const x = ev.target.closest('[data-dir]');
          if (x) { dir = x.dataset.dir; $$('#d-dir button', el).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.dir === dir))); }
        });
        $('#save-debt', el).addEventListener('click', () => {
          const person = $('#d-person', el).value.trim();
          const amount = C.parseAmount($('#d-amount', el).value);
          if (!person || !amount) { toast('اكتب الاسم والمبلغ'); return; }
          const payload = { person, direction: dir, amount, note: $('#d-note', el).value.trim() };
          const s = C.get();
          if (isNew) s.debts.push(Object.assign({ id: C.uid('d'), paid: 0, date: C.today() }, payload));
          else Object.assign(d, payload);
          C.save(); closeSheet(); render(); toast('تمام ✓');
        });
        const del = $('#del-debt', el);
        if (del) del.addEventListener('click', () => {
          const s = C.get(); s.debts = s.debts.filter((x) => x.id !== d.id);
          C.save(); closeSheet(); render(); toast('اتمسح');
        });
      }
    });
  }

  function payDebtSheet(d) {
    const rest = Math.max(d.amount - (d.paid || 0), 0);
    openSheet('سداد جزء', `
      <p class="small muted" style="margin-bottom:12px">${esc(d.person)} — فاضل ${C.money(rest)}</p>
      <div class="field"><input class="inp num" id="pd-amount" inputmode="decimal" placeholder="المبلغ"></div>
      <button class="btn" id="save-pd">سجّل السداد</button>
    `, {
      onMount(el) {
        $('#save-pd', el).addEventListener('click', () => {
          const v = C.parseAmount($('#pd-amount', el).value);
          if (!v) return;
          d.paid = Math.min((d.paid || 0) + v, d.amount);
          C.save(); closeSheet(); render(); toast('اتسجل ✓');
        });
      }
    });
  }

  function transferSheet() {
    const ws = C.wallets();
    if (ws.length < 2) { toast('محتاج محفظتين على الأقل'); return; }
    openSheet('تحويل بين محافظ', `
      <div class="field"><label>من</label><select class="inp" id="tr-from">
        ${ws.map((w) => `<option value="${w.id}">${esc(w.name)} — ${C.money(C.walletBalance(w.id))}</option>`).join('')}</select></div>
      <div class="field"><label>إلى</label><select class="inp" id="tr-to">
        ${ws.slice(1).map((w) => `<option value="${w.id}">${esc(w.name)}</option>`).join('')}
        ${ws.length ? `<option value="${ws[0].id}">${esc(ws[0].name)}</option>` : ''}</select></div>
      <div class="field"><label>المبلغ</label><input class="inp num" id="tr-amount" inputmode="decimal"></div>
      <div class="field"><label>التاريخ</label><input class="inp" type="date" id="tr-date" value="${C.today()}"></div>
      <button class="btn" id="save-tr">حوّل</button>
    `, {
      onMount(el) {
        $('#save-tr', el).addEventListener('click', () => {
          const from = $('#tr-from', el).value, to = $('#tr-to', el).value;
          const amount = C.parseAmount($('#tr-amount', el).value);
          if (from === to) { toast('اختار محفظتين مختلفتين'); return; }
          if (!amount) { toast('اكتب المبلغ'); return; }
          C.addTxn({ type: 'transfer', amount, walletId: from, toWalletId: to, categoryId: null, date: $('#tr-date', el).value || C.today(), note: '', tags: [] });
          closeSheet(); render(); toast('اتحوّلت ✓');
        });
      }
    });
  }

  function catFilterSheet() {
    const cats = C.get().categories.filter((c) => c.kind === 'expense');
    openSheet('فلتر بالتصنيف', `
      <div class="chips">
        <button class="chip ${!st.catId ? 'on' : ''}" data-fc="">كل التصنيفات</button>
        ${cats.map((c) => `<button class="chip ${st.catId === c.id ? 'on' : ''}" data-fc="${c.id}">${c.icon} ${esc(c.name)}</button>`).join('')}
      </div>
    `, {
      onMount(el) {
        el.addEventListener('click', (ev) => {
          const b = ev.target.closest('[data-fc]');
          if (!b) return;
          st.catId = b.dataset.fc || null;
          closeSheet(); render();
        });
      }
    });
  }

  function walletDetailSheet(w) {
    const bal = C.walletBalance(w.id);
    const rows = C.get().txns.filter((t) => t.walletId === w.id || t.toWalletId === w.id)
      .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
    openSheet(w.name, `
      <div class="card" style="box-shadow:none;background:var(--surface-2);margin-bottom:12px">
        <div class="tiny muted">الرصيد الحالي</div>
        <div class="num" style="font-size:26px;font-weight:800">${V.mask(C.money(bal, { bare: true }))}</div>
      </div>
      <div class="row" style="gap:8px;margin-bottom:14px">
        <button class="btn sm sec" style="flex:1" data-w-edit>تعديل المحفظة</button>
        <button class="btn sm" style="flex:1" data-w-add>حركة عليها</button>
      </div>
      <div class="tiny muted" style="margin-bottom:8px">آخر الحركات</div>
      ${rows.length ? rows.map((t) => V.txRow(t)).join('') : '<p class="small muted">مفيش حركات على المحفظة دي.</p>'}
    `, {
      onMount(el) {
        el.querySelector('[data-w-edit]').onclick = () => { closeSheet(); walletSheet(w); };
        el.querySelector('[data-w-add]').onclick = () => { closeSheet(); addState.walletId = w.id; addSheet(null); };
      }
    });
  }

  /* ---------------- backup ---------------- */
  function download(filename, text, mime) {
    const blob = new Blob([text], { type: mime || 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 800);
  }
  function exportJSON() {
    const data = C.get();
    download('floosy-backup-' + C.today() + '.json', JSON.stringify(data, null, 2));
    toast('اتنزلت النسخة ✓');
  }
  function exportCSV() {
    const s = C.get();
    const head = ['date', 'type', 'category', 'wallet', 'to_wallet', 'amount', 'currency', 'note', 'tags'];
    const rows = s.txns.slice().sort((a, b) => a.date.localeCompare(b.date)).map((t) => [
      t.date, t.type, C.catName(t.categoryId), (C.wallet(t.walletId) || {}).name || '',
      t.toWalletId ? (C.wallet(t.toWalletId) || {}).name : '', (t.amount / 100).toFixed(2), s.settings.currency,
      (t.note || '').replace(/"/g, '""'), (t.tags || []).join('|')
    ]);
    const csv = '\uFEFF' + [head, ...rows].map((r) => r.map((c) => `"${String(c == null ? '' : c)}"`).join(',')).join('\n');
    download('floosy-' + C.today() + '.csv', csv, 'text/csv;charset=utf-8');
    toast('اتنزلت ✓');
  }
  function importJSON(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || !Array.isArray(data.txns)) throw new Error('bad');
        if (!confirm('النسخة فيها ' + data.txns.length + ' حركة. هتحل محل كل البيانات الحالية. تكمل؟')) return;
        C.set(Object.assign(C.blank(), data));
        C.save(); closeAllSheets(); go('home'); toast('اترجعت ✓');
      } catch (e) {
        toast('الملف مش سليم');
      }
    };
    reader.readAsText(file);
  }

  /* ---------------- install ---------------- */
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; });
  function installApp() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(() => { deferredPrompt = null; });
      return;
    }
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    openSheet('ثبّت فلوسي على الشاشة', `
      <p class="small" style="margin-bottom:10px">${isIOS
        ? 'على الآيفون: افتح الصفحة في Safari، دوس على زرار المشاركة <b>⬆️</b> تحت، وبعدين «إضافة إلى الشاشة الرئيسية».'
        : 'افتح قايمة المتصفح (⋮) واختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'}</p>
      <p class="tiny muted">بعد التثبيت هيفتح زي أي تطبيق، ويشتغل من غير نت.</p>
      <button class="btn sec" data-sheet-close style="margin-top:12px">تمام</button>
    `, { onMount(el) { el.querySelector('[data-sheet-close]').addEventListener('click', closeSheet); } });
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action;
    const id = el.dataset.id;
    switch (a) {
      case 'go': go(el.dataset.route); break;
      case 'back': go('more'); break;
      case 'month': {
        st.month = C.addMonths(st.month || C.thisMonth(), parseInt(el.dataset.dir, 10));
        render();
        break;
      }
      case 'add': addSheet(null); break;
      case 'home-nl-go': {
        const inp = $('#home-nl');
        const txt = inp ? inp.value.trim() : '';
        if (!txt) { addSheet(null); break; }
        if (quickSave(txt) && inp) inp.value = '';
        break;
      }
      case 'tx': {
        const t = C.get().txns.find((x) => x.id === id);
        if (t) addSheet(t);
        break;
      }
      case 'toggle-hide': {
        const s = C.get().settings;
        s.hideBalances = !s.hideBalances; C.save(); render();
        break;
      }
      case 'filter-type': st.type = el.dataset.v; render(); break;
      case 'filter-cat': catFilterSheet(); break;
      case 'clear-search': st.q = ''; render(); break;
      case 'cat-month': st.catId = id; st.type = 'expense'; go('activity'); break;
      case 'open-wallet': { const w = C.wallet(id); if (w) walletDetailSheet(w); break; }
      case 'add-wallet': walletSheet(null); break;
      case 'transfer': transferSheet(); break;
      case 'add-cat': categorySheet(null, el.dataset.kind || 'expense'); break;
      case 'edit-cat': { const c = C.cat(id); if (c) categorySheet(c); break; }
      case 'cat-kind': st.catKind = el.dataset.v; render(); break;
      case 'add-budget': budgetSheet(null); break;
      case 'edit-budget': { const b = C.get().budgets.find((x) => x.id === id); if (b) budgetSheet(b); break; }
      case 'set-target': targetSheet(); break;
      case 'add-recurring': recurringSheet(null); break;
      case 'post-recurring': {
        const r = C.get().recurring.find((x) => x.id === id);
        if (r) {
          C.addTxn({ type: r.type, amount: r.amount, categoryId: r.categoryId, walletId: r.walletId, date: C.today(), note: r.name, tags: [] });
          render(); toast('اتسجلت ✓');
        }
        break;
      }
      case 'add-goal': goalSheet(null); break;
      case 'add-to-goal': { const g = C.get().goals.find((x) => x.id === id); if (g) goalAddSheet(g); break; }
      case 'add-debt': debtSheet(null); break;
      case 'pay-debt': { const d = C.get().debts.find((x) => x.id === id); if (d) payDebtSheet(d); break; }
      case 'theme': { C.get().settings.theme = el.dataset.v; applyTheme(); C.save(); render(); break; }
      case 'export-json': exportJSON(); break;
      case 'export-csv': exportCSV(); break;
      case 'import-json': { const f = $('#import-file'); if (f) f.click(); break; }
      case 'demo': {
        if (C.get().txns.length && !confirm('هيتم استبدال البيانات الحالية ببيانات تجريبية. تكمل؟')) return;
        C.seedDemo(); go('home'); toast('جاهز — دي بيانات تجريبية');
        break;
      }
      case 'reset-all': {
        if (!confirm('هيتم مسح كل البيانات نهائيًا من التليفون. متأكد؟')) return;
        C.set(C.blank()); C.save(); go('home'); render();
        break;
      }
      case 'install': installApp(); break;
      case 'finish-onboarding': {
        const s = C.get();
        s.settings.currency = $('#ob-currency').value;
        s.settings.monthlyTarget = C.parseAmount($('#ob-target').value);
        const wname = $('#ob-wallet').value.trim() || 'كاش';
        s.wallets = [{ id: C.uid('w'), name: wname, kind: 'cash', color: '#0E7C66', opening: C.parseAmount($('#ob-opening').value), exclude: false }];
        s.settings.onboarded = true;
        C.save(); go('home'); toast('أهلاً بيك في فلوسي 👋');
        break;
      }
      default: break;
    }
  });

  document.addEventListener('change', (ev) => {
    if (ev.target.id === 'set-currency') {
      C.get().settings.currency = ev.target.value; C.save(); render(); toast('اتغيرت العملة');
    }
    if (ev.target.id === 'import-file' && ev.target.files && ev.target.files[0]) importJSON(ev.target.files[0]);
  });

  $('#fab').addEventListener('click', () => addSheet(null));

  window.addEventListener('scroll', () => {
    const b = $('#topbar');
    if (b) b.classList.toggle('scrolled', window.scrollY > 6);
  }, { passive: true });

  /* ---------------- theme ---------------- */
  function applyTheme() {
    const t = C.get().settings.theme;
    if (t === 'system') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0A1310' : '#0E7C66');
  }

  /* ---------------- boot ---------------- */
  function boot() {
    C.load();
    applyTheme();
    render();
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }
  boot();
})();
