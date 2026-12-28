/* فلوسي — charts (hand-rolled SVG) */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* Donut: items [{value,color,name}] */
  function donut(items, opts) {
    opts = opts || {};
    const size = opts.size || 200;
    const stroke = opts.stroke || 26;
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const total = items.reduce((s, i) => s + i.value, 0) || 1;
    let offset = 0;
    const segs = items.map((it) => {
      const frac = it.value / total;
      const len = Math.max(frac * c - 2.5, 0);
      const s = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${esc(it.color)}"
        stroke-width="${stroke}" stroke-linecap="round"
        stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${-offset}"
        transform="rotate(-90 ${size / 2} ${size / 2})"></circle>`;
      offset += frac * c;
      return s;
    }).join('');
    return `<svg class="chart" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="توزيع المصاريف">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="${stroke}"></circle>
      ${segs}</svg>`;
  }

  /* Grouped bars: series [{label, a, b}] a=expense b=income */
  function groupedBars(series, opts) {
    opts = opts || {};
    const h = opts.height || 120;
    const max = Math.max(1, ...series.flatMap((s) => [s.a, s.b]));
    const cols = series.map((s) => {
      const ha = Math.round((s.a / max) * (h - 18));
      const hb = Math.round((s.b / max) * (h - 18));
      return `<div class="barcol" title="${esc(s.label)}">
        <div class="pair">
          <i style="height:${Math.max(ha, 3)}px;background:${opts.colorA || 'var(--brand)'}"></i>
          <i style="height:${Math.max(hb, 3)}px;background:${opts.colorB || 'var(--accent)'}"></i>
        </div>
        <div class="lbl">${esc(s.short || s.label)}</div>
      </div>`;
    }).join('');
    return `<div class="bars">${cols}</div>`;
  }

  /* Calendar heatmap for a month: values [{day, value}] */
  function heatmap(monthKey, values) {
    const [y, m] = monthKey.split('-').map(Number);
    const dim = new Date(y, m, 0).getDate();
    const first = new Date(y, m - 1, 1).getDay(); // 0=Sun
    const map = new Map(values.map((v) => [v.day, v.value]));
    const max = Math.max(1, ...values.map((v) => v.value));
    const heads = ['حد', 'اتن', 'تل', 'أرب', 'خم', 'جم', 'سب'].map((d) => `<div class="wd">${d}</div>`).join('');
    let cells = '';
    for (let i = 0; i < first; i++) cells += '<i style="background:transparent"></i>';
    for (let d = 1; d <= dim; d++) {
      const v = map.get(d) || 0;
      const t = v / max;
      const color = v === 0 ? 'var(--surface-2)' : `color-mix(in srgb, var(--brand) ${Math.round(18 + t * 82)}%, var(--surface-2))`;
      cells += `<i title="${d}: ${Core.money(v)}" style="background:${color}"></i>`;
    }
    return `<div class="heat">${heads}${cells}</div>`;
  }

  /* Horizontal mini bars for weekday pattern */
  function hbars(rows, opts) {
    opts = opts || {};
    const max = Math.max(1, ...rows.map((r) => r.value));
    return rows.map((r) => `<div class="row" style="gap:10px;margin-bottom:8px">
      <div style="width:${opts.labelW || 46}px;font-size:12px;color:var(--muted);font-weight:700">${esc(r.label)}</div>
      <div style="flex:1;height:9px;background:var(--surface-2);border-radius:99px;overflow:hidden">
        <i style="display:block;height:100%;width:${Math.max((r.value / max) * 100, r.value ? 3 : 0)}%;background:${r.color || 'var(--brand)'};border-radius:99px"></i>
      </div>
      <div class="num" style="font-size:12px;font-weight:800;min-width:64px;text-align:end">${esc(Core.moneyShort(r.value))}</div>
    </div>`).join('');
  }

  window.Charts = { donut, groupedBars, heatmap, hbars, esc };
})();
