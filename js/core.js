/* فلوسي — core: storage, money, dates, defaults */
(function () {
  'use strict';

  const KEY = 'floosy.v1';
  const APP_VERSION = '1.0.8';
  const CUR = {
    EGP: 'ج.م', SAR: 'ر.س', AED: 'د.إ', KWD: 'د.ك', QAR: 'ر.ق', USD: '$', EUR: '€', GBP: '£'
  };
  const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const MONTHS_SHORT = ['ينا','فبر','مار','أبر','ماي','يون','يول','أغس','سبت','أكت','نوف','ديس'];
  const DAYS = ['الأحد','الاتنين','التلات','الأربع','الخميس','الجمعة','السبت'];
  const DAYS_SHORT = ['حد','اتن','تل','أرب','خم','جم','سب'];

  const uid = (p) => (p || 'x') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function defCategories() {
    return [
      { id: 'c-food', name: 'أكل وشرب', icon: '🍽️', color: '#E2574C', kind: 'expense', parentId: null },
      { id: 'c-coffee', name: 'قهوة وكافيه', icon: '☕', color: '#A9704B', kind: 'expense', parentId: null },
      { id: 'c-trans', name: 'مواصلات', icon: '🚕', color: '#3E7BD6', kind: 'expense', parentId: null },
      { id: 'c-bills', name: 'فواتير', icon: '🧾', color: '#8A63D2', kind: 'expense', parentId: null },
      { id: 'c-shop', name: 'تسوق', icon: '🛍️', color: '#D2508C', kind: 'expense', parentId: null },
      { id: 'c-home', name: 'بيت', icon: '🏠', color: '#0E7C66', kind: 'expense', parentId: null },
      { id: 'c-health', name: 'صحة', icon: '💊', color: '#2E9E6B', kind: 'expense', parentId: null },
      { id: 'c-edu', name: 'تعليم', icon: '📚', color: '#C79A2E', kind: 'expense', parentId: null },
      { id: 'c-fun', name: 'ترفيه', icon: '🎬', color: '#5B8DEF', kind: 'expense', parentId: null },
      { id: 'c-other', name: 'حاجات تانية', icon: '📦', color: '#7C8B85', kind: 'expense', parentId: null },
      { id: 'i-salary', name: 'مرتب', icon: '💼', color: '#0E7C66', kind: 'income', parentId: null },
      { id: 'i-free', name: 'شغل حر', icon: '🧑‍💻', color: '#2E9E6B', kind: 'income', parentId: null },
      { id: 'i-gift', name: 'هدية', icon: '🎁', color: '#D2508C', kind: 'income', parentId: null },
      { id: 'i-other', name: 'دخل تاني', icon: '➕', color: '#7C8B85', kind: 'income', parentId: null }
    ];
  }

  function blank() {
    return {
      version: 1,
      createdAt: new Date().toISOString(),
      settings: {
        currency: 'EGP', theme: 'system', hideBalances: false, monthStartDay: 1,
        monthlyTarget: 0, onboarded: false, name: ''
      },
      wallets: [],
      categories: defCategories(),
      txns: [],
      budgets: [],
      recurring: [],
      goals: [],
      debts: []
    };
  }

  let state = null;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) { state = blank(); return state; }
      const d = JSON.parse(raw);
      state = Object.assign(blank(), d);
      state.settings = Object.assign(blank().settings, d.settings || {});
      ['wallets','categories','txns','budgets','recurring','goals','debts'].forEach((k) => {
        if (!Array.isArray(state[k])) state[k] = [];
      });
      if (!state.categories.length) state.categories = defCategories();
      return state;
    } catch (e) {
      console.error('load failed', e);
      state = blank();
      return state;
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      if (window.UI && UI.toast) UI.toast('مساحة التخزين اتملّت');
      return false;
    }
  }

  const get = () => state || load();
  const set = (s) => { state = s; };

  /* ---------------- money ---------------- */
  function fmtNum(v, dec) {
    const d = dec == null ? (Math.abs(v % 1) > 0.0001 ? 2 : 0) : dec;
    return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  // minor units -> text
  function money(minor, opts) {
    opts = opts || {};
    const v = (minor || 0) / 100;
    const cur = CUR[get().settings.currency] || 'ج.م';
    const txt = fmtNum(v, opts.dec);
    if (opts.bare) return txt;
    return txt + ' ' + cur;
  }
  function moneyShort(minor) {
    const v = Math.abs((minor || 0) / 100);
    if (v >= 1000000) return fmtNum(v / 1000000, 1) + 'م';
    if (v >= 10000) return fmtNum(Math.round(v / 1000), 0) + 'ألف';
    return fmtNum(v, v % 1 ? 1 : 0);
  }
  function parseAmount(str) {
    if (str == null) return 0;
    let s = String(str).trim().replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
      .replace(/[,\u066C\s]/g, '').replace(/[^\d.\-]/g, '');
    const v = parseFloat(s);
    if (!isFinite(v)) return 0;
    return Math.round(v * 100);
  }

  /* ---------------- dates ---------------- */
  const pad = (n) => String(n).padStart(2, '0');
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ymd(new Date()); }
  function parseYmd(s) { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); }
  function monthKey(dateStr) { return String(dateStr).slice(0, 7); }
  function thisMonth() { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function monthLabel(key, short) {
    const [y, m] = key.split('-').map(Number);
    const nm = (short ? MONTHS_SHORT[m - 1] : MONTHS[m - 1]) || '';
    return short ? nm : nm + ' ' + y;
  }
  function plural(n, forms) {
    if (n === 0) return forms[3];
    if (n === 1) return forms[0];
    if (n === 2) return forms[1];
    if (n >= 3 && n <= 10) return n + ' ' + forms[2];
    return n + ' ' + forms[3];
  }
  const WORDS = {
    wallet: ['محفظة واحدة', 'محفظتين', 'محافظ', 'محفظة'],
    category: ['تصنيف واحد', 'تصنيفين', 'تصنيفات', 'تصنيف'],
    txn: ['حركة واحدة', 'حركتين', 'حركات', 'حركة'],
    budget: ['ميزانية واحدة', 'ميزانيتين', 'ميزانيات', 'ميزانية'],
    item: ['بند واحد', 'بندين', 'بنود', 'بند'],
    goal: ['هدف واحد', 'هدفين', 'أهداف', 'هدف'],
    debt: ['دين واحد', 'دينين', 'ديون', 'دين']
  };
  function count(n, kind) { return plural(n, WORDS[kind] || WORDS.item); }
  function daysWord(n) {
    if (n === 1) return 'يوم واحد';
    if (n === 2) return 'يومين';
    if (n >= 3 && n <= 10) return n + ' أيام';
    return n + ' يوم';
  }
  function addMonths(key, n) {
    const [y, m] = key.split('-').map(Number);
    const d = new Date(y, m - 1 + n, 1);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1);
  }
  function daysInMonth(key) { const [y, m] = key.split('-').map(Number); return new Date(y, m, 0).getDate(); }
  // how many days of this month have actually happened
  function elapsedDays(key) {
    if (key !== thisMonth()) return daysInMonth(key);
    return Math.min(new Date().getDate(), daysInMonth(key));
  }
  function monthTotalsUntil(key, day) {
    let exp = 0, inc = 0;
    for (const t of get().txns) {
      if (monthKey(t.date) !== key) continue;
      if (parseYmd(t.date).getDate() > day) continue;
      if (t.type === 'expense') exp += t.amount;
      else if (t.type === 'income') inc += t.amount;
    }
    return { expense: exp, income: inc, net: inc - exp };
  }
  // the same stretch of days in the previous month, for a fair comparison
  function prevPeriodTotals(key) {
    const pk = addMonths(key, -1);
    return monthTotalsUntil(pk, Math.min(elapsedDays(key), daysInMonth(pk)));
  }
  function dayLabel(dateStr) {
    const d = parseYmd(dateStr);
    const t = today();
    if (dateStr === t) return 'النهاردة';
    const y = new Date(); y.setDate(y.getDate() - 1);
    if (dateStr === ymd(y)) return 'امبارح';
    return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
  }
  function relDate(dateStr) {
    const d = parseYmd(dateStr), n = new Date();
    const dd = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
    if (dd === 0) return 'النهاردة';
    if (dd === 1) return 'امبارح';
    if (dd === -1) return 'بكرة';
    if (dd > 1 && dd < 7) return 'من ' + dd + ' أيام';
    return d.getDate() + ' ' + MONTHS[d.getMonth()];
  }

  /* ---------------- selectors ---------------- */
  function wallets() { return get().wallets.filter((w) => !w.archived); }
  function wallet(id) { return get().wallets.find((w) => w.id === id); }
  function cat(id) { return get().categories.find((c) => c.id === id); }
  function catName(id) { const c = cat(id); return c ? c.name : 'بدون تصنيف'; }
  function catIcon(id) { const c = cat(id); return c ? c.icon : '•'; }
  function catColor(id) { const c = cat(id); return c ? c.color : '#7C8B85'; }
  function catOf(t) {
    if (t.type === 'transfer') return { name: 'تحويل', icon: '🔁', color: '#5B8DEF' };
    return cat(t.categoryId) || { name: 'بدون تصنيف', icon: '📦', color: '#7C8B85' };
  }

  function walletBalance(id) {
    let bal = 0;
    const w = wallet(id);
    if (w) bal = w.opening || 0;
    for (const t of get().txns) {
      if (t.type === 'income' && t.walletId === id) bal += t.amount;
      else if (t.type === 'expense' && t.walletId === id) bal -= t.amount;
      else if (t.type === 'transfer') {
        if (t.walletId === id) bal -= t.amount;
        if (t.toWalletId === id) bal += t.amount;
      }
    }
    return bal;
  }
  function totalBalance() {
    return wallets().filter((w) => !w.exclude).reduce((s, w) => s + walletBalance(w.id), 0);
  }
  function monthTxns(key) { return get().txns.filter((t) => monthKey(t.date) === key); }
  function monthTotals(key) {
    let exp = 0, inc = 0;
    for (const t of monthTxns(key)) {
      if (t.type === 'expense') exp += t.amount;
      else if (t.type === 'income') inc += t.amount;
    }
    return { expense: exp, income: inc, net: inc - exp };
  }
  function byCategory(key, type) {
    type = type || 'expense';
    const m = new Map();
    for (const t of monthTxns(key)) {
      if (t.type !== type) continue;
      let id = t.categoryId || 'none';
      const c = cat(id);
      if (c && c.parentId) id = c.parentId;
      m.set(id, (m.get(id) || 0) + t.amount);
    }
    return [...m.entries()].map(([id, v]) => ({ id, value: v, name: catName(id), color: catColor(id), icon: catIcon(id) }))
      .sort((a, b) => b.value - a.value);
  }
  function budgetFor(categoryId) { return get().budgets.find((b) => b.categoryId === categoryId && b.active !== false); }
  function monthlyTarget() {
    const s = get().settings;
    if (s.monthlyTarget) return s.monthlyTarget;
    return get().budgets.reduce((sum, b) => sum + (b.amount || 0), 0);
  }
  function safeToSpend() {
    const key = thisMonth();
    const tot = monthTotals(key);
    const target = monthlyTarget();
    const dim = daysInMonth(key);
    const day = Math.min(new Date().getDate(), dim);
    const left = Math.max(dim - day + 1, 1); // today counts
    const cash = Math.max(totalBalance(), 0);
    if (!target) {
      return { daily: cash > 0 ? Math.floor(cash / left) : null, left, remaining: cash, target: 0,
        spent: tot.expense, cash, capped: true };
    }
    const remaining = Math.max(target - tot.expense, 0);
    const spendable = Math.min(remaining, cash);   // never more than the money actually there
    return {
      daily: Math.floor(spendable / left), left, remaining, target,
      spent: tot.expense, cash, capped: remaining > cash, over: tot.expense > target
    };
  }

  /* ---------------- mutation helpers ---------------- */
  function addTxn(t) {
    const now = new Date().toISOString();
    const row = Object.assign({ id: uid('t'), createdAt: now, updatedAt: now, tags: [] }, t);
    get().txns.push(row);
    save();
    return row;
  }
  function updateTxn(id, patch) {
    const t = get().txns.find((x) => x.id === id);
    if (!t) return;
    Object.assign(t, patch, { updatedAt: new Date().toISOString() });
    save();
  }
  function deleteTxn(id) {
    const s = get();
    const i = s.txns.findIndex((x) => x.id === id);
    if (i < 0) return null;
    const [row] = s.txns.splice(i, 1);
    save();
    return row;
  }
  function restoreTxn(row) { get().txns.push(row); save(); }

  /* ---------------- demo data ---------------- */
  function seedDemo() {
    const s = get();
    const mk = (name, kind, color, opening) => ({ id: uid('w'), name, kind, color, opening, exclude: false });
    const cash = mk('كاش', 'cash', '#0E7C66', 250000);
    const bank = mk('بنك مصر', 'bank', '#3E7BD6', 1450000);
    const card = mk('فيزا CIB', 'card', '#8A63D2', -320000);
    s.wallets = [cash, bank, card];
    const now = new Date();
    const day = (d) => { const x = new Date(now.getFullYear(), now.getMonth(), d); return ymd(x); };
    const prev = (d) => { const x = new Date(now.getFullYear(), now.getMonth() - 1, d); return ymd(x); };
    const rows = [
      ['expense', 4500, 'c-coffee', cash.id, 'قهوة الصبح', 0],
      ['expense', 22000, 'c-food', cash.id, 'غدا برة', 0],
      ['expense', 3500, 'c-trans', cash.id, 'تاكسي', 0],
      ['expense', 18000, 'c-food', bank.id, 'سوبر ماركت', 1],
      ['expense', 60000, 'c-bills', bank.id, 'فاتورة الكهربا', 2],
      ['expense', 12000, 'c-shop', card.id, 'تيشيرت', 3],
      ['expense', 8000, 'c-coffee', cash.id, 'قهوة مع الشلة', 4],
      ['expense', 25000, 'c-trans', bank.id, 'بنزين', 5],
      ['expense', 15000, 'c-health', cash.id, 'دوا صيدلية', 6],
      ['income', 900000, 'i-salary', bank.id, 'المرتب', 1],
      ['income', 250000, 'i-free', cash.id, 'شغل فريلانس', 7],
      ['expense', 32000, 'c-food', bank.id, 'عشا عيلة', 8],
      ['expense', 9000, 'c-fun', card.id, 'سينما', 9],
      ['expense', 120000, 'c-home', bank.id, 'تصليح التلاجة', 10],
      ['expense', 5000, 'c-coffee', cash.id, 'قهوة', 11]
    ];
    s.txns = rows.map(([type, amount, categoryId, walletId, note, ago]) => ({
      id: uid('t'), type, amount, categoryId, walletId, note, date: day(Math.max(1, now.getDate() - ago)),
      tags: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
    }));
    // last month history for charts
    const hist = [
      ['expense', 780000, 'c-food', 'أكل الشهر اللي فات', 3],
      ['expense', 260000, 'c-bills', 'فواتير', 8],
      ['expense', 190000, 'c-trans', 'مواصلات', 12],
      ['expense', 140000, 'c-shop', 'تسوق', 18],
      ['income', 900000, 'i-salary', 'المرتب', 1],
      ['expense', 620000, 'c-food', 'أكل', 22]
    ];
    hist.forEach(([type, amount, categoryId, note, d]) => {
      s.txns.push({ id: uid('t'), type, amount, categoryId, walletId: bank.id, note, date: prev(Math.min(d, 28)),
        tags: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    });
    s.budgets = [
      { id: uid('b'), categoryId: 'c-food', amount: 300000, active: true },
      { id: uid('b'), categoryId: 'c-coffee', amount: 50000, active: true },
      { id: uid('b'), categoryId: 'c-trans', amount: 120000, active: true },
      { id: uid('b'), categoryId: 'c-shop', amount: 200000, active: true }
    ];
    s.settings.monthlyTarget = 800000;
    s.recurring = [
      { id: uid('r'), name: 'نت البيت', amount: 30000, categoryId: 'c-bills', walletId: bank.id, type: 'expense', day: 5, active: true },
      { id: uid('r'), name: 'سبوتيفاي', amount: 7900, categoryId: 'c-fun', walletId: card.id, type: 'expense', day: 12, active: true },
      { id: uid('r'), name: 'المرتب', amount: 900000, categoryId: 'i-salary', walletId: bank.id, type: 'income', day: 1, active: true }
    ];
    s.goals = [{ id: uid('g'), name: 'لابتوب جديد', target: 3000000, saved: 850000, deadline: '' }];
    s.debts = [
      { id: uid('d'), person: 'أحمد', direction: 'owing', amount: 50000, paid: 0, note: 'سلفة', date: today() },
      { id: uid('d'), person: 'محمد', direction: 'owed', amount: 120000, paid: 40000, note: 'شغل تصميم', date: today() }
    ];
    s.settings.onboarded = true;
    save();
  }

  window.Core = {
    KEY, APP_VERSION, CUR, MONTHS, DAYS, DAYS_SHORT, uid,
    load, save, get, set, blank, defCategories,
    money, moneyShort, fmtNum, parseAmount, daysWord, plural, count, MONTHS_SHORT,
    ymd, today, parseYmd, monthKey, thisMonth, monthLabel, addMonths, daysInMonth, elapsedDays, monthTotalsUntil, prevPeriodTotals, dayLabel, relDate, pad,
    wallets, wallet, cat, catName, catIcon, catColor, catOf,
    walletBalance, totalBalance, monthTxns, monthTotals, byCategory,
    budgetFor, monthlyTarget, safeToSpend,
    addTxn, updateTxn, deleteTxn, restoreTxn, seedDemo
  };
})();
