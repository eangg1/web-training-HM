#!/usr/bin/env python3
"""Patch v1.4.3 -> v1.4.4: log beban strength, beban latihan mingguan, split race day."""
import io

def edit(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    for old, new, n in pairs:
        c = s.count(old)
        assert c == n, f'{path}: "{old[:50]}" ditemukan {c}x, harusnya {n}x (sudah dipatch?)'
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8').write(s)
    print('OK', path)

DEFS_LOAD = r"""const ld = s => { const l = st.log[s.d]; return st.done[s.d] && l && l.rpe && l.min ? l.rpe * l.min : 0; };
const weekLd = w => S.filter(s => s.w === w).reduce((a, s) => a + ld(s), 0);
const hms = v => { const a = v.split(':').map(Number); return a.length === 3 ? a[0] * 3600 + a[1] * 60 + a[2] : a[0] * 3600 + a[1] * 60; };
const fh = sec => { const r = Math.round(sec); return Math.floor(r / 3600) + ':' + pad(Math.floor(r % 3600 / 60)) + ':' + pad(r % 60); };
const weekCy = w =>"""

FN_WT = r"""const strEx = s => {
  const g = !DATA.strength ? null : /Strength A/.test(s.t) ? DATA.strength[0] : /Strength B/.test(s.t) ? DATA.strength[1] : null;
  return g ? g.ex.filter(e => !/dtk/.test(e[2])) : [];
};
const lastWt = (x, n) => {
  const r = sorted().filter(s => s.d !== x.d && s.t === x.t && st.log[s.d] && st.log[s.d].wt && st.log[s.d].wt[n]);
  return r.length ? st.log[r[r.length - 1].d].wt[n] : '';
};
const wtFields = (x, l) => {
  const E = strEx(x); if (!E.length) return '';
  return `<p style="color:var(--mu);font-size:13px;margin-bottom:6px">Beban (kg) per gerakan. Untuk dumbbell isi beban per tangan. Kosongkan jika berat badan.</p><div class="g2">${E.map((e, i) => {
    const lw = lastWt(x, e[0]);
    return `<label>${esc(e[0])}<input id="w${i}" type="number" step="0.5" min="0" inputmode="decimal" value="${(l.wt && l.wt[e[0]]) || ''}" placeholder="${lw ? 'terakhir ' + nk(lw) : ''}"></label>`;
  }).join('')}</div>`;
};
const readWt = d => {
  const x = S.find(y => y.d === d), o = {};
  strEx(x).forEach((e, i) => { const v = parseFloat(($('#w' + i) || {}).value); if (v > 0) o[e[0]] = v; });
  return o;
};
function openLog(d) {"""

FN_CARDS = r"""function strCard() {
  const ex = {};
  sorted().filter(s => st.done[s.d] && st.log[s.d] && st.log[s.d].wt).forEach(s => Object.keys(st.log[s.d].wt).forEach(n => (ex[n] = ex[n] || []).push({ w: s.w, v: st.log[s.d].wt[n] })));
  const ks = Object.keys(ex);
  if (!ks.length) return '<p style="color:var(--mu)">Isi beban (kg) saat mencatat sesi strength untuk melihat progresnya. Plan Ramadan memakai ±90–95% dari beban Minggu 10.</p>';
  const rows = ks.map(n => {
    const a = ex[n], f = a[0].v, l = a[a.length - 1].v, dl = l - f, m10 = a.filter(q => q.w === 10).pop();
    return `<tr><td>${esc(n)}</td><td>${nk(f)}</td><td>${nk(l)}${a.length > 1 && dl ? ' <small style="color:var(--mu)">(' + (dl > 0 ? '+' : '') + nk(dl) + ')</small>' : ''}</td><td>${nk(Math.max(...a.map(q => q.v)))}</td><td>${m10 ? nk(m10.v * .9) + '–' + nk(m10.v * .95) : '–'}</td></tr>`;
  }).join('');
  return `<table><tr><th>Gerakan</th><th>Awal</th><th>Terakhir</th><th>Maks</th><th>Ramadan</th></tr>${rows}</table><small style="color:var(--mu);display:block;margin-top:6px">Satuan kg. Kolom Ramadan = 90–95% dari beban Minggu 10 (muncul bila beban M10 tercatat).</small>`;
}

function loadCard(weeks) {
  const V = weeks.map(weekLd);
  if (!V.some(v => v > 0)) return '<p style="color:var(--mu)">Isi RPE dan durasi (menit) saat mencatat sesi. Beban = RPE × menit, dijumlahkan per minggu, termasuk strength dan cycling.</p>';
  const W = 340, H = 170, p = 34, b = 22, mx = Math.max(...V, 1) * 1.1, bw = (W - p) / weeks.length, y = v => H - b - (H - b - 8) * v / mx;
  let g = [0, .5, 1].map(f => { const v = mx / 1.1 * f; return `<line x1="${p}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${p - 4}" y="${y(v) + 3}" class="gt" text-anchor="end">${Math.round(v)}</text>`; }).join('');
  weeks.forEach((wk, i) => {
    g += `<text x="${p + bw * (i + .5)}" y="${H - 6}" class="gt" text-anchor="middle">${wk}</text>`;
    if (V[i] > 0) g += `<rect x="${p + bw * (i + .2)}" y="${y(V[i])}" width="${bw * .6}" height="${H - b - y(V[i])}" class="${isRam(wk) ? 'bw' : 'ba'}"/>`;
  });
  const cur = cw(), c = weekLd(cur), q = weekLd(cur - 1), T = { rn: 0, cy: 0, st: 0 };
  S.filter(s => s.w === cur).forEach(s => { T[ty(s) === 'lr' ? 'rn' : ty(s)] += ld(s); });
  let sum = `<p style="margin:8px 0"><b>Minggu ${cur}: ${Math.round(c)}</b> · 🏃 ${Math.round(T.rn)} · 🚴 ${Math.round(T.cy)} · 🏋️ ${Math.round(T.st)}</p>`;
  if (c > 0 && q > 0) {
    const r = Math.round((c / q - 1) * 100);
    sum += `<p style="color:var(--mu);font-size:13px;margin-bottom:8px">${r >= 0 ? '+' : ''}${r}% dibanding minggu ${cur - 1} (${Math.round(q)})</p>`;
    if (r > 30) sum += `<div class="warn">⚠️ Beban naik lebih dari 30% dari minggu lalu. Pertimbangkan sesi berikutnya lebih santai.</div>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" class="ch" role="img">${g}</svg>${sum}
    <div class="lgd"><span style="color:var(--ac)">■ Biasa</span><span style="color:var(--wr)">■ Minggu Ramadan</span></div>
    <small style="color:var(--mu);display:block;margin-top:6px">Beban = RPE × menit per sesi, dijumlahkan per minggu. Hanya sesi yang RPE dan durasinya terisi. Minggu pemulihan dan taper wajar lebih rendah.</small>`;
}

function splitTab() {
  const T = hms(st.raceT || '2:33:00'), D = 21.0975;
  const f = k => k <= 3 ? 1.03 : k <= 18 ? 1 : .99;
  const dists = []; for (let k = 1; k <= 21; k++) dists.push(1); dists.push(D - 21);
  const base = T / dists.reduce((a, d, i) => a + d * f(i + 1), 0);
  const notes = { 1: 'Tahan diri, mulai santai', 4: 'Masuk pace target', 10: 'Cek HR 170–178', 19: 'Boleh dipercepat bila kuat' };
  let cum = 0, gel = 1, rows = '';
  dists.forEach((d, i) => {
    const k = i + 1, pace = base * f(k); cum += pace * d;
    let n = notes[k] || '';
    if (d === 1 && cum >= gel * 2100 && T - cum > 600) { n = '🍬 Gel/isotonik' + (n ? '. ' + n : ''); gel++; }
    rows += `<tr><td>${k <= 21 ? k : '21,1'}</td><td>${pc(pace)}</td><td>${fh(cum)}</td><td>${n}</td></tr>`;
  });
  return `<p style="margin:8px 0">Rata-rata <b>${pc(T / D)}/km</b> untuk ${fh(T)}. Km 1–3: ${pc(base * 1.03)}, km 4–18: ${pc(base)}, km 19–21: ${pc(base * .99)}.</p>
    <table><tr><th>Km</th><th>Pace</th><th>Waktu</th><th>Catatan</th></tr>${rows}</table>
    <small style="color:var(--mu);display:block;margin-top:6px">Mulai 3% lebih lambat, lalu pace stabil, dan 1% lebih cepat di akhir. Gel kira-kira tiap 35 mnt sesuai panduan. Target plan: 2:30–2:36, HR race 170–178. Ubah faktor di fungsi splitTab bila ingin strategi lain.</small>`;
}

function renderProg() {"""

CHANGE_RT = r"""if (e.target.id === 'rt') {
    const v = e.target.value.trim();
    if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(v) && hms(v) > 3600) { st.raceT = v; save(); $('#rtab').innerHTML = splitTab(); }
    else alert('Format waktu h:mm:ss, mis. 2:33:00.');
    return;
  }
  if (e.target.id === 'wsel')"""

INFO_CARD = r"""<h2>Rencana split race day</h2><div class="card"><label>Target waktu (h:mm:ss)<input id="rt" value="${esc(st.raceT || '2:33:00')}" inputmode="numeric" placeholder="2:33:00"></label><div id="rtab">${splitTab()}</div></div>
    ${strengthHtml()}"""

edit('app.js', [
    ("const VER = '1.4.3';", "const VER = '1.4.4';", 1),

    # definisi beban latihan + helper waktu
    ("const weekCy = w =>", DEFS_LOAD, 1),

    # ringkasan mingguan
    ("if (tk && tm) L.push(",
     "if (weekLd(w)) L.push(`Beban latihan: ${Math.round(weekLd(w))} (RPE × menit)`);\n  if (tk && tm) L.push(", 1),

    # info log
    ("if (l.fast) p.push('puasa');",
     "if (l.fast) p.push('puasa');\n  if (l.wt && Object.keys(l.wt).length) p.push('beban ' + Object.keys(l.wt).length + ' gerakan');", 1),

    # helper beban strength + form log
    ("function openLog(d) {", FN_WT, 1),
    ('<label>Catatan<textarea id="l4"', '${wtFields(x, l)}<label>Catatan<textarea id="l4"', 1),
    ("fast: !!($('#l7') && $('#l7').checked) };", "fast: !!($('#l7') && $('#l7').checked), wt: readWt(d) };", 1),

    # kartu-kartu baru
    ("function renderProg() {", FN_CARDS, 1),
    ("<h2>Tren long run menuju 21 km</h2>",
     '<h2>Beban latihan mingguan</h2><div class="card">${loadCard(weeks)}</div><h2>Tren long run menuju 21 km</h2>', 1),
    ("${ltCard()}${wkCard(weeks)}",
     '<h2>Beban strength</h2><div class="card">${strCard()}</div>${ltCard()}${wkCard(weeks)}', 1),

    # tab Info: split race day
    ("${strengthHtml()}", INFO_CARD, 1),
    ("if (e.target.id === 'wsel')", CHANGE_RT, 1),
])

with io.open('extra.css', 'a', encoding='utf-8') as f:
    f.write("\n.bw{fill:var(--wr)}\n")
print('OK extra.css')

edit('sw.js', [("'hm-v1.4.3'", "'hm-v1.4.4'", 1)])
print('Selesai. Buka ulang app (versi 1.4.4).')