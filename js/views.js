/* فلوسي — views */
(function () {
  'use strict';
  const C = window.Core;
  const $ = (s, el) => (el || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const ICONS = {
    home: '<path d="M3.5 10.7 12 3.8l8.5 6.9V20a1 1 0 0 1-1 1h-5v-6.5h-5V21h-5a1 1 0 0 1-1-1z"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1.2"/><circle cx="4" cy="12" r="1.2"/><circle cx="4" cy="18" r="1.2"/>',
    pie: '<path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5H12z"/><path d="M14.5 2.6A8.5 8.5 0 0 1 21.4 9.5h-6.9z"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="3.2"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1.2"/>',
    more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    chevron: '<path d="M15 5l-7 7 7 7"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M4.5 12.5l5 5L19.5 7"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>',
    edit: '<path d="M4 20h4l11-11-4-4L4 16z"/>',
    settings: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M4.5 7.5l2.2 1.3M17.3 15.2l2.2 1.3M4.5 16.5l2.2-1.3M17.3 8.8l2.2-1.3"/>',
    download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M4.5 19.5h15"/>',
    upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M4.5 19.5h15"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    tag: '<path d="M11.5 3.5H20V12l-8.7 8.7a2 2 0 0 1-2.8 0l-6.2-6.2a2 2 0 0 1 0-2.8z"/><circle cx="16" cy="8" r="1.3"/>',
    arrowUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    repeat: '<path d="M4 9a5 5 0 0 1 5-5h9l-3-3M20 15a5 5 0 0 1-5 5H6l3 3"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    handshake: '<path d="M3 12l4-4 4 3 3-3 3 3 4-2M3 12l4 5 4-3M21 12l-4 5-4-3"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 8v.6"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    keypad: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01M9 16h.01M15 16h.01"/>'
  };
  function icon(name, size, cls) {
    return `<svg viewBox="0 0 24 24" width="${size || 22}" height="${size || 22}" fill="none" stroke="currentColor"
      stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="${cls || ''}" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  }

  function topbar(opts) {
    opts = opts || {};
    const s = C.get().settings;
    if (opts.back) {
      return `<div class="row" style="width:100%">
        <button class="icon-btn ghost" data-action="back" aria-label="رجوع">${icon('chevron', 22)}</button>
        <div style="font-weight:800;font-size:17px">${esc(opts.title || '')}</div>
      </div>`;
    }
    return `<div class="brand">
        <span class="logo">${icon('wallet', 18)}</span>
        <span>فلوسي<small>اعرف فلوسك راحت فين</small></span>
      </div>
      <div class="top-actions">
        <button class="icon-btn ghost" data-action="toggle-hide" aria-label="إخفاء الأرقام">${s.hideBalances ? '🙈' : '👁️'}</button>
        <button class="icon-btn ghost" data-action="go" data-route="settings" aria-label="الإعدادات">${icon('settings', 21)}</button>
      </div>`;
  }

  function mask(txt) {
    return C.get().settings.hideBalances ? '••••' : txt;
  }

  function txRow(t, opts) {
    opts = opts || {};
    const c = C.catOf(t);
    const w = C.wallet(t.walletId);
    const sign = t.type === 'expense' ? '−' : t.type === 'income' ? '+' : '';
    const cls = t.type === 'expense' ? 'exp' : t.type === 'income' ? 'inc' : 'trf';
    const sub = [t.note, w ? w.name : '', t.type === 'transfer' && t.toWalletId ? '→ ' + (C.wallet(t.toWalletId) || {}).name : '']
      .filter(Boolean).join(' • ');
    return `<div class="txrow" data-action="tx" data-id="${t.id}" role="button" tabindex="0">
      <div class="av" style="background:${c.color}1f;color:${c.color}">${c.icon}</div>
      <div class="txmain">
        <div class="t">${esc(c.name)}</div>
        <div class="s">${esc(sub || C.dayLabel(t.date))}</div>
      </div>
      <div style="text-align:end">
        <div class="amt ${cls} num">${sign}${mask(C.money(t.amount, { bare: true }))}</div>
        <div class="tiny muted">${opts.showDate ? esc(C.relDate(t.date)) : ''}</div>
      </div>
    </div>`;
  }

  function emptyState(ico, title, sub, action) {
    return `<div class="empty"><div class="ico">${ico}</div><h3>${esc(title)}</h3>
      <div class="small">${esc(sub || '')}</div>
      ${action ? `<div style="margin-top:14px"><button class="btn sm" data-action="${action.act}" ${action.id ? `data-id="${action.id}"` : ''}>${esc(action.label)}</button></div>` : ''}</div>`;
  }

  /* ---------------- onboarding ---------------- */
  function onboarding() {
    return `<div style="padding:8px 20px 20px">
      <div style="text-align:center;margin:18px 0 6px">
        <div style="width:74px;height:74px;border-radius:24px;margin:0 auto 14px;background:linear-gradient(145deg,var(--brand),var(--brand-ink));display:grid;place-items:center;color:#fff;box-shadow:0 12px 26px rgba(14,124,102,.3)">
          ${icon('wallet', 34)}
        </div>
        <h1 style="font-size:24px;font-weight:800">أهلاً بيك في فلوسي</h1>
        <p class="muted small" style="margin-top:6px">سجّل مصاريفك ودخلك في ثواني، واعرف فلوسك راحت فين آخر الشهر. كل حاجة على تليفونك، وشغال من غير نت.</p>
      </div>
      <div class="card" style="margin-top:16px">
        <div class="field"><label>العملة</label>
          <select class="inp" id="ob-currency">
            ${Object.keys(C.CUR).map((k) => `<option value="${k}" ${k === 'EGP' ? 'selected' : ''}>${k} — ${C.CUR[k]}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>أول محفظة معاك (اسمها إيه؟)</label>
          <input class="inp" id="ob-wallet" value="كاش" placeholder="كاش / بنك / ڤودافون كاش">
        </div>
        <div class="field"><label>فيه كام فيها دلوقتي؟ (اختياري)</label>
          <input class="inp num" id="ob-opening" inputmode="decimal" placeholder="0">
        </div>
        <div class="field"><label>عايز تصرف في الشهر كام؟ (اختياري)</label>
          <input class="inp num" id="ob-target" inputmode="decimal" placeholder="مثلاً 8000">
        </div>
      </div>
      <div style="margin-top:16px"><button class="btn" data-action="finish-onboarding">يلا نبدأ</button></div>
      <div style="margin-top:10px"><button class="btn sec" data-action="demo">شوف التطبيق ببيانات تجريبية الأول</button></div>
      <p class="tiny muted center" style="margin-top:14px">بياناتك محفوظة على تليفونك بس. مفيش حسابات ولا سيرفرات.</p>
    </div>`;
  }

  /* ---------------- home ---------------- */
  function home(st) {
    const key = st.month || C.thisMonth();
    const tot = C.monthTotals(key);
    const isCur = key === C.thisMonth();
    const prev = isCur ? C.prevPeriodTotals(key) : C.monthTotals(C.addMonths(key, -1));
    const cmpLabel = isCur ? 'نفس الفترة من الشهر اللي فات' : 'الشهر اللي فات';
    const target = C.monthlyTarget();
    const sts = C.safeToSpend();
    const isThisMonth = isCur;
    const pct = target ? Math.min(Math.round((tot.expense / target) * 100), 100) : 0;
    const diff = prev.expense ? Math.round(((tot.expense - prev.expense) / prev.expense) * 100) : null;

    const ws = C.wallets();
    const walletCards = ws.length ? `<div class="wallets-scroll">
      ${ws.map((w) => {
        const bal = C.walletBalance(w.id);
        return `<div class="wcard" style="background:linear-gradient(150deg,${w.color},${w.color}cc)" data-action="open-wallet" data-id="${w.id}">
          <div class="n"><span class="dot"></span>${esc(w.name)}${w.exclude ? ' <span style="opacity:.7">(مش في الإجمالي)</span>' : ''}</div>
          <div class="b num">${mask(C.money(bal, { bare: true }))}</div>
        </div>`;
      }).join('')}
    </div>` : '';

    const budgets = C.get().budgets.filter((b) => b.active !== false).slice(0, 3);
    const budgetList = budgets.length ? budgets.map((b) => {
      const c = C.cat(b.categoryId) || { name: 'بدون', icon: '📦', color: '#7C8B85' };
      const spent = C.monthTxns(key).filter((t) => t.type === 'expense' && (t.categoryId === b.categoryId || (C.cat(t.categoryId) || {}).parentId === b.categoryId))
        .reduce((s, t) => s + t.amount, 0);
      const p = b.amount ? Math.round((spent / b.amount) * 100) : 0;
      const col = p > 100 ? 'var(--danger)' : p > 80 ? 'var(--accent)' : c.color;
      return `<div class="budgetitem">
        <div class="row between">
          <div class="row" style="gap:9px"><span style="font-size:17px">${c.icon}</span>
            <div><div style="font-weight:700;font-size:14px">${esc(c.name)}</div>
            <div class="tiny muted">${mask(C.money(spent, { bare: true }))} من ${mask(C.money(b.amount, { bare: true }))}</div></div></div>
          <div class="pill ${p > 100 ? 'danger' : p > 80 ? 'accent' : ''}" style="${p <= 80 ? 'background:' + c.color + '1a;color:' + c.color : ''}">${p}%</div>
        </div>
        <div class="progress"><i style="width:${Math.min(p, 100)}%;background:${col}"></i></div>
      </div>`;
    }).join('') : '';

    const recent = C.get().txns.slice().sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt)).slice(0, 5);

    return `
    <div class="monthnav">
      <button data-action="month" data-dir="-1" aria-label="الشهر اللي فات" style="transform:scaleX(-1)">${icon('chevron', 18)}</button>
      <div class="m">${esc(C.monthLabel(key))}${isThisMonth ? ' <span class="pill brand" style="font-size:10px;padding:3px 8px">الشهر الحالي</span>' : ''}</div>
      <button data-action="month" data-dir="1" aria-label="الشهر اللي جاي">${icon('chevron', 18)}</button>
    </div>

    <div class="hero">
      <div class="label">صرفت الشهر ده</div>
      <div class="big num">${mask(C.money(tot.expense, { bare: true }))}<span class="cur">${C.CUR[C.get().settings.currency] || ''}</span></div>
      <div class="sub">
        ${diff !== null ? `<span class="tag">${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}% ${cmpLabel}</span>` : ''}
        ${target ? `<span class="tag">من ${mask(C.money(target, { bare: true }))} ميزانية</span>` : ''}
      </div>
      ${target ? `<div class="bar"><i style="width:${pct}%"></i></div>
      <div class="foot"><span>${pct}% من الميزانية</span><span>${mask(C.money(Math.max(target - tot.expense, 0), { bare: true }))} فاضل</span></div>` : ''}
    </div>

    <div class="quickadd">
      <span class="qa-ico">⚡</span>
      <input id="home-nl" placeholder="اكتب بسرعة: «قهوة 45» أو «صرفت 250 أكل»" autocomplete="off" enterkeyhint="done">
      <button class="qa-btn" data-action="home-nl-go">سجّل</button>
    </div>

    <div class="statgrid">
      <div class="stat">
        <div class="k">${icon('arrowDown', 14)} الدخل</div>
        <div class="v num">${mask(C.money(tot.income, { bare: true }))}</div>
        <div class="d muted">${tot.income ? (tot.net >= 0 ? 'وفرت ' + mask(C.money(tot.net, { bare: true })) : 'صرفت أكتر من دخلت') : 'لسه مسجلش دخل'}</div>
      </div>
      <div class="stat">
        <div class="k">${icon('wallet', 14)} إجمالي اللي معاك</div>
        <div class="v num">${mask(C.money(C.totalBalance(), { bare: true }))}</div>
        <div class="d muted">${C.count(ws.length, 'wallet')}</div>
      </div>
      ${sts.daily !== null && isThisMonth ? `<div class="stat" style="grid-column:1/-1;background:var(--brand-soft);box-shadow:none">
        <div class="k" style="color:var(--brand-ink)">${icon('target', 14)} آمن للصرف النهاردة</div>
        <div class="v num" style="color:var(--brand-ink)">${mask(C.money(sts.daily, { bare: true }))}</div>
        <div class="d" style="color:var(--brand-ink);opacity:.75">${sts.capped
          ? `على قد اللي معاك فعلًا (${mask(C.money(sts.cash, { bare: true }))}) على ${C.daysWord(sts.left)}`
          : `من ${mask(C.money(sts.remaining, { bare: true }))} فاضل على ${C.daysWord(sts.left)} (النهاردة داخلاهم)`}</div>
      </div>` : ''}
    </div>

    ${ws.length ? `<div class="section-head"><h2>محافظك</h2><button class="link" data-action="go" data-route="wallets">الكل</button></div>${walletCards}` : ''}

    ${budgets.length ? `<div class="section-head"><h2>الميزانية</h2><button class="link" data-action="go" data-route="budget">التفاصيل</button></div><div class="list">${budgetList}</div>` : ''}

    <div class="section-head"><h2>آخر الحركات</h2><button class="link" data-action="go" data-route="activity">الكل</button></div>
    <div class="list">
      ${recent.length ? recent.map((t) => txRow(t, { showDate: true })).join('') :
        emptyState('🧾', 'لسه مفيش حركات', 'ابدأ بإضافة أول مصروف من الزرار تحت', { act: 'add', label: 'أضف حركة' })}
    </div>`;
  }

  /* ---------------- activity ---------------- */
  function activity(st) {
    const key = st.month || C.thisMonth();
    const q = (st.q || '').trim().toLowerCase();
    const type = st.type || 'all';
    let rows = C.get().txns.filter((t) => C.monthKey(t.date) === key);
    if (type !== 'all') rows = rows.filter((t) => t.type === type);
    if (st.catId) rows = rows.filter((t) => t.categoryId === st.catId);
    if (q) rows = rows.filter((t) => {
      const c = C.catOf(t);
      return (t.note || '').toLowerCase().includes(q) || c.name.toLowerCase().includes(q) ||
        (t.tags || []).join(' ').toLowerCase().includes(q) || String(t.amount / 100).includes(q);
    });
    rows.sort((a, b) => (b.date + (b.createdAt || '')).localeCompare(a.date + (a.createdAt || '')));
    const tot = rows.reduce((s, t) => s + (t.type === 'expense' ? t.amount : 0), 0);
    const inc = rows.reduce((s, t) => s + (t.type === 'income' ? t.amount : 0), 0);

    const groups = new Map();
    rows.forEach((t) => { if (!groups.has(t.date)) groups.set(t.date, []); groups.get(t.date).push(t); });

    return `
    <div class="monthnav">
      <button data-action="month" data-dir="-1" aria-label="السابق" style="transform:scaleX(-1)">${icon('chevron', 18)}</button>
      <div class="m">${esc(C.monthLabel(key))}</div>
      <button data-action="month" data-dir="1" aria-label="التالي">${icon('chevron', 18)}</button>
    </div>
    <div class="searchbar">
      ${icon('search', 18, 'muted')}
      <input id="search-input" placeholder="دوّر على حركة، تصنيف، مبلغ…" value="${esc(st.q || '')}" autocomplete="off">
      ${st.q ? `<button class="icon-btn ghost" style="width:26px;height:26px" data-action="clear-search">${icon('close', 16)}</button>` : ''}
    </div>
    <div class="filters">
      ${[['all', 'الكل'], ['expense', 'مصروف'], ['income', 'دخل'], ['transfer', 'تحويل']].map(([v, l]) =>
        `<button class="chip ${type === v ? 'on' : ''}" data-action="filter-type" data-v="${v}">${l}</button>`).join('')}
      <button class="chip ${st.catId ? 'on' : ''}" data-action="filter-cat">${st.catId ? esc(C.catName(st.catId)) : 'كل التصنيفات'}</button>
    </div>
    <div class="row between" style="padding:14px 16px 4px">
      <div class="small muted">${C.count(rows.length, 'txn')}</div>
      <div class="small"><span class="muted">مصروف</span> <b class="num">${mask(C.money(tot, { bare: true }))}</b>${inc ? ` • <span class="muted">دخل</span> <b class="num" style="color:var(--good)">${mask(C.money(inc, { bare: true }))}</b>` : ''}</div>
    </div>
    <div class="list">
      ${rows.length ? [...groups.entries()].map(([date, list]) => {
        const dayTotal = list.reduce((s, t) => s + (t.type === 'expense' ? t.amount : 0), 0);
        return `<div class="dayhead"><span>${esc(C.dayLabel(date))}</span><span class="num">${dayTotal ? '−' + mask(C.money(dayTotal, { bare: true })) : ''}</span></div>
          ${list.map((t) => txRow(t)).join('')}`;
      }).join('') : emptyState('🔍', 'مفيش حركات هنا', 'جرّب شهر تاني أو غيّر الفلتر', { act: 'add', label: 'أضف حركة' })}
    </div>`;
  }

  /* ---------------- reports ---------------- */
  function reports(st) {
    const key = st.month || C.thisMonth();
    const tot = C.monthTotals(key);
    const prevKey = C.addMonths(key, -1);
    const prevTot = C.monthTotals(prevKey);
    const cats = C.byCategory(key, 'expense');
    const totalExp = cats.reduce((s, c) => s + c.value, 0);

    const series = [];
    for (let i = 5; i >= 0; i--) {
      const k = C.addMonths(key, -i);
      const t = C.monthTotals(k);
      series.push({ label: C.monthLabel(k), short: C.monthLabel(k, true), a: t.expense, b: t.income });
    }

    // movers
    const prevMap = new Map(C.byCategory(prevKey, 'expense').map((c) => [c.id, c.value]));
    const movers = cats.map((c) => ({ ...c, before: prevMap.get(c.id) || 0, delta: c.value - (prevMap.get(c.id) || 0) }))
      .filter((c) => Math.abs(c.delta) > 0).sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).slice(0, 4);

    // weekday pattern
    const wd = [0, 0, 0, 0, 0, 0, 0];
    C.monthTxns(key).filter((t) => t.type === 'expense').forEach((t) => { wd[C.parseYmd(t.date).getDay()] += t.amount; });
    const wdRows = wd.map((v, i) => ({ label: C.DAYS_SHORT[i], value: v }));

    // heatmap
    const perDay = new Map();
    C.monthTxns(key).filter((t) => t.type === 'expense').forEach((t) => {
      const d = C.parseYmd(t.date).getDate();
      perDay.set(d, (perDay.get(d) || 0) + t.amount);
    });
    const heatVals = [...perDay.entries()].map(([day, value]) => ({ day, value }));

    // top merchants from notes
    const mNotes = new Map();
    C.monthTxns(key).filter((t) => t.type === 'expense' && t.note).forEach((t) => {
      const n = t.note.trim();
      mNotes.set(n, (mNotes.get(n) || 0) + t.amount);
    });
    const topNotes = [...mNotes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);

    const savings = tot.income ? Math.round(((tot.income - tot.expense) / tot.income) * 100) : null;

    return `
    <div class="monthnav">
      <button data-action="month" data-dir="-1" aria-label="السابق" style="transform:scaleX(-1)">${icon('chevron', 18)}</button>
      <div class="m">${esc(C.monthLabel(key))}</div>
      <button data-action="month" data-dir="1" aria-label="التالي">${icon('chevron', 18)}</button>
    </div>

    <div class="wrap">
      <div class="card">
        <div class="row between" style="margin-bottom:6px">
          <h2 style="font-size:16px;font-weight:800">فلوسي راحت فين؟</h2>
          <span class="pill">${C.count(cats.length, 'category')}</span>
        </div>
        ${totalExp ? `
        <div class="donutwrap">
          ${Charts.donut(cats.map((c) => ({ value: c.value, color: c.color })), { size: 200, stroke: 24 })}
          <div class="donut-center">
            <div class="a num">${mask(C.money(totalExp, { bare: true }))}</div>
            <div class="b">إجمالي المصروف</div>
          </div>
        </div>
        <div class="legend">
          ${cats.map((c) => `<div class="leg" data-action="cat-month" data-id="${c.id}">
            <span class="sw" style="background:${c.color}"></span>
            <span class="nm">${c.icon} ${esc(c.name)}</span>
            <span class="pc">${Math.round((c.value / totalExp) * 100)}%</span>
            <span class="vl num">${mask(C.moneyShort(c.value))}</span>
          </div>`).join('')}
        </div>` : emptyState('📊', 'مفيش مصاريف الشهر ده', 'سجّل أي مصروف وهتلاقي هنا كل حاجة')}
      </div>

      <div class="card" style="margin-top:12px">
        <div class="row between"><h2 style="font-size:15px;font-weight:800">الدخل والمصروف — 6 شهور</h2></div>
        ${Charts.groupedBars(series, { height: 120 })}
        <div class="row" style="gap:16px;margin-top:10px;justify-content:center">
          <span class="tiny"><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:var(--brand);margin-inline-end:5px"></i>مصروف</span>
          <span class="tiny"><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:var(--accent);margin-inline-end:5px"></i>دخل</span>
        </div>
      </div>

      <div class="statgrid" style="margin:12px 0 0">
        <div class="stat">
          <div class="k">معدل التوفير</div>
          <div class="v num">${savings === null ? '—' : savings + '%'}</div>
          <div class="d muted">${savings === null ? 'سجّل دخلك' : savings >= 0 ? 'من دخلك اتحوّل لتوفير' : 'صرفت أكتر من دخلك'}</div>
        </div>
        <div class="stat">
          <div class="k">متوسط اليوم</div>
          <div class="v num">${mask(C.money(Math.round(totalExp / C.elapsedDays(key)), { bare: true }))}</div>
          <div class="d muted">على مدى ${C.daysWord(C.elapsedDays(key))}</div>
        </div>
      </div>

      ${movers.length ? `<div class="section-head"><h2>إيه اللي اتغيّر عن الشهر اللي فات</h2></div>
      <div class="list">${movers.map((m) => `<div class="txrow">
        <div class="av" style="background:${m.color}1f;color:${m.color}">${m.icon}</div>
        <div class="txmain"><div class="t">${esc(m.name)}</div>
          <div class="s">كان ${mask(C.money(m.before, { bare: true }))} الشهر اللي فات</div></div>
        <div class="amt ${m.delta > 0 ? 'exp' : 'inc'} num">${m.delta > 0 ? '▲' : '▼'} ${mask(C.money(Math.abs(m.delta), { bare: true }))}</div>
      </div>`).join('')}</div>` : ''}

      <div class="section-head"><h2>بتصرف أكتر في أنهي يوم</h2></div>
      <div class="card">${Charts.hbars(wdRows)}</div>

      <div class="section-head"><h2>خريطة الصرف اليومي</h2></div>
      <div class="card">${Charts.heatmap(key, heatVals)}</div>

      ${topNotes.length ? `<div class="section-head"><h2>أكتر حاجات بتتكرر</h2></div>
      <div class="card">${topNotes.map(([n, v]) => `<div class="kv"><span class="k">${esc(n)}</span><span class="v num">${mask(C.money(v, { bare: true }))}</span></div>`).join('')}</div>` : ''}

      <div class="section-head"><h2>ملخص الشهر</h2></div>
      <div class="card">
        <div class="kv"><span class="k">إجمالي المصروف</span><span class="v num">${mask(C.money(tot.expense, { bare: true }))}</span></div>
        <div class="kv"><span class="k">إجمالي الدخل</span><span class="v num" style="color:var(--good)">${mask(C.money(tot.income, { bare: true }))}</span></div>
        <div class="kv"><span class="k">الصافي</span><span class="v num" style="color:${tot.net >= 0 ? 'var(--good)' : 'var(--danger)'}">${mask(C.money(tot.net, { bare: true }))}</span></div>
        <div class="kv"><span class="k">${key === C.thisMonth() ? 'مقارنة بنفس الفترة من الشهر اللي فات' : 'مقارنة بالشهر اللي فات'}</span><span class="v num">${(() => { const base = key === C.thisMonth() ? C.prevPeriodTotals(key) : prevTot; return base.expense ? (tot.expense > base.expense ? '▲ ' : '▼ ') + Math.abs(Math.round(((tot.expense - base.expense) / base.expense) * 100)) + '%' : '—'; })()}</span></div>
      </div>
    </div>`;
  }

  /* ---------------- budget ---------------- */
  function budget(st) {
    const key = st.month || C.thisMonth();
    const target = C.monthlyTarget();
    const tot = C.monthTotals(key);
    const dim = C.daysInMonth(key);
    const dayNow = key === C.thisMonth() ? new Date().getDate() : dim;
    const pace = Math.round((tot.expense / (target || 1)) * 100);
    const expected = Math.round((dayNow / dim) * 100);
    const budgets = C.get().budgets.filter((b) => b.active !== false);

    return `<div class="wrap" style="padding-top:8px">
      <div class="hero" style="margin:0 0 14px">
        <div class="label">ميزانية ${esc(C.monthLabel(key))}</div>
        <div class="big num">${mask(C.money(tot.expense, { bare: true }))}<span class="cur">من ${mask(C.money(target, { bare: true }))}</span></div>
        <div class="bar"><i style="width:${Math.min(pace, 100)}%;background:${pace > expected + 10 ? '#FFB4A8' : '#fff'}"></i></div>
        <div class="foot"><span>${pace}% مستهلك</span><span>المفروض تكون عند ${expected}%</span></div>
      </div>
      <div class="row" style="gap:10px;margin-bottom:12px">
        <button class="btn sec sm" style="flex:1" data-action="set-target">${icon('target', 16)} عدّل الميزانية الشهرية</button>
        <button class="btn sm" style="flex:1" data-action="add-budget">${icon('plus', 16)} ميزانية تصنيف</button>
      </div>
      ${budgets.length ? budgets.map((b) => {
        const c = C.cat(b.categoryId) || { name: 'بدون', icon: '📦', color: '#7C8B85' };
        const spent = C.monthTxns(key).filter((t) => t.type === 'expense' && (t.categoryId === b.categoryId || (C.cat(t.categoryId) || {}).parentId === b.categoryId))
          .reduce((s, t) => s + t.amount, 0);
        const p = b.amount ? Math.round((spent / b.amount) * 100) : 0;
        const col = p > 100 ? 'var(--danger)' : p > 80 ? 'var(--accent)' : c.color;
        const state = p > 100 ? 'عديت الميزانية' : p > 80 ? 'قربت تخلص' : 'على المسار';
        return `<div class="budgetitem">
          <div class="row between">
            <div class="row" style="gap:9px"><span style="font-size:18px">${c.icon}</span>
              <div><div style="font-weight:800;font-size:14.5px">${esc(c.name)}</div>
              <div class="tiny muted">${state} • فاضل ${mask(C.money(Math.max(b.amount - spent, 0), { bare: true }))}</div></div></div>
            <div style="text-align:end"><div class="num" style="font-weight:800">${mask(C.money(spent, { bare: true }))}</div>
              <div class="tiny muted num">من ${mask(C.money(b.amount, { bare: true }))}</div></div>
          </div>
          <div class="progress"><i style="width:${Math.min(p, 100)}%;background:${col}"></i></div>
          <div class="row between" style="margin-top:6px">
            <button class="link tiny" data-action="edit-budget" data-id="${b.id}">تعديل</button>
            <span class="tiny" style="color:${col};font-weight:800">${p}%</span>
          </div>
        </div>`;
      }).join('') : emptyState('🎯', 'مفيش ميزانيات تصنيفات', 'حدد سقف شهري لكل تصنيف عشان تعرف تتصرّف إزاي', { act: 'add-budget', label: 'حدد ميزانية' })}
    </div>`;
  }

  /* ---------------- wallets ---------------- */
  function wallets() {
    const ws = C.wallets();
    const total = C.totalBalance();
    return `<div class="wrap" style="padding-top:8px">
      <div class="card" style="background:var(--surface)">
        <div class="tiny muted">إجمالي اللي معاك</div>
        <div class="num" style="font-size:28px;font-weight:800;margin-top:2px">${mask(C.money(total, { bare: true }))}</div>
        <div class="tiny muted" style="margin-top:4px">المحافظ المستبعدة مش داخلة في الرقم ده</div>
      </div>
      <div class="row" style="gap:10px;margin:12px 0">
        <button class="btn sm" style="flex:1" data-action="add-wallet">${icon('plus', 16)} محفظة جديدة</button>
        <button class="btn sec sm" style="flex:1" data-action="transfer">${icon('repeat', 16)} تحويل بينهم</button>
      </div>
      <div class="walletsgrid" style="padding:0">
        ${ws.length ? ws.map((w) => `<div class="wrow" data-action="open-wallet" data-id="${w.id}">
          <div class="sw" style="background:${w.color}">${w.kind === 'cash' ? '💵' : w.kind === 'card' ? '💳' : w.kind === 'mobile' ? '📱' : '🏦'}</div>
          <div style="flex:1"><div style="font-weight:700">${esc(w.name)}</div>
            <div class="tiny muted">${w.exclude ? 'مش في الإجمالي • ' : ''}${mask(C.money(w.opening || 0, { bare: true }))} رصيد افتتاحي</div></div>
          <div class="num" style="font-weight:800">${mask(C.money(C.walletBalance(w.id), { bare: true }))}</div>
        </div>`).join('') : emptyState('👛', 'مفيش محافظ', 'ضيف محفظة كاش أو بنك', { act: 'add-wallet', label: 'ضيف محفظة' })}
      </div>
    </div>`;
  }

  /* ---------------- categories ---------------- */
  function categories(st) {
    const kind = st.catKind || 'expense';
    const list = C.get().categories.filter((c) => c.kind === kind && !c.parentId);
    const key = C.thisMonth();
    const sums = new Map(C.byCategory(key, kind).map((c) => [c.id, c.value]));
    return `<div class="wrap" style="padding-top:8px">
      <div class="seg" style="margin-bottom:12px">
        <button data-action="cat-kind" data-v="expense" aria-selected="${kind === 'expense'}">تصنيفات المصروف</button>
        <button data-action="cat-kind" data-v="income" aria-selected="${kind === 'income'}">تصنيفات الدخل</button>
      </div>
      <button class="btn sm" style="width:100%;margin-bottom:12px" data-action="add-cat" data-kind="${kind}">${icon('plus', 16)} تصنيف جديد</button>
      <div class="walletsgrid" style="padding:0">
        ${list.map((c) => {
          const subs = C.get().categories.filter((x) => x.parentId === c.id);
          return `<div class="wrow">
            <div class="sw" style="background:${c.color}1f;color:${c.color};font-size:18px">${c.icon}</div>
            <div style="flex:1"><div style="font-weight:700">${esc(c.name)}</div>
              <div class="tiny muted">${subs.length ? subs.map((s) => esc(s.name)).join(' • ') : 'مفيش تصنيفات فرعية'}</div></div>
            <div class="num small" style="font-weight:700;color:var(--muted)">${mask(C.moneyShort(sums.get(c.id) || 0))}</div>
            <button class="icon-btn ghost" style="width:32px;height:32px" data-action="edit-cat" data-id="${c.id}">${icon('edit', 16)}</button>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }

  /* ---------------- recurring ---------------- */
  function recurring() {
    const list = C.get().recurring;
    const monthly = list.filter((r) => r.active && r.type === 'expense').reduce((s, r) => s + r.amount, 0);
    const monthlyIn = list.filter((r) => r.active && r.type === 'income').reduce((s, r) => s + r.amount, 0);
    return `<div class="wrap" style="padding-top:8px">
      <div class="statgrid" style="margin:0 0 12px">
        <div class="stat"><div class="k">${icon('repeat', 14)} ثابت شهريًا</div>
          <div class="v num">${mask(C.money(monthly, { bare: true }))}</div><div class="d muted">اشتراكات وفواتير</div></div>
        <div class="stat"><div class="k">دخل ثابت</div>
          <div class="v num" style="color:var(--good)">${mask(C.money(monthlyIn, { bare: true }))}</div><div class="d muted">بيتكرر كل شهر</div></div>
      </div>
      <button class="btn sm" style="width:100%;margin-bottom:12px" data-action="add-recurring">${icon('plus', 16)} بند متكرر جديد</button>
      <div class="walletsgrid" style="padding:0">
        ${list.length ? list.map((r) => {
          const c = C.cat(r.categoryId) || { icon: '📦', color: '#7C8B85', name: 'بدون' };
          return `<div class="wrow">
            <div class="sw" style="background:${c.color}1f;color:${c.color};font-size:17px">${c.icon}</div>
            <div style="flex:1"><div style="font-weight:700">${esc(r.name)}</div>
              <div class="tiny muted">يوم ${r.day} من الشهر • ${esc(c.name)}${r.active ? '' : ' • موقوف'}</div></div>
            <div style="text-align:end"><div class="num" style="font-weight:800;color:${r.type === 'income' ? 'var(--good)' : 'var(--ink)'}">${mask(C.money(r.amount, { bare: true }))}</div>
            <button class="link tiny" data-action="post-recurring" data-id="${r.id}">سجّلها دلوقتي</button></div>
          </div>`;
        }).join('') : emptyState('🔁', 'مفيش بنود متكررة', 'النت، الاشتراكات، الإيجار، المرتب… سجلها مرة وخلاص', { act: 'add-recurring', label: 'ضيف بند' })}
      </div>
    </div>`;
  }

  /* ---------------- goals ---------------- */
  function goals() {
    const list = C.get().goals;
    return `<div class="wrap" style="padding-top:8px">
      <button class="btn sm" style="width:100%;margin-bottom:12px" data-action="add-goal">${icon('plus', 16)} هدف ادخار جديد</button>
      ${list.length ? list.map((g) => {
        const p = g.target ? Math.round((g.saved / g.target) * 100) : 0;
        return `<div class="card" style="margin-bottom:10px">
          <div class="row between"><div style="font-weight:800">${esc(g.name)}</div><span class="pill brand">${p}%</span></div>
          <div class="progress" style="margin-top:10px"><i style="width:${Math.min(p, 100)}%;background:var(--brand)"></i></div>
          <div class="row between" style="margin-top:8px">
            <div class="tiny muted">جمعت <b class="num">${mask(C.money(g.saved, { bare: true }))}</b> من <b class="num">${mask(C.money(g.target, { bare: true }))}</b></div>
            <button class="link tiny" data-action="add-to-goal" data-id="${g.id}">+ ضيف مبلغ</button>
          </div>
          ${g.deadline ? `<div class="tiny muted" style="margin-top:4px">${icon('calendar', 12)} قبل ${esc(g.deadline)}</div>` : ''}
        </div>`;
      }).join('') : emptyState('🎯', 'مفيش أهداف ادخار', 'حدد حاجة بتوفر لها، وشوف وصلت لفين', { act: 'add-goal', label: 'ضيف هدف' })}
    </div>`;
  }

  /* ---------------- debts ---------------- */
  function debts() {
    const list = C.get().debts;
    const owing = list.filter((d) => d.direction === 'owing').reduce((s, d) => s + Math.max(d.amount - (d.paid || 0), 0), 0);
    const owed = list.filter((d) => d.direction === 'owed').reduce((s, d) => s + Math.max(d.amount - (d.paid || 0), 0), 0);
    return `<div class="wrap" style="padding-top:8px">
      <div class="statgrid" style="margin:0 0 12px">
        <div class="stat"><div class="k">عليك</div><div class="v num" style="color:var(--danger)">${mask(C.money(owing, { bare: true }))}</div><div class="d muted">فلوس لازم ترجّعها</div></div>
        <div class="stat"><div class="k">ليك</div><div class="v num" style="color:var(--good)">${mask(C.money(owed, { bare: true }))}</div><div class="d muted">فلوس هتاخدها</div></div>
      </div>
      <button class="btn sm" style="width:100%;margin-bottom:12px" data-action="add-debt">${icon('plus', 16)} سجّل دين</button>
      <div class="walletsgrid" style="padding:0">
        ${list.length ? list.map((d) => {
          const rest = Math.max(d.amount - (d.paid || 0), 0);
          return `<div class="wrow">
            <div class="sw" style="background:${d.direction === 'owing' ? 'var(--danger-soft)' : 'var(--brand-soft)'};color:${d.direction === 'owing' ? 'var(--danger)' : 'var(--brand-ink)'}">${d.direction === 'owing' ? '↑' : '↓'}</div>
            <div style="flex:1"><div style="font-weight:700">${esc(d.person)}</div>
              <div class="tiny muted">${d.direction === 'owing' ? 'عليك' : 'ليك'} • ${esc(d.note || '')} ${d.paid ? '• اتسدد ' + mask(C.money(d.paid, { bare: true })) : ''}</div></div>
            <div style="text-align:end"><div class="num" style="font-weight:800">${mask(C.money(rest, { bare: true }))}</div>
            ${rest > 0 ? `<button class="link tiny" data-action="pay-debt" data-id="${d.id}">سدد جزء</button>` : '<span class="tiny muted">خلص</span>'}</div>
          </div>`;
        }).join('') : emptyState('🤝', 'مفيش ديون مسجلة', 'اللي ليك واللي عليك في مكان واحد', { act: 'add-debt', label: 'ضيف دين' })}
      </div>
    </div>`;
  }

  /* ---------------- settings / more ---------------- */
  function more() {
    const s = C.get().settings;
    const rows = [
      ['wallets', 'wallet', 'المحافظ', C.count(C.wallets().length, 'wallet')],
      ['categories', 'grid', 'التصنيفات', C.count(C.get().categories.filter((c) => !c.parentId).length, 'category')],
      ['budget', 'target', 'الميزانية', C.count(C.get().budgets.length, 'budget')],
      ['recurring', 'repeat', 'المتكرر والاشتراكات', C.count(C.get().recurring.length, 'item')],
      ['goals', 'target', 'أهداف الادخار', C.count(C.get().goals.length, 'goal')],
      ['debts', 'handshake', 'الديون', C.count(C.get().debts.length, 'debt')],
      ['settings', 'settings', 'الإعدادات والنسخ الاحتياطي', '']
    ];
    return `<div class="wrap" style="padding-top:8px">
      <div class="card" style="display:flex;align-items:center;gap:14px">
        <div style="width:52px;height:52px;border-radius:17px;background:var(--brand-soft);display:grid;place-items:center;color:var(--brand-ink)">${icon('wallet', 26)}</div>
        <div style="flex:1">
          <div style="font-weight:800;font-size:16px">فلوسي</div>
          <div class="tiny muted">نسخة ${C.APP_VERSION} • بياناتك على تليفونك</div>
        </div>
        <button class="icon-btn ghost" data-action="install" aria-label="تثبيت">${icon('download', 20)}</button>
      </div>
      <div class="list" style="padding:0;margin-top:14px">
        ${rows.map(([route, ic, title, sub]) => `<div class="wrow" data-action="go" data-route="${route}" style="margin-bottom:8px">
          <div class="sw" style="background:var(--surface-2);color:var(--ink-2)">${icon(ic, 19)}</div>
          <div style="flex:1"><div style="font-weight:700">${esc(title)}</div>${sub ? `<div class="tiny muted">${esc(sub)}</div>` : ''}</div>
          <span style="color:var(--muted)">${icon('chevron', 18)}</span>
        </div>`).join('')}
      </div>
      <p class="tiny muted center" style="margin-top:18px">فلوسي بيسجل اللي صرفته. مش نصيحة مالية.</p>
    </div>`;
  }

  function settings() {
    const s = C.get().settings;
    return `<div class="wrap" style="padding-top:8px">
      <div class="card">
        <div class="field"><label>العملة</label>
          <select class="inp" id="set-currency">
            ${Object.keys(C.CUR).map((k) => `<option value="${k}" ${k === s.currency ? 'selected' : ''}>${k} — ${C.CUR[k]}</option>`).join('')}
          </select></div>
        <div class="field"><label>الشكل</label>
          <div class="seg">
            ${[['system', 'تلقائي'], ['light', 'نهار'], ['dark', 'ليل']].map(([v, l]) =>
              `<button data-action="theme" data-v="${v}" aria-selected="${s.theme === v}">${l}</button>`).join('')}
          </div></div>
        <div class="switchrow"><div><div style="font-weight:700">إخفاء الأرقام</div><div class="tiny muted">يخفي المبالغ لحد ما تدوس العين</div></div>
          <div class="switch ${s.hideBalances ? 'on' : ''}" data-action="toggle-hide"><i></i></div></div>
      </div>

      <div class="section-head"><h2>النسخ الاحتياطي</h2></div>
      <div class="card">
        <div class="stack">
          <button class="btn sec" data-action="export-json">${icon('download', 18)} نزّل نسخة احتياطية (JSON)</button>
          <button class="btn sec" data-action="import-json">${icon('upload', 18)} استرجع من نسخة احتياطية</button>
          <button class="btn sec" data-action="export-csv">${icon('download', 18)} نزّل الحركات CSV</button>
          <input type="file" id="import-file" accept=".json,application/json" style="display:none">
        </div>
        <p class="tiny muted" style="margin-top:10px">النسخة بتحتوي كل حاجة: المحافظ، الحركات، الميزانيات. احتفظ بيها لو غيّرت التليفون.</p>
      </div>

      <div class="section-head"><h2>التطبيق</h2></div>
      <div class="card">
        <div class="kv" data-action="install" style="cursor:pointer"><span class="k">${icon('download', 16)} ثبّت فلوسي على الشاشة الرئيسية</span><span class="v">›</span></div>
        <div class="kv"><span class="k">نسخة</span><span class="v">${C.APP_VERSION}</span></div>
        <div class="kv"><span class="k">التخزين</span><span class="v">على التليفون</span></div>
        <div class="kv"><span class="k">شغال أوفلاين</span><span class="v">أيوه</span></div>
      </div>

      <div class="section-head"><h2>منطقة الخطر</h2></div>
      <div class="card">
        <button class="btn sec" data-action="demo" style="margin-bottom:8px">حمّل بيانات تجريبية</button>
        <button class="btn danger" data-action="reset-all">امسح كل البيانات وابدأ من الأول</button>
      </div>
      <p class="tiny muted center" style="margin:16px 0 8px">فلوسي • كل بياناتك على جهازك</p>
    </div>`;
  }

  window.Views = { icon, topbar, home, activity, reports, budget, wallets, categories, recurring, goals, debts, more, settings, onboarding, txRow, emptyState, mask, esc };
})();
