#!/usr/bin/env python3
"""Patch v1.4.4 -> v1.4.5: saran penyesuaian, rekor pribadi, ekspor PNG/PDF, gabungkan backup."""
import io

def edit(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    for old, new, n in pairs:
        c = s.count(old)
        assert c == n, f'{path}: "{old[:50]}" ditemukan {c}x, harusnya {n}x (sudah dipatch?)'
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8').write(s)
    print('OK', path)

FN_ALL = r"""const sc = l => !l ? 0 : Object.values(l).reduce((a, v) => a + (v && typeof v === 'object' ? Object.keys(v).length : v ? 1 : 0), 0);
function mergeBak(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !(raw.done || raw.log)) throw new Error('bad');
  const o = norm(raw), m = JSON.parse(JSON.stringify(st)), r = { done: 0, log: 0, skip: 0, other: 0 };
  Object.keys(o.done).forEach(d => { if (!m.done[d]) { m.done[d] = 1; r.done++; } delete m.skip[d]; });
  Object.keys(o.log).forEach(d => { if (sc(o.log[d]) > sc(m.log[d])) { m.log[d] = o.log[d]; r.log++; } });
  Object.keys(o.skip).forEach(d => { if (!m.done[d] && !m.skip[d]) { m.skip[d] = 1; r.skip++; } });
  Object.keys(o.move).forEach(d => { if (!m.move[d] && !m.done[d]) { m.move[d] = o.move[d]; r.other++; } });
  Object.keys(o.edits).forEach(d => { if (!m.edits[d]) { m.edits[d] = o.edits[d]; r.other++; } });
  const key = t => t.d + '|' + t.hr + '|' + t.pace, have = new Set(m.lt.map(key));
  o.lt.forEach(t => { if (!have.has(key(t))) { m.lt.push(t); r.other++; } });
  m.lt.sort((a, b) => a.d < b.d ? -1 : 1);
  Object.keys(o.zn).forEach(k => { if (!m.zn[k]) { m.zn[k] = o.zn[k]; r.other++; } });
  if (!m.raceT && o.raceT) m.raceT = o.raceT;
  if (r.done + r.log + r.skip + r.other === 0) return alert('Tidak ada data baru di backup ini. Semuanya sudah ada di perangkat ini.');
  if (!confirm(`Gabungkan backup ini?\n\n+${r.done} sesi selesai baru\n${r.log} catatan ditambah atau dilengkapi\n+${r.skip} sesi dilewati\n${r.other} perubahan lain (pindah tanggal, edit sesi, tes LT, zona)\n\nSesi yang sudah selesai di sini tidak dihapus. Catatan sesi diganti hanya jika backup lebih lengkap.`)) return;
  st = m; applyEdits(); save(); render(); alert('Backup digabungkan.');
}

function advice() {
  const L = sorted().filter(s => st.done[s.d] && st.log[s.d]);
  if (!L.length) return '';
  const t = today(), w = cw(), why = [];
  let pts = 0, pain = false;
  if (L.slice(-3).some(s => /nyeri|sakit|cedera|pincang|ngilu/i.test(st.log[s.d].note || ''))) { pain = true; why.push('Ada catatan nyeri di tiga sesi terakhir.'); }
  const sl = L.filter(s => st.log[s.d].sleep).slice(-2);
  if (sl.length === 2 && sl.every(s => st.log[s.d].sleep < 6)) { pts++; why.push('Tidur di bawah 6 jam di dua sesi terakhir.'); }
  const rp = L.filter(s => st.log[s.d].rpe).slice(-2);
  if (rp.length === 2 && rp.every(s => st.log[s.d].rpe >= 8)) { pts++; why.push('RPE 8 atau lebih di dua sesi berturut-turut.'); }
  const er = L.filter(s => st.log[s.d].hr && isEasy(s)).slice(-3), eo = er.filter(hrOver);
  if (eo.length >= 2) { pts++; why.push(`HR ${eo.length} dari ${er.length} easy run terakhir di atas batas easy.`); }
  const a = weekAct(w), b = weekAct(w - 1), c = weekLd(w), q = weekLd(w - 1);
  if (b > 0 && a > b * 1.1 && a - b >= 2) { pts++; why.push(`Km lari minggu ini (${nk(a)}) naik lebih dari 10% dari minggu lalu (${nk(b)}).`); }
  if (q > 0 && c > q * 1.3) { pts++; why.push('Beban latihan (RPE × menit) naik lebih dari 30% dari minggu lalu.'); }
  const late = S.filter(s => pend(s) && ed(s) < t && km(s) > 0);
  if (late.length >= 2) why.push(`${late.length} sesi lari tertunda. Jangan dikejar sekaligus: lanjut dari sesi berikutnya dan buang easy run yang terlewat.`);
  if (!why.length) why.push('Tidak ada tanda kelelahan di sesi terakhir.');
  const lv = pain ? 3 : Math.min(pts, 3);
  const head = pain ? '🔴 Prioritaskan pemulihan' : ['🟢 Sesuai plan', '🟡 Pantau, plan tidak perlu diubah', '🟡 Turunkan intensitas sesi berikutnya', '🟠 Kurangi beban dan tambah istirahat'][lv];
  const n = sorted().find(s => pend(s) && ed(s) >= t && s.t !== 'RACE DAY');
  let act = '';
  if (n) {
    const ti = esc(n.t) + ' (' + fmt(ed(n)) + ')', k = km(n), kind = ty(n), qual = /Run 1/.test(n.t) && !isEasy(n);
    if (pain) act = `Skip atau ganti ${ti} dengan jalan santai atau istirahat. Nyeri tajam: skip; konsultasikan bila berlanjut.`;
    else if (lv >= 2) {
      act = kind === 'st' ? `${ti}: kurangi 1 set atau turunkan beban ±10%.`
        : kind === 'cy' ? `${ti}: skip bila kaki berat.`
        : qual ? `${ti}: ganti jadi easy run ±${nk(k)} km tanpa interval, HR di bawah ${easyLim()}.`
        : `${ti}: pendekkan ±20% jadi ±${nk(Math.max(3, Math.round(k * .8)))} km, tetap easy.`;
      if (lv >= 3) act += ' Tambahkan satu hari istirahat penuh minggu ini.';
    } else if (lv === 1) act = `${ti}: jalankan sesuai plan, tapi turunkan ke easy bila terasa berat di awal.`;
    else act = `${ti}: lanjut sesuai plan.`;
  }
  return `<h2>Saran penyesuaian</h2><div class="card adv"><b>${head}</b><ul>${why.map(x => `<li>${x}</li>`).join('')}</ul>${act ? `<p class="nx">${act}</p>` : ''}<small>Saran otomatis dari catatan Anda, bukan pengganti dokter atau pelatih. Keputusan tetap di Anda.</small></div>`;
}

function recCard() {
  const R = sorted().filter(s => st.done[s.d] && st.log[s.d] && !isCy(s) && st.log[s.d].km > 0);
  const best = (a, f) => a.reduce((m, s) => !m || f(s) > f(m) ? s : m, null), I = [];
  const lg = s => st.log[s.d], pcs = s => pc(lg(s).min * 60 / lg(s).km) + '/km';
  const far = best(R, s => lg(s).km);
  if (far) I.push(['Lari terjauh', nk(lg(far).km) + ' km', fmt(ed(far))]);
  [5, 10, 15].forEach(k => {
    const b = best(R.filter(s => lg(s).km >= k && lg(s).min > 0), s => -(lg(s).min / lg(s).km));
    if (b) I.push(['Pace tercepat (≥ ' + k + ' km)', pcs(b), nk(lg(b).km) + ' km · ' + fmt(ed(b))]);
  });
  const weeks = [...new Set(S.map(s => s.w))];
  const wk = best(weeks.filter(x => weekAct(x) > 0), x => weekAct(x));
  if (wk) I.push(['Km lari mingguan tertinggi', nk(weekAct(wk)) + ' km', 'Minggu ' + wk]);
  const wl = best(weeks.filter(x => weekLd(x) > 0), x => weekLd(x));
  if (wl) I.push(['Beban latihan tertinggi', String(Math.round(weekLd(wl))), 'Minggu ' + wl]);
  const cyc = best(S.filter(s => st.done[s.d] && ck(s) > 0), s => ck(s));
  if (cyc) I.push(['Cycling terjauh', nk(ck(cyc)) + ' km', fmt(ed(cyc))]);
  const mx = {};
  S.filter(s => st.done[s.d] && st.log[s.d] && st.log[s.d].wt).forEach(s => Object.keys(lg(s).wt).forEach(n => { if (!mx[n] || lg(s).wt[n] > mx[n].v) mx[n] = { v: lg(s).wt[n], s }; }));
  Object.keys(mx).forEach(n => I.push(['Beban: ' + n, nk(mx[n].v) + ' kg', fmt(ed(mx[n].s))]));
  if (!I.length) return '<p style="color:var(--mu)">Rekor muncul setelah Anda mencatat sesi lengkap dengan jarak, durasi, atau beban.</p>';
  return `<table>${I.map(r => `<tr><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td><small style="color:var(--mu)">${esc(r[2])}</small></td></tr>`).join('')}</table><small style="color:var(--mu);display:block;margin-top:6px">Dihitung dari sesi yang sudah dicatat. Pace tercepat hanya dari sesi dengan jarak dan durasi terisi.</small>`;
}

function sumCanvas(w) {
  const W = 1080, H = 1350, cv = document.createElement('canvas'), c = cv.getContext('2d'), FN = 'system-ui,-apple-system,"Segoe UI",sans-serif';
  cv.width = W; cv.height = H;
  const T = (t, x, y, sz, col, wt) => { c.font = (wt || 400) + ' ' + sz + 'px ' + FN; c.fillStyle = col; c.textAlign = 'left'; c.fillText(t, x, y); };
  const rr = (x, y, bw, bh, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + bw, y, x + bw, y + bh, r); c.arcTo(x + bw, y + bh, x, y + bh, r); c.arcTo(x, y + bh, x, y, r); c.arcTo(x, y, x + bw, y, r); c.closePath(); };
  const box = (x, y, lab, val, sub, col) => { rr(x, y, 306, 170, 24); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#e5e7eb'; c.lineWidth = 2; c.stroke(); T(lab, x + 28, y + 46, 24, '#6b7280', 500); T(val, x + 28, y + 108, 50, col || '#1b1f24', 700); if (sub) T(sub, x + 28, y + 148, 22, '#6b7280'); };
  const ss = S.filter(s => s.w === w), dn = ss.filter(s => st.done[s.d]), sk = ss.filter(s => st.skip[s.d]);
  const plan = ss.reduce((a, s) => a + km(s), 0), act = weekAct(w), cyk = weekCy(w), cyp = weekCyPlan(w);
  const runs = dn.filter(s => !isCy(s) && st.log[s.d] && st.log[s.d].km && st.log[s.d].min);
  const tk = runs.reduce((a, s) => a + st.log[s.d].km, 0), tm = runs.reduce((a, s) => a + st.log[s.d].min, 0);
  const rp = dn.map(s => st.log[s.d] && st.log[s.d].rpe).filter(Boolean), nt = dn.map(s => st.log[s.d] && st.log[s.d].note).filter(Boolean);
  const lr = ss.find(s => /Run 3|RACE/.test(s.t)), ld0 = weekLd(w);
  c.fillStyle = '#f6f7f9'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#16a34a'; c.fillRect(0, 0, W, 230);
  T('21km at 21st birthday', 60, 100, 56, '#fff', 700);
  T('Ringkasan Minggu ' + w + ' · ' + ss[0].ph, 60, 160, 34, '#dcfce7', 500);
  const left = Math.round((dt(DATA.race) - dt(today())) / 864e5);
  T(left > 0 ? left + ' hari lagi ke race' : 'Race day', 60, 202, 26, '#dcfce7');
  box(60, 260, 'Lari', nk(act) + ' km', 'plan ' + nk(plan) + ' km', '#16a34a');
  box(387, 260, 'Cycling', nk(cyk) + ' km', cyp ? 'plan ' + nk(cyp) + ' km' : 'tanpa target', '#0d9488');
  box(714, 260, 'Sesi', dn.length + '/' + ss.length, sk.length ? sk.length + ' skip' : 'selesai');
  box(60, 455, 'Long run', lr && st.done[lr.d] ? nk(ak(lr)) + ' km' : '–', 'long run minggu ini');
  box(387, 455, 'Pace rata-rata', tk && tm ? pc(tm * 60 / tk) + '/km' : '–', 'sesi lari tercatat');
  box(714, 455, 'Beban', ld0 ? String(Math.round(ld0)) : '–', rp.length ? 'RPE rata-rata ' + nk(rp.reduce((a, b) => a + b, 0) / rp.length) : 'RPE × menit');
  const weeks = [...new Set(S.map(s => s.w))], wp = weeks.map(x => S.filter(s => s.w === x).reduce((a, s) => a + km(s), 0)), wa = weeks.map(x => weekAct(x)), wc = weeks.map(x => weekCy(x));
  const x0 = 100, x1 = 1020, yt = 760, yb = 1090, mx = Math.max(...wp, ...wa.map((v, i) => v + wc[i]), 1) * 1.1, bwk = (x1 - x0) / weeks.length, yy = v => yb - (yb - yt) * v / mx;
  T('Km mingguan', 60, 720, 30, '#1b1f24', 700);
  [0, .5, 1].forEach(f => {
    const v = mx / 1.1 * f; c.strokeStyle = '#e5e7eb'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, yy(v)); c.lineTo(x1, yy(v)); c.stroke();
    c.textAlign = 'right'; c.font = '20px ' + FN; c.fillStyle = '#6b7280'; c.fillText(String(Math.round(v)), x0 - 10, yy(v) + 7);
  });
  weeks.forEach((x, i) => {
    const bx = x0 + bwk * i;
    if (x === w) { c.fillStyle = 'rgba(22,163,74,.10)'; c.fillRect(bx, yt - 10, bwk, yb - yt + 50); }
    c.fillStyle = '#d1d5db'; c.fillRect(bx + bwk * .12, yy(wp[i]), bwk * .34, yb - yy(wp[i]));
    c.fillStyle = '#16a34a'; c.fillRect(bx + bwk * .54, yy(wa[i]), bwk * .34, yb - yy(wa[i]));
    if (wc[i] > 0) { c.fillStyle = '#0d9488'; c.fillRect(bx + bwk * .54, yy(wa[i] + wc[i]), bwk * .34, yy(wa[i]) - yy(wa[i] + wc[i])); }
    c.textAlign = 'center'; c.font = (x === w ? '700 ' : '400 ') + '20px ' + FN; c.fillStyle = x === w ? '#16a34a' : '#6b7280'; c.fillText(String(x), bx + bwk / 2, yb + 30);
  });
  [['#d1d5db', 'Plan'], ['#16a34a', 'Lari'], ['#0d9488', 'Cycling']].forEach((q, i) => { c.fillStyle = q[0]; c.fillRect(100 + i * 170, 1135, 22, 22); T(q[1], 132 + i * 170, 1153, 22, '#6b7280'); });
  T('Catatan', 60, 1215, 28, '#1b1f24', 700);
  c.font = '400 24px ' + FN; c.fillStyle = '#6b7280'; c.textAlign = 'left';
  const lines = []; let cur = '';
  for (const wd of (nt.length ? nt.join('; ') : 'Tidak ada catatan minggu ini.').split(' ')) { const tt = cur ? cur + ' ' + wd : wd; if (c.measureText(tt).width > 960 && cur) { lines.push(cur); cur = wd; } else cur = tt; }
  if (cur) lines.push(cur);
  lines.slice(0, 2).forEach((ln, i) => c.fillText(i === 1 && lines.length > 2 ? ln + '…' : ln, 60, 1255 + i * 34));
  T('HM Tracker v' + VER + ' · ' + fmt(today()), 60, 1325, 22, '#9ca3af');
  return cv;
}

function pdfFromJpeg(bytes, w, h) {
  const enc = new TextEncoder(), parts = [], off = []; let len = 0;
  const push = p => { const b = typeof p === 'string' ? enc.encode(p) : p; parts.push(b); len += b.length; };
  const obj = (n, body) => { off[n] = len; push(n + ' 0 obj\n' + body + '\nendobj\n'); };
  const PW = 595, PH = Math.round(595 * h / w), cs = 'q ' + PW + ' 0 0 ' + PH + ' 0 0 cm /Im0 Do Q';
  push('%PDF-1.4\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>');
  obj(4, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream');
  off[5] = len;
  push('5 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + w + ' /Height ' + h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bytes.length + ' >>\nstream\n');
  push(bytes); push('\nendstream\nendobj\n');
  const x = len;
  push('xref\n0 6\n0000000000 65535 f \n' + [1, 2, 3, 4, 5].map(n => String(off[n]).padStart(10, '0') + ' 00000 n \n').join(''));
  push('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF');
  return new Blob(parts, { type: 'application/pdf' });
}

function expSum(kind) {
  const w = +$('#wsel').value, cv = sumCanvas(w), nm = 'hm-minggu-' + w + '-' + today();
  if (kind === 'pdf') {
    const bin = atob(cv.toDataURL('image/jpeg', .92).split(',')[1]), by = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) by[i] = bin.charCodeAt(i);
    return dl(nm + '.pdf', pdfFromJpeg(by, cv.width, cv.height), 'application/pdf');
  }
  cv.toBlob(b => {
    if (!b) return alert('Gagal membuat gambar.');
    let f; try { f = new File([b], nm + '.png', { type: 'image/png' }); } catch (e) {}
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'Ringkasan minggu ' + w }).catch(err => { if (!err || err.name !== 'AbortError') dl(nm + '.png', b, 'image/png'); });
    else dl(nm + '.png', b, 'image/png');
  }, 'image/png');
}

function renderProg() {"""

CHANGE_M = r"""if (e.target.id === 'fileM') {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { try { mergeBak(JSON.parse(r.result)); } catch (x) { alert('File backup tidak valid.'); } };
    r.readAsText(f); return;
  }
  if (e.target.id !== 'file' || !e.target.files[0]) return;"""

edit('app.js', [
    ("const VER = '1.4.4';", "const VER = '1.4.5';", 1),

    # fungsi-fungsi baru
    ("function renderProg() {", FN_ALL, 1),

    # kartu saran di tab Hari ini
    ("${banner()}${weekCard()}${warns()}", "${banner()}${weekCard()}${warns()}${advice()}", 1),

    # kartu rekor di tab Progres
    ("<h2>Proyeksi waktu race</h2>",
     '<h2>Rekor pribadi</h2><div class="card">${recCard()}</div><h2>Proyeksi waktu race</h2>', 1),

    # tombol ekspor di ringkasan mingguan
    ('<button class="btn" data-wk>📤 Bagikan / salin</button>',
     '<button class="btn" data-wk>📤 Bagikan / salin</button><button class="btn sm" data-img>🖼 PNG</button><button class="btn sm" data-pdf>📄 PDF</button>', 1),
    ("if (g('data-wk')) return shareWk();",
     "if (g('data-wk')) return shareWk();\n  if (g('data-img')) return expSum('png');\n  if (g('data-pdf')) return expSum('pdf');", 1),

    # gabungkan backup di tab Info
    ('<button class="btn sm" id="imp">⬆ Pulihkan backup</button>',
     '<button class="btn sm" id="imp">⬆ Pulihkan backup</button><button class="btn sm" id="impm">⇄ Gabungkan backup</button>', 1),
    ('<input type="file" id="file" accept=".json" hidden>',
     '<input type="file" id="file" accept=".json" hidden><input type="file" id="fileM" accept=".json" hidden>', 1),
    ("if (e.target.id === 'imp') return $('#file').click();",
     "if (e.target.id === 'imp') return $('#file').click();\n  if (e.target.id === 'impm') return $('#fileM').click();", 1),
    ("if (e.target.id !== 'file' || !e.target.files[0]) return;", CHANGE_M, 1),
])

with io.open('extra.css', 'a', encoding='utf-8') as f:
    f.write("\n.adv ul{padding-left:20px;margin:8px 0}.adv li{margin-bottom:4px;font-size:14px}"
            ".adv .nx{border-top:1px solid var(--bd);padding-top:8px;margin-top:6px}"
            ".adv small{display:block;color:var(--mu);font-size:12px;margin-top:8px}\n")
print('OK extra.css')

edit('sw.js', [("'hm-v1.4.4'", "'hm-v1.4.5'", 1)])
print('Selesai. Buka ulang app (versi 1.4.5).')