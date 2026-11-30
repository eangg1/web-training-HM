(() => {
const VER = '1.4.5';
const $ = s => document.querySelector(s), KEY = 'hm-tracker-v1';
const S = DATA.sessions, ORIG = JSON.parse(JSON.stringify(S));
const norm = o => Object.assign({ done: {}, mode: 'adj', edits: {}, log: {}, skip: {}, move: {}, lastBak: 0, lt: [], zn: {}, undo: null }, o);
let st = norm({});
try { st = norm(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const applyEdits = () => {
  S.forEach((x, i) => Object.assign(x, ORIG[i]));
  Object.keys(st.edits || {}).forEach(d => { const x = S.find(y => y.d === d); if (x) Object.assign(x, st.edits[d]); });
};
applyEdits();
const dl = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
const show = () => { if (!$('#dlg').open) $('#dlg').showModal(); };

const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dt = s => new Date(s + 'T00:00:00');
const today = () => iso(new Date());
const fmt = s => dt(s).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
const km = s => st.mode === 'adj' ? s.ka : s.ko;
const txt = s => st.mode === 'adj' ? s.pa : s.po;
const nk = n => (Math.round(n * 10) / 10).toString().replace('.', ',');
const isRam = w => w >= 11 && w <= 15;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ed = s => st.move[s.d] || s.d;
const pend = s => !st.done[s.d] && !st.skip[s.d];
const sorted = () => S.slice().sort((a, b) => ed(a) < ed(b) ? -1 : ed(a) > ed(b) ? 1 : 0);
const pc = sec => { const r = Math.round(sec); return Math.floor(r / 60) + ':' + pad(r % 60); };
const isCy = s => /Cycling/.test(s.t);
const ak = s => { if (isCy(s)) return 0; const l = st.log[s.d]; return l && l.km ? l.km : km(s); };
const ck = s => { if (!isCy(s)) return 0; const l = st.log[s.d]; return l && l.km ? l.km : 0; };
const target = s => (/Run 2/.test(s.t) || /Long run/.test(s.t)) && !/race pace/.test(txt(s)) ? [475, 535] : null;
const easyLim = () => parseInt(((st.zn[0] || DATA.zones[0])[1].match(/\d+/) || [163])[0]);
const isEasy = s => !!target(s) || (/Run 1/.test(s.t) && /easy/.test(txt(s)) && !/Z[345]|race pace/.test(txt(s)));
const hrOver = s => { const l = st.log[s.d]; return !!(l && l.hr && isEasy(s) && l.hr >= easyLim()); };

function logInfo(s) {
  const l = st.log[s.d]; if (!l) return '';
  const p = [];
  if (l.km) p.push(nk(l.km) + ' km');
  if (l.min) p.push(Math.round(l.min) + ' mnt');
  if (l.km && l.min && isCy(s)) p.push(nk(l.km / l.min * 60) + ' km/jam');
  else if (l.km && l.min) {
    const sec = l.min * 60 / l.km, tg = target(s);
    p.push(pc(sec) + '/km' + (tg ? (sec < tg[0] ? ' (lebih cepat dari target)' : sec > tg[1] ? ' (lebih lambat dari target)' : ' (sesuai target)') : ''));
  }
  if (l.hr) p.push('HR ' + l.hr);
  if (l.rpe) p.push('RPE ' + l.rpe);
  if (l.sleep) p.push(l.sleep + ' jam tidur');
  if (l.fast) p.push('puasa');
  if (l.wt && Object.keys(l.wt).length) p.push('beban ' + Object.keys(l.wt).length + ' gerakan');
  if (hrOver(s)) p.push('⚠ di atas zona easy');
  if (isCy(s) && l.hr && l.hr >= 150) p.push('⚠ di atas batas cycling easy (±150)');
  if (l.note) p.push('“' + esc(l.note) + '”');
  return p.join(' · ');
}

const act = s => { const d = s.d; return st.done[d]
  ? `<button class="btn" data-lg="${d}">Edit catatan</button><button class="btn sm" data-un="${d}">Batalkan selesai</button>`
  : `<button class="btn" data-lg="${d}">✓ Selesai & catat</button><button class="btn sm" data-sk="${d}">Skip</button><button class="btn sm" data-mv="${d}">Pindah tanggal</button>`
    + (st.skip[d] || st.move[d] ? `<button class="btn sm" data-un="${d}">Kembalikan</button>` : ''); };

const ty = s => /Strength/.test(s.t) ? 'st' : /Cycling/.test(s.t) ? 'cy' : /Long run|RACE/.test(s.t) ? 'lr' : 'rn';
const tyName = s => ({ st: 'Strength', lr: /RACE/.test(s.t) ? 'Race' : 'Long run', rn: 'Lari', cy: 'Cycling' })[ty(s)];

function row(s) {
  const k = km(s), d = st.done[s.d], sk = st.skip[s.d], mv = st.move[s.d], li = d ? logInfo(s) : '';
  return `<div class="row ty-${ty(s)} ${d ? 'done' : sk ? 'skip' : ''}" data-s="${s.d}">
    <div class="chk">${d ? '✓' : sk ? '–' : mv ? '⇄' : ''}</div>
    <div class="t"><b>${esc(s.t)}${k ? ' · ' + nk(k) + ' km' : ''}</b>
    <small>${fmt(ed(s))}${mv ? ' (dipindah)' : ''}${sk ? ' · dilewati' : ''} · ${esc(txt(s))}</small>${li ? `<small class="lg">${li}</small>` : ''}</div>
    <button class="ed" data-e="${s.d}" aria-label="Edit sesi">✎</button></div>`;
}

function stats() {
  const n = S.filter(s => st.done[s.d]).length, sk = S.filter(s => st.skip[s.d]).length, tot = S.length - sk;
  return { n, sk, tot, pct: tot ? Math.round(n / tot * 100) : 100 };
}

const cw = () => (sorted().find(s => pend(s) && ed(s) >= today()) || S[S.length - 1]).w;
const cyTarget = s => { const m = isCy(s) && txt(s).match(/\(±(\d+)/); return m ? +m[1] : 0; };
const weekCyPlan = w => S.filter(s => s.w === w).reduce((a, s) => a + cyTarget(s), 0);
const ld = s => { const l = st.log[s.d]; return st.done[s.d] && l && l.rpe && l.min ? l.rpe * l.min : 0; };
const weekLd = w => S.filter(s => s.w === w).reduce((a, s) => a + ld(s), 0);
const hms = v => { const a = v.split(':').map(Number); return a.length === 3 ? a[0] * 3600 + a[1] * 60 + a[2] : a[0] * 3600 + a[1] * 60; };
const fh = sec => { const r = Math.round(sec); return Math.floor(r / 3600) + ':' + pad(Math.floor(r % 3600 / 60)) + ':' + pad(r % 60); };
const weekCy = w => S.filter(s => s.w === w && st.done[s.d]).reduce((a, s) => a + ck(s), 0);
const weekAct = w => S.filter(s => s.w === w && st.done[s.d]).reduce((a, s) => a + ak(s), 0);

const weekCard = () => {
  const w = cw(), ss = S.filter(s => s.w === w), p = ss.reduce((a, s) => a + km(s), 0), a = weekAct(w);
  const left = ss.filter(pend).length, d = ss.filter(s => st.done[s.d]).length, c = weekCy(w), cp = weekCyPlan(w),
    cs = ss.filter(s => isCy(s) && st.done[s.d]).length, cl = ss.filter(s => isCy(s) && pend(s)).length;
  return `<h2>Minggu ${w} · ${ss[0].ph}</h2><div class="card"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><b>🏃 ${nk(a)} / ${nk(p)} km</b><span style="color:var(--mu)">${d} selesai · ${left} tersisa</span></div><div class="bar"><i style="width:${p ? Math.min(100, Math.round(a / p * 100)) : 0}%"></i></div>${ss.some(isCy) ? `<div style="display:flex;justify-content:space-between;margin:14px 0 8px"><b>🚴 ${cp ? nk(c) + ' / ' + nk(cp) : nk(c)} km</b><span style="color:var(--mu)">${cs} selesai · ${cl} tersisa</span></div><div class="bar cy"><i style="width:${cp ? Math.min(100, Math.round(c / cp * 100)) : 0}%"></i></div>` : ''}<div class="split"><b>Total ${nk(a + c)} km</b></div></div>`;
};

const warns = () => {
  const w = cw(), m = [], a = weekAct(w), b = weekAct(w - 1);
  if (b > 0 && a > b * 1.1 && a - b >= 2) m.push(`Km minggu ini (${nk(a)}) sudah ${Math.round((a / b - 1) * 100)}% di atas minggu lalu (${nk(b)}). Kenaikan di atas ±10% per minggu menambah risiko cedera.`);
  const lr = S.filter(s => /Run 3/.test(s.t) && st.done[s.d] && st.log[s.d] && st.log[s.d].km);
  if (lr.length > 1) {
    const z = lr[lr.length - 1], x = st.log[z.d].km, y = st.log[lr[lr.length - 2].d].km;
    if (z.w >= w - 1 && x - y > 3) m.push(`Long run terakhir (${nk(x)} km) naik ${nk(x - y)} km dari sebelumnya. Pertimbangkan jangan menambah lagi minggu depan.`);
  }
  const rec = S.filter(s => st.done[s.d] && st.log[s.d] && st.log[s.d].note).slice(-3);
  if (rec.some(s => /nyeri|sakit|cedera|pincang|ngilu/i.test(st.log[s.d].note))) m.push('Ada catatan nyeri di sesi terakhir. Sesuai panduan: nyeri tajam, skip sesi; konsultasikan bila berlanjut.');
  const rr = S.filter(s => st.done[s.d] && st.log[s.d] && st.log[s.d].rpe).slice(-2);
  if (rr.length === 2 && rr.every(s => st.log[s.d].rpe >= 8)) m.push('RPE ≥ 8 di dua sesi berturut-turut. Pertimbangkan sesi berikutnya lebih santai atau tambah istirahat.');
  const sl = S.filter(s => st.done[s.d] && st.log[s.d] && st.log[s.d].sleep).slice(-2);
  if (sl.length === 2 && sl.every(s => st.log[s.d].sleep < 6)) m.push('Tidur kurang dari 6 jam di dua sesi terakhir. Jangan paksa sesi berat.');
  const er = S.filter(s => st.done[s.d] && st.log[s.d] && st.log[s.d].hr && isEasy(s)).slice(-3), eo = er.filter(hrOver);
  if (eo.length >= 2) m.push(`${eo.length} dari ${er.length} easy run terakhir memiliki HR rata-rata di atas batas easy (${easyLim() - 1} bpm). Perlambat atau selingi jalan.${eo.some(s => st.log[s.d].fast) ? ' Sebagian saat puasa, saat HR memang bisa naik ±5–10 bpm.' : ''}`);
  return m.map(t => `<div class="warn">⚠️ ${t}</div>`).join('');
};

const banner = () => {
  if (!Object.keys(st.log).length && !Object.keys(st.done).length) return '';
  const age = (Date.now() - (st.lastBak || 0)) / 864e5;
  return age > 7 ? `<div class="warn">💾 ${st.lastBak ? 'Backup terakhir ' + Math.floor(age) + ' hari lalu.' : 'Belum pernah backup.'} Data hanya tersimpan di browser ini.<button class="btn sm" data-bak>Backup / bagikan sekarang</button></div>` : '';
};

function bak() {
  st.lastBak = Date.now(); save();
  dl('hm-backup-' + today() + '.json', JSON.stringify(st), 'application/json'); render();
}
function shareBak() {
  const json = JSON.stringify(Object.assign({}, st, { lastBak: Date.now() })), name = 'hm-backup-' + today() + '.json';
  const fail = () => { alert('Menu bagikan tidak tersedia; file diunduh.'); bak(); };
  let f; try { f = new File([json], name, { type: 'application/json' }); } catch (e) { return fail(); }
  if (!(navigator.share && navigator.canShare && navigator.canShare({ files: [f] }))) return fail();
  navigator.share({ files: [f], title: 'HM Tracker backup' })
    .then(() => { st.lastBak = Date.now(); save(); render(); })
    .catch(err => { if (!err || err.name !== 'AbortError') fail(); });
}

function csv() {
  const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const rows = [['tanggal', 'tanggal_plan', 'minggu', 'fase', 'sesi', 'status', 'km_plan', 'km_aktual', 'durasi_mnt', 'pace_per_km', 'hr_rata2', 'rpe', 'tidur_jam', 'puasa', 'catatan']];
  sorted().forEach(s => {
    const l = st.log[s.d] || {}, sec = l.km && l.min ? l.min * 60 / l.km : 0;
    rows.push([ed(s), s.d, s.w, s.ph, s.t, st.done[s.d] ? 'selesai' : st.skip[s.d] ? 'dilewati' : st.move[s.d] ? 'dipindah' : 'belum', km(s), st.done[s.d] ? (isCy(s) ? ck(s) : ak(s)) : '', l.min || '', sec ? pc(sec) : '', l.hr || '', l.rpe || '', l.sleep || '', l.fast ? 'ya' : (st.done[s.d] ? 'tidak' : ''), l.note || '']);
  });
  dl('hm-riwayat.csv', '\ufeff' + rows.map(r => r.map(q).join(',')).join('\r\n'), 'text/csv');
}

function openIcs() {
  $('#dlg').innerHTML = `<h3>Ekspor ke kalender</h3><p style="color:var(--mu);font-size:14px;margin-bottom:10px">Memuat sesi yang belum selesai dan tidak dilewati, sesuai tanggal terbaru, dengan pengingat 30 menit sebelumnya. Ekspor ulang bila jadwal berubah (impor ulang bisa menggandakan event; hapus yang lama dulu).</p>
    <div class="g2"><label>Jam biasa<input id="i1" type="time" value="06:00"></label><label>Jam saat Ramadan<input id="i2" type="time" value="20:00"></label></div>
    <label class="ck"><input id="i3" type="checkbox" checked> Tambah pengingat backup mingguan</label>
    <div class="g2"><label>Hari backup<select id="i4"><option value="1">Senin</option><option value="2">Selasa</option><option value="3">Rabu</option><option value="4">Kamis</option><option value="5">Jumat</option><option value="6">Sabtu</option><option value="0" selected>Minggu</option></select></label><label>Jam backup<input id="i5" type="time" value="20:00"></label></div>
    <div class="acts" style="margin-top:10px"><button class="btn" data-ics>Unduh .ics</button><button class="btn sm" data-cl>Batal</button></div>`;
  show();
}
function ics() {
  const t1 = $('#i1').value || '06:00', t2 = $('#i2').value || '20:00', stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const e = s => s.replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&').replace(/\n/g, '\\n');
  const f = x => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HM Tracker//ID', 'CALSCALE:GREGORIAN'];
  sorted().filter(pend).forEach(s => {
    const d = ed(s), ram = d >= DATA.ramadan && d < DATA.lebaran, [h, m] = (ram ? t2 : t1).split(':').map(Number);
    const a = dt(d); a.setHours(h, m); const b = new Date(a.getTime() + (isCy(s) ? (s.mn || 35) : Math.max(45, Math.round(km(s) * 8.5))) * 6e4);
    L.push('BEGIN:VEVENT', `UID:hm-${s.d}@hm-tracker`, `DTSTAMP:${stamp}`, `DTSTART:${f(a)}`, `DTEND:${f(b)}`,
      'SUMMARY:' + e((isCy(s) ? '🚴 ' : km(s) ? '🏃 ' : '🏋️ ') + s.t + (km(s) ? ' · ' + nk(km(s)) + ' km' : '')), 'DESCRIPTION:' + e(txt(s)),
      'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:Latihan', 'END:VALARM', 'END:VEVENT');
  });
  if ($('#i3').checked) {
    const dow = +$('#i4').value, [h, m] = ($('#i5').value || '20:00').split(':').map(Number), a = dt(today());
    while (a.getDay() !== dow) a.setDate(a.getDate() + 1);
    a.setHours(h, m);
    L.push('BEGIN:VEVENT', 'UID:hm-backup@hm-tracker', `DTSTAMP:${stamp}`, `DTSTART:${f(a)}`, `DTEND:${f(new Date(a.getTime() + 15 * 6e4))}`,
      `RRULE:FREQ=WEEKLY;UNTIL=${DATA.race.replace(/-/g, '')}T235959`, 'SUMMARY:' + e('💾 Backup HM Tracker'),
      'DESCRIPTION:' + e('Buka HM Tracker, tab Info, tekan Backup lalu simpan atau bagikan file-nya.'),
      'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Backup', 'END:VALARM', 'END:VEVENT');
  }
  L.push('END:VCALENDAR'); dl('hm-plan.ics', L.join('\r\n'), 'text/calendar'); $('#dlg').close();
}

function proj() {
  const c = S.filter(s => st.done[s.d] && st.log[s.d] && st.log[s.d].km >= 8 && st.log[s.d].min > 0 && !isCy(s));
  if (!c.length) return '<p style="color:var(--mu)">Catat sesi ≥ 8 km (jarak dan durasi) untuk melihat proyeksi.</p>';
  const q = c.filter(s => /race pace|Z4/.test(txt(s))), s = (q.length ? q : c).slice(-1)[0], l = st.log[s.d];
  const T = l.min * 60 * Math.pow(21.1 / l.km, 1.06), h = sec => { const r = Math.round(sec); return Math.floor(r / 3600) + ':' + pad(Math.floor(r % 3600 / 60)) + ':' + pad(r % 60); };
  const v = T <= 9360 ? 'sesuai atau lebih baik dari target 2:30–2:36' : T <= 9600 ? 'mendekati rentang cadangan 2:36–2:40' : 'di atas target; masih ada waktu, pantau tren';
  return `<b style="font-size:28px;color:var(--ac)">${h(T)}</b><p style="margin:4px 0 8px">${v}</p>
    <small style="color:var(--mu)">Dihitung (rumus Riegel) dari ${esc(s.t)}, ${fmt(ed(s))}, ${nk(l.km)} km. Perkiraan kasar: pemanasan, sesi easy, dan Ramadan membuat angkanya cenderung lebih lambat dari kemampuan sebenarnya. Lihat tren, bukan satu angka.</small>`;
}

const isRamD = d => d >= DATA.ramadan && d < DATA.lebaran;
const ps = s => { const [m, x] = s.split(':').map(Number); return m * 60 + x; };

function fastCmp() {
  const g = f => {
    const r = S.filter(s => st.done[s.d] && target(s) && st.log[s.d] && st.log[s.d].km && st.log[s.d].min && !!st.log[s.d].fast === f);
    if (!r.length) return null;
    const K = r.reduce((a, s) => a + st.log[s.d].km, 0), M = r.reduce((a, s) => a + st.log[s.d].min, 0);
    const av = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : '–';
    return { n: r.length, pace: pc(M * 60 / K), hr: av(r.map(s => st.log[s.d].hr).filter(Boolean)), rpe: av(r.map(s => st.log[s.d].rpe).filter(Boolean)) };
  };
  const a = g(true), b = g(false);
  if (!a || !b) return '<p style="color:var(--mu)">Belum ada pembanding. Hanya easy run dan long run yang dibandingkan. Centang "Sedang puasa" di catatan sesi.</p>';
  const r = (n, x) => `<tr><td>${n}</td><td>${x.n}</td><td>${x.pace}/km</td><td>${x.hr}</td><td>${x.rpe}</td></tr>`;
  return `<table><tr><th></th><th>Sesi</th><th>Pace</th><th>HR</th><th>RPE</th></tr>${r('Puasa', a)}${r('Tidak puasa', b)}</table>`;
}

function ltCard() {
  const A = st.lt;
  let h = '<h2>Tes LT</h2><div class="card">';
  if (!A.length) h += '<p style="color:var(--mu);margin-bottom:12px">Re-test LT selama Ramadan dibatalkan (tidak akurat saat puasa). Jika Anda tes lagi nanti, catat hasilnya di sini untuk dibandingkan dengan tes sebelumnya.</p>';
  A.forEach((t, i) => {
    const pv = A[i - 1], dh = pv ? t.hr - pv.hr : 0, df = pv ? ps(t.pace) - ps(pv.pace) : 0;
    h += `<div class="row" style="cursor:default"><div class="t"><b>HR ${t.hr} · ${t.pace}/km</b><small>${fmt(t.d)}${pv ? ` · vs tes sebelumnya: HR ${dh > 0 ? '+' : ''}${dh} bpm, pace ${df === 0 ? 'sama' : Math.abs(df) + ' dtk/km ' + (df < 0 ? 'lebih cepat' : 'lebih lambat')}` : ''}${t.note ? ' · ' + esc(t.note) : ''}</small></div><button class="ed" data-ltd="${i}" aria-label="Hapus">✕</button></div>`;
  });
  return h + `<div class="acts" style="margin-top:10px"><button class="btn sm" data-lt>+ Catat hasil tes</button><button class="btn sm" data-zn>Perbarui zona Z4</button></div>
    <p style="color:var(--mu);font-size:12px;margin-top:8px">Zona tidak berubah otomatis; Anda yang memutuskan nilai barunya.</p></div>`;
}
function openLt() {
  $('#dlg').innerHTML = `<h3>Hasil tes LT</h3><label>Tanggal<input id="t0" type="date" value="${today()}"></label>
    <div class="g2"><label>HR LT (bpm)<input id="t1" type="number" inputmode="numeric"></label><label>Pace LT (m:ss/km)<input id="t2" placeholder="6:55" inputmode="numeric"></label></div>
    <label>Catatan<textarea id="t3" rows="2"></textarea></label>
    <div class="acts"><button class="btn" data-lts>Simpan</button><button class="btn sm" data-cl>Batal</button></div>`; show();
}
function saveLt() {
  const d = $('#t0').value, hr = parseInt($('#t1').value), pace = $('#t2').value.trim();
  if (!d || !hr || !/^\d{1,2}:\d{2}$/.test(pace)) return alert('Isi tanggal, HR, dan pace (format m:ss, mis. 6:55).');
  st.lt.push({ d, hr, pace, note: $('#t3').value.trim() }); st.lt.sort((a, b) => a.d < b.d ? -1 : 1); done();
}
function openZn() {
  const z = st.zn[3] || DATA.zones[3], L = st.lt[st.lt.length - 1];
  $('#dlg').innerHTML = `<h3>Zona Z4 Tempo/Threshold</h3><p style="color:var(--mu);font-size:14px;margin-bottom:10px">${L ? `Tes terakhir: HR ${L.hr}, pace ${L.pace}/km.` : 'Belum ada hasil tes.'} Isi nilai baru sesuai keputusan Anda. Zona lain diubah lewat data.js.</p>
    <div class="g2"><label>HR<input id="z1" value="${esc(z[1])}"></label><label>Pace<input id="z2" value="${esc(z[2])}"></label></div>
    <div class="acts"><button class="btn" data-zns>Simpan</button><button class="btn sm" data-znr>Kembalikan</button><button class="btn sm" data-cl>Batal</button></div>`; show();
}

function weekText(w) {
  const ss = S.filter(s => s.w === w), d = ss.filter(s => st.done[s.d]), sk = ss.filter(s => st.skip[s.d]);
  const p = ss.reduce((a, s) => a + km(s), 0), lr = ss.find(s => /Run 3|RACE/.test(s.t));
  const runs = d.filter(s => !isCy(s) && st.log[s.d] && st.log[s.d].km && st.log[s.d].min);
  const tk = runs.reduce((x, s) => x + st.log[s.d].km, 0), tm = runs.reduce((x, s) => x + st.log[s.d].min, 0);
  const rp = d.map(s => st.log[s.d] && st.log[s.d].rpe).filter(Boolean), nt = d.map(s => st.log[s.d] && st.log[s.d].note).filter(Boolean);
  const L = [`🏃 Minggu ${w} · ${ss[0].ph}`, `Km: ${nk(weekAct(w))} dari ${nk(p)} (plan)`, `Sesi: ${d.length}/${ss.length} selesai${sk.length ? ', ' + sk.length + ' skip' : ''}`];
  if (lr && st.done[lr.d]) L.push(`Long run: ${nk(ak(lr))} km`);
  if (weekCy(w)) L.push(`Cycling: ${nk(weekCy(w))} km`);
  if (weekLd(w)) L.push(`Beban latihan: ${Math.round(weekLd(w))} (RPE × menit)`);
  if (tk && tm) L.push(`Pace rata-rata: ${pc(tm * 60 / tk)}/km`);
  if (rp.length) L.push(`RPE rata-rata: ${nk(rp.reduce((x, y) => x + y, 0) / rp.length)}`);
  if (nt.length) L.push('Catatan: ' + nt.join('; '));
  const left = Math.round((dt(DATA.race) - dt(today())) / 864e5);
  if (left > 0) L.push(`${left} hari lagi ke race`);
  return L.join('\n');
}
const copyTxt = t => (navigator.clipboard ? navigator.clipboard.writeText(t).then(() => alert('Ringkasan disalin.')) : Promise.reject()).catch(() => prompt('Salin teks ini:', t));
function shareWk() {
  const t = weekText(+$('#wsel').value);
  if (navigator.share) navigator.share({ text: t }).catch(err => { if (!err || err.name !== 'AbortError') copyTxt(t); }); else copyTxt(t);
}
const wkCard = weeks => {
  const dw = weeks.filter(w => S.some(s => s.w === w && st.done[s.d])).pop() || cw();
  return `<h2>Ringkasan mingguan</h2><div class="card"><label>Minggu<select id="wsel">${weeks.map(w => `<option value="${w}" ${w === dw ? 'selected' : ''}>Minggu ${w}</option>`).join('')}</select></label>
    <pre id="wpre">${esc(weekText(dw))}</pre><div class="acts"><button class="btn" data-wk>📤 Bagikan / salin</button><button class="btn sm" data-img>🖼 PNG</button><button class="btn sm" data-pdf>📄 PDF</button></div></div>`;
};

const addD = (d, k) => { const x = dt(d); x.setDate(x.getDate() + k); return iso(x); };
function shiftCalc(from, n) {
  const aff = S.filter(s => pend(s) && s.t !== 'RACE DAY' && ed(s) >= from), aset = new Set(aff.map(s => s.d));
  const occ = new Set(S.filter(s => !aset.has(s.d)).map(ed));
  return aff.map(s => { const nd = addD(ed(s), n); return { s, nd, over: nd >= DATA.race, leb: nd === DATA.lebaran, clash: occ.has(nd) && nd < DATA.race }; });
}
function shiftPv() {
  const from = $('#g1').value, n = parseInt($('#g2').value) || 0;
  if (!from || n < 1) return '<span style="color:var(--mu)">Isi tanggal mulai dan jumlah hari (minimal 1).</span>';
  const R = shiftCalc(from, n);
  if (!R.length) return '<span style="color:var(--mu)">Tidak ada sesi yang belum selesai mulai tanggal itu.</span>';
  const list = (a, lab) => a.length ? `<p class="warn">⚠️ ${lab}: ${a.map(r => esc(r.s.t) + ' (' + fmt(r.nd) + ')').join(', ')}</p>` : '';
  const f = R[0], l = R[R.length - 1];
  return `<p style="color:var(--mu);margin-bottom:8px">${R.length} sesi bergeser ${n} hari. Pertama: ${fmt(ed(f.s))} → ${fmt(f.nd)}. Terakhir: ${fmt(ed(l.s))} → ${fmt(l.nd)}. Race day tetap ${fmt(DATA.race)}.</p>`
    + list(R.filter(r => r.over), 'jatuh pada atau setelah hari race') + list(R.filter(r => r.leb), 'jatuh pada Idulfitri') + list(R.filter(r => r.clash), 'sudah ada sesi lain di hari yang sama');
}
function openSh() {
  $('#dlg').innerHTML = `<h3>Geser plan</h3><p style="color:var(--mu);font-size:14px;margin-bottom:10px">Memindahkan semua sesi yang belum selesai dan belum dilewati ke beberapa hari berikutnya. Race day tidak ikut bergeser.</p>
    <div class="g2"><label>Mulai dari tanggal<input id="g1" type="date" value="${today()}"></label><label>Geser (hari)<input id="g2" type="number" min="1" max="60" inputmode="numeric" value="1"></label></div>
    <label class="ck"><input id="g3" type="checkbox"> Lewati sesi yang jatuh pada atau setelah hari race</label>
    <div id="gpv" style="font-size:13px;margin:10px 0"></div>
    <div class="acts"><button class="btn" data-shs>Geser</button><button class="btn sm" data-cl>Batal</button></div>`;
  $('#gpv').innerHTML = shiftPv(); show();
}
function applyShift() {
  const from = $('#g1').value, n = parseInt($('#g2').value) || 0;
  if (!from || n < 1) return alert('Isi tanggal mulai dan jumlah hari (minimal 1).');
  const R = shiftCalc(from, n); if (!R.length) return alert('Tidak ada sesi untuk digeser.');
  st.undo = R.map(r => ({ d: r.s.d, m: st.move[r.s.d] || null, k: !!st.skip[r.s.d] }));
  R.forEach(r => { if (r.over && $('#g3').checked) st.skip[r.s.d] = 1; else if (r.nd === r.s.d) delete st.move[r.s.d]; else st.move[r.s.d] = r.nd; });
  done();
}

function effCard() {
  const weeks = [...new Set(S.map(s => s.w))], P = [];
  weeks.forEach(w => {
    const r = S.filter(s => s.w === w && st.done[s.d] && target(s) && st.log[s.d] && st.log[s.d].km >= 3 && st.log[s.d].min > 0 && st.log[s.d].hr >= 100 && st.log[s.d].hr <= 200);
    if (!r.length) return;
    const ef = r.reduce((a, s) => { const l = st.log[s.d]; return a + (l.km * 1000 / l.min) / l.hr; }, 0) / r.length;
    P.push({ w, p: 60000 / (ef * 160) });
  });
  if (P.length < 2) return '<p style="color:var(--mu)">Catat easy run atau long run (≥ 3 km) lengkap dengan durasi dan HR rata-rata. Grafik muncul setelah ada data dari 2 minggu berbeda.</p>';
  const W = 340, H = 170, pl = 34, b = 22, t = 10, lo = Math.min(...P.map(q => q.p)) - 10, hi = Math.max(...P.map(q => q.p)) + 10;
  const y = v => t + (v - lo) / (hi - lo) * (H - b - t), cx = w => pl + (W - pl) * (weeks.indexOf(w) + .5) / weeks.length;
  let g = [lo, (lo + hi) / 2, hi].map(v => `<line x1="${pl}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${pl - 4}" y="${y(v) + 3}" class="gt" text-anchor="end">${pc(v)}</text>`).join('');
  g += weeks.map(w => `<text x="${cx(w)}" y="${H - 6}" class="gt" text-anchor="middle">${w}</text>`).join('');
  g += `<polyline class="la" points="${P.map(q => cx(q.w) + ',' + y(q.p)).join(' ')}"/>` + P.map(q => `<circle class="dot${isRam(q.w) ? ' rm' : ''}" cx="${cx(q.w)}" cy="${y(q.p)}" r="3.5"/>`).join('');
  let sum = '';
  if (P.length >= 3) {
    const k = Math.min(2, Math.floor(P.length / 2)), av = a => a.reduce((x, q) => x + q.p, 0) / a.length, a = av(P.slice(0, k)), c = av(P.slice(-k)), d = Math.round(a - c);
    sum = `<p style="margin:8px 0">Awal ${pc(a)}/km → terbaru ${pc(c)}/km: ${d === 0 ? 'tidak berubah' : Math.abs(d) + ' dtk/km ' + (d > 0 ? 'lebih cepat' : 'lebih lambat')} pada HR yang sama.</p>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" class="ch" role="img">${g}</svg>${sum}
    <div class="lgd"><span style="color:var(--ac)">● Biasa</span><span style="color:var(--wr)">● Minggu Ramadan</span></div>
    <small style="color:var(--mu);display:block;margin-top:6px">Garis naik = lebih cepat pada HR yang sama. Pace setara dihitung dari rata-rata easy run dan long run minggu itu dengan model sederhana (kecepatan sebanding HR, acuan 160 bpm), jadi pakai untuk melihat tren. Puasa, panas, dan kurang tidur ikut menggeser HR.</small>`;
}

function renderToday() {
  const t = today(), x = stats(), A = sorted();
  let cur = A.find(s => ed(s) === t) || A.find(s => pend(s) && ed(s) > t) || A.find(pend);
  const next = cur ? A.filter(s => pend(s) && s.d !== cur.d && ed(s) >= ed(cur)).slice(0, 4) : [];
  let html = `<div class="stats">
    <div class="stat"><b>${x.n}/${x.tot}</b><span>sesi selesai</span></div>
    <div class="stat"><b>${nk(S.filter(s => st.done[s.d]).reduce((a, s) => a + ak(s), 0))}</b><span>km lari aktual</span></div>
    <div class="stat"><b>${x.pct}%</b><span>progres${x.sk ? ' · ' + x.sk + ' skip' : ''}</span></div></div>
    <div class="bar" style="margin-bottom:16px"><i style="width:${x.pct}%"></i></div>${banner()}${weekCard()}${warns()}${advice()}`;
  if (!cur) html += `<div class="card big"><h3>🎉 Semua sesi selesai!</h3><p>Selamat, plan sudah tuntas.</p></div>`;
  else {
    const k = km(cur), changed = st.mode === 'adj' && cur.chg && cur.po !== cur.pa, e = ed(cur);
    const lab = st.done[cur.d] ? 'Sesi hari ini · selesai' : st.skip[cur.d] ? 'Sesi hari ini · dilewati' : e === t ? 'Sesi hari ini' : e < t ? 'Belum selesai' : t < S[0].d ? 'Sesi pertama' : 'Sesi berikutnya';
    html += `<h2>${lab}</h2><div class="card big ty-${ty(cur)}">
      <span class="tag tyt">${tyName(cur)}</span><span class="tag">${cur.ph}</span><span class="tag">Minggu ${cur.w}</span>${isRam(cur.w) ? '<span class="tag ram">Ramadan</span>' : ''}
      <h3>${esc(cur.t)}</h3><p>${fmt(e)}${st.move[cur.d] ? ' (dipindah dari ' + fmt(cur.d) + ')' : ''}</p>
      ${k ? `<div class="km">${nk(k)} km</div>` : ''}
      <p style="margin-top:6px;color:var(--tx)">${esc(txt(cur))}</p>
      ${changed ? `<div class="old">Awal: ${esc(cur.po)}</div>` : ''}
      <div class="acts">${act(cur)}</div></div>`;
  }
  if (next.length) html += `<h2>Berikutnya</h2><div class="card">${next.map(row).join('')}</div>`;
  $('#today').innerHTML = html;
}

let pv = 'list', cm = null;
const monthsR = () => { const a = [], e = dt(DATA.race); for (let d = new Date(dt(DATA.start).getFullYear(), dt(DATA.start).getMonth(), 1); d <= e; d.setMonth(d.getMonth() + 1)) a.push(iso(d).slice(0, 7)); return a; };
const pvBar = () => `<div class="toggle"><button data-pv="list" class="${pv === 'list' ? 'on' : ''}">Daftar</button><button data-pv="cal" class="${pv === 'cal' ? 'on' : ''}">Kalender</button></div><div class="acts" style="margin-bottom:12px"><button class="btn sm" data-sh>↔ Geser plan</button>${st.undo ? '<button class="btn sm" data-shu>↩ Urungkan geser</button>' : ''}</div><div class="cleg" style="margin-bottom:12px"><span class="cx ok ty-rn">Lari</span><span class="cx ok ty-lr">Long run</span><span class="cx ok ty-st">Strength</span><span class="cx ok ty-cy">Cycling</span></div>`;

function calHtml() {
  const M = monthsR(), t = today();
  if (!cm || !M.includes(cm)) cm = M.includes(t.slice(0, 7)) ? t.slice(0, 7) : (t < M[0] + '-01' ? M[0] : M[M.length - 1]);
  const [Y, Mo] = cm.split('-').map(Number), first = new Date(Y, Mo - 1, 1), off = (first.getDay() + 6) % 7, n = new Date(Y, Mo, 0).getDate(), i = M.indexOf(cm);
  const by = {}; S.forEach(s => (by[ed(s)] = by[ed(s)] || []).push(s));
  const ab = s => /Strength A/.test(s.t) ? 'S·A' : /Strength B/.test(s.t) ? 'S·B' : /Run 1/.test(s.t) ? 'Q' : /Run 2/.test(s.t) ? 'E' : /Long/.test(s.t) ? 'LR' : /Shake/.test(s.t) ? 'SO' : /Cycling/.test(s.t) ? 'CY' : '🏁';
  let c = '';
  for (let k = 0; k < off; k++) c += '<div class="cd off"></div>';
  for (let d = 1; d <= n; d++) {
    const ds = `${Y}-${pad(Mo)}-${pad(d)}`, ss = by[ds] || [];
    c += `<div class="cd${ds === t ? ' td' : ''}${isRamD(ds) ? ' rm' : ''}"><i>${d}</i>${ss.map(s => {
      const k = st.done[s.d] ? 'ok' : st.skip[s.d] ? 'sk' : ds < t ? 'ov' : st.move[s.d] ? 'mv' : 'pd';
      return `<span class="cx ${k} ty-${ty(s)}" data-s="${s.d}">${k === 'ok' ? '✓ ' : ''}${ab(s)}${km(s) ? ' ' + nk(km(s)) : ''}</span>`;
    }).join('')}</div>`;
  }
  const ms = S.filter(s => ed(s).slice(0, 7) === cm), md = ms.filter(s => st.done[s.d]);
  const name = first.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  return `<div class="toggle"><button data-m="adj" class="${st.mode === 'adj' ? 'on' : ''}">Disesuaikan (Ramadan)</button><button data-m="ori" class="${st.mode === 'ori' ? 'on' : ''}">Plan awal</button></div>
    <div class="calh"><button class="btn sm" data-cm="-1" ${i <= 0 ? 'disabled' : ''}>‹</button><b>${name}</b><button class="btn sm" data-cm="1" ${i >= M.length - 1 ? 'disabled' : ''}>›</button></div>
    <div class="cal">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(x => `<div class="cw">${x}</div>`).join('')}${c}</div>
    <p class="cs">${md.length}/${ms.length} sesi selesai · ${ms.filter(s => st.skip[s.d]).length} skip · ${nk(md.reduce((a, s) => a + ak(s), 0))} km aktual</p>
    <div class="cleg"><span class="cx ok ty-rn">Lari biasa</span><span class="cx ok ty-lr">Long run</span><span class="cx ok ty-st">Strength</span><span class="cx ok ty-cy">Cycling</span></div><div class="cleg" style="margin-top:6px"><span class="cx ok ty-rn">✓ Selesai</span><span class="cx pd ty-rn">Belum</span><span class="cx ov">Tertunda</span><span class="cx sk">Skip</span><span class="cx mv">Dipindah</span></div>
    <p class="cs">S·A/S·B strength · Q quality · E easy · LR long run · SO shakeout · CY cycling. Latar kuning = Ramadan. Ketuk sesi untuk membuka.</p>`;
}

function renderPlan() {
  const t = today(), weeks = [...new Set(S.map(s => s.w))];
  const curW = (sorted().find(s => pend(s) && ed(s) >= t) || S[S.length - 1]).w;
  let html = `<div class="toggle"><button data-m="adj" class="${st.mode === 'adj' ? 'on' : ''}">Disesuaikan (Ramadan)</button><button data-m="ori" class="${st.mode === 'ori' ? 'on' : ''}">Plan awal</button></div>`;
  weeks.forEach(w => {
    const ss = S.filter(s => s.w === w), d = ss.filter(s => st.done[s.d]).length, sk = ss.filter(s => st.skip[s.d]).length, k = ss.reduce((a, s) => a + km(s), 0);
    html += `<details class="${w === curW ? 'now' : ''}" ${w === curW ? 'open' : ''}>
      <summary><div><b>Minggu ${w} · ${ss[0].ph}</b><small>${fmt(ss[0].d)}${isRam(w) ? ' · 🌙 Ramadan' : ''}</small></div>
      <div class="r">${nk(k)} km<br>${d}/${ss.length} sesi${sk ? ' · ' + sk + ' skip' : ''} ${d + sk === ss.length ? '✅' : ''}</div></summary>
      <div class="in">${ss.map(row).join('')}</div></details>`;
  });
  $('#plan').innerHTML = pvBar() + (pv === 'cal' ? calHtml() : html);
}

function chart(L, A, B, line, ref, C) {
  const W = 340, H = 170, p = 26, b = 22, mx = Math.max(...A, ...B.map((v, i) => (v || 0) + (C ? C[i] : 0)), ref || 0, 1) * 1.1, bw = (W - p) / L.length;
  const y = v => H - b - (H - b - 8) * v / mx, cx = i => p + bw * i + bw / 2;
  let g = '';
  [0, .5, 1].forEach(f => { const v = mx / 1.1 * f; g += `<line x1="${p}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${p - 4}" y="${y(v) + 3}" class="gt" text-anchor="end">${Math.round(v)}</text>`; });
  L.forEach((l, i) => {
    g += `<text x="${cx(i)}" y="${H - 6}" class="gt" text-anchor="middle">${l}</text>`;
    if (!line) [[A[i], .12, 'bp'], [B[i], .5, 'ba']].forEach(([v, o, c]) => g += `<rect x="${p + bw * (i + o)}" y="${y(v)}" width="${bw * .36}" height="${H - b - y(v)}" class="${c}"/>`);
    if (!line && C && C[i] > 0) g += `<rect x="${p + bw * (i + .5)}" y="${y(B[i] + C[i])}" width="${bw * .36}" height="${y(B[i]) - y(B[i] + C[i])}" class="bc"/>`;
  });
  if (line) {
    g += `<polyline class="lp" points="${A.map((v, i) => cx(i) + ',' + y(v)).join(' ')}"/>`;
    const pts = B.map((v, i) => v == null ? null : cx(i) + ',' + y(v)).filter(Boolean);
    g += `<polyline class="la" points="${pts.join(' ')}"/>` + pts.map(q => `<circle class="dot" cx="${q.split(',')[0]}" cy="${q.split(',')[1]}" r="3"/>`).join('');
  }
  if (ref) g += `<line x1="${p}" x2="${W}" y1="${y(ref)}" y2="${y(ref)}" class="rf"/><text x="${W}" y="${y(ref) - 3}" class="gt" text-anchor="end">${nk(ref)} km</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="ch" role="img">${g}</svg>`;
}

function strCard() {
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

const sc = l => !l ? 0 : Object.values(l).reduce((a, v) => a + (v && typeof v === 'object' ? Object.keys(v).length : v ? 1 : 0), 0);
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

function renderProg() {
  const weeks = [...new Set(S.map(s => s.w))], lg = (a, b) => `<div class="lgd"><span>┄ ${a}</span><span style="color:var(--ac)">● ${b}</span></div>`;
  const wp = weeks.map(w => S.filter(s => s.w === w).reduce((a, s) => a + km(s), 0));
  const wa = weeks.map(w => S.filter(s => s.w === w && st.done[s.d]).reduce((a, s) => a + ak(s), 0));
  const wc = weeks.map(w => weekCy(w));
  const lr = weeks.map(w => S.find(s => s.w === w && /Run 3|RACE/.test(s.t)));
  const lp = lr.map(s => s ? km(s) : 0), la = lr.map(s => s && st.done[s.d] ? ak(s) : null);
  const last = la.filter(v => v != null).pop(), totA = wa.reduce((a, b) => a + b, 0);
  $('#prog').innerHTML = `<div class="stats"><div class="stat"><b>${nk(totA)}</b><span>km aktual total</span></div>
    <div class="stat"><b>${last != null ? nk(last) : '–'}</b><span>long run terakhir</span></div>
    <div class="stat"><b>${nk(Math.max(0, ...la.map(v => v || 0)))}</b><span>long run terjauh</span></div></div>
    <h2>Km mingguan: plan vs aktual (lari + cycling)</h2><div class="card">${chart(weeks, wp, wa, false, 0, wc)}
    <div class="lgd"><span style="opacity:.6">■ Plan</span><span style="color:var(--ac)">■ Lari</span><span style="color:var(--t-cy)">■ Cycling</span></div></div>
    <h2>Beban latihan mingguan</h2><div class="card">${loadCard(weeks)}</div><h2>Tren long run menuju 21 km</h2><div class="card">${chart(weeks, lp, la, true, 21.1)}${lg('Plan', 'Aktual')}</div><h2>Rekor pribadi</h2><div class="card">${recCard()}</div><h2>Proyeksi waktu race</h2><div class="card">${proj()}</div><h2>Puasa vs tidak puasa</h2><div class="card">${fastCmp()}</div><h2>Efisiensi aerobik</h2><div class="card">${effCard()}</div><h2>Beban strength</h2><div class="card">${strCard()}</div>${ltCard()}${wkCard(weeks)}`;
}

const strengthHtml = () => {
  if (!DATA.strength) return '';
  const g = DATA.strength.map(s => `<details><summary><div><b>${esc(s.t)}</b><small>${esc(s.sub)}</small></div><div class="r">${s.ex.length} gerakan</div></summary>
    <div class="in"><p style="color:var(--mu);font-size:13px;margin-bottom:6px">${esc(s.warm)}</p>
    ${s.ex.map((e, i) => `<div class="row" style="cursor:default"><div class="t"><b>${i + 1}. ${esc(e[0])}</b><small>${esc(e[1])}</small><small style="color:var(--ac)">${esc(e[2])}</small></div></div>`).join('')}</div></details>`).join('');
  const tips = (DATA.strengthTips || []).map(x => `<dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd>`).join('');
  return `<h2>Latihan strength</h2>${g}${tips ? `<div class="card"><dl class="g">${tips}</dl></div>` : ''}`;
};

function renderInfo() {
  const dd = s => dt(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#info').innerHTML = `<h2>Tanggal penting</h2><div class="card"><table>
    <tr><td>Mulai latihan</td><td>${dd(DATA.start)}</td></tr>
    <tr><td>1 Ramadan (KHGT)</td><td>${dd(DATA.ramadan)}</td></tr>
    <tr><td>Idulfitri (KHGT)</td><td>${dd(DATA.lebaran)}</td></tr>
    <tr><td><b>Race day</b></td><td><b>${dd(DATA.race)}</b></td></tr></table></div>
    <h2>Zona latihan</h2><div class="card"><table>
    <tr><th>Zona</th><th>HR</th><th>Pace</th></tr>
    ${DATA.zones.map((z0, i) => { const z = st.zn[i] || z0; return `<tr><td><b>${esc(z[0])}</b><br><small style="color:var(--mu)">${esc(z[3])}</small></td><td>${esc(z[1])}</td><td>${esc(z[2])}</td></tr>`; }).join('')}</table></div>
    <h2>Rencana split race day</h2><div class="card"><label>Target waktu (h:mm:ss)<input id="rt" value="${esc(st.raceT || '2:33:00')}" inputmode="numeric" placeholder="2:33:00"></label><div id="rtab">${splitTab()}</div></div>
    ${strengthHtml()}
    <h2>Panduan Ramadan & umum</h2><div class="card"><dl class="g">
    ${DATA.guide.map(g => `<dt>${esc(g[0])}</dt><dd>${esc(g[1])}</dd>`).join('')}</dl></div>
    <h2>Data</h2><div class="card"><p style="color:var(--mu);font-size:14px;margin-bottom:12px">Progres, catatan, skip, dan editan tersimpan di browser ini. Unduh <b>data.js</b> untuk mengganti file plan, atau unduh backup untuk menyimpan progres.</p>
    <div class="acts"><button class="btn sm" id="dl-data">⬇ Unduh data.js</button><button class="btn sm" data-bak>⬇ Backup</button><button class="btn sm" data-share>📤 Bagikan</button><button class="btn sm" data-csv>⬇ CSV riwayat</button><button class="btn sm" data-ical>📅 Kalender (.ics)</button>
    <button class="btn sm" id="imp">⬆ Pulihkan backup</button><button class="btn sm" id="impm">⇄ Gabungkan backup</button><button class="btn sm" id="rst-ed">Reset editan</button><button class="btn sm" id="reset">Reset progres</button></div>
    <input type="file" id="file" accept=".json" hidden><input type="file" id="fileM" accept=".json" hidden></div>
    <p class="ver">HM Tracker v${VER}</p>`;
}

function openEdit(d) {
  const x = S.find(y => y.d === d), a = st.mode === 'adj';
  $('#dlg').innerHTML = `<h3>Edit · ${fmt(d)}</h3>
    <label>Nama sesi<input id="e1" value="${esc(x.t)}"></label>
    <label>Detail (${a ? 'plan disesuaikan' : 'plan awal'})<textarea id="e2" rows="5">${esc(txt(x))}</textarea></label>
    <label>Jarak (km)<input id="e3" type="number" step="0.1" min="0" value="${km(x)}"></label>
    <div class="acts"><button class="btn" data-sv="${d}">Simpan</button>
    <button class="btn sm" data-rs="${d}">Kembalikan</button><button class="btn sm" data-cl>Batal</button></div>`;
  show();
}
function openSes(d) {
  const x = S.find(y => y.d === d), li = st.done[d] ? logInfo(x) : '';
  $('#dlg').innerHTML = `<h3>${esc(x.t)}</h3><p style="color:var(--mu);font-size:14px;margin-bottom:12px">${fmt(ed(x))}${km(x) ? ' · ' + nk(km(x)) + ' km' : ''}<br>${esc(txt(x))}${li ? '<br><b style="color:var(--ac)">' + li + '</b>' : ''}</p>
    <div class="acts">${act(x)}<button class="btn sm" data-cl>Tutup</button></div>`;
  show();
}
const strEx = s => {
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
function openLog(d) {
  const x = S.find(y => y.d === d), l = st.log[d] || {}, run = km(x) > 0 || isCy(x);
  $('#dlg').innerHTML = `<h3>Catat · ${esc(x.t)}</h3>
    ${run ? `<div class="g2"><label>Jarak (km)<input id="l1" type="number" step="0.01" min="0" inputmode="decimal" value="${l.km || km(x) || ''}"></label>
    <label>Durasi (menit)<input id="l2" type="number" step="0.1" min="0" inputmode="decimal" value="${l.min || ''}"></label></div>
    <label>HR rata-rata<input id="l3" type="number" min="0" inputmode="numeric" value="${l.hr || ''}"></label>`
    : `<label>Durasi (menit)<input id="l2" type="number" min="0" inputmode="numeric" value="${l.min || ''}"></label>`}
    <div class="g2"><label>RPE (1–10)<input id="l5" type="number" min="1" max="10" inputmode="numeric" value="${l.rpe || ''}"></label><label>Tidur (jam)<input id="l6" type="number" step="0.5" min="0" inputmode="decimal" value="${l.sleep || ''}"></label></div><label class="ck"><input id="l7" type="checkbox" ${(l.fast !== undefined ? l.fast : isRamD(ed(x))) ? 'checked' : ''}> Sedang puasa</label>
    ${wtFields(x, l)}<label>Catatan<textarea id="l4" rows="3" placeholder="mis. lutut agak nyeri">${esc(l.note || '')}</textarea></label>
    <div class="acts"><button class="btn" data-ls="${d}">Simpan & tandai selesai</button><button class="btn sm" data-cl>Batal</button></div>`;
  show();
}
function openMv(d) {
  const x = S.find(y => y.d === d);
  $('#dlg').innerHTML = `<h3>Pindah tanggal</h3><label>${esc(x.t)} (semula ${fmt(d)})<input id="m1" type="date" value="${ed(x)}"></label>
    <div class="acts"><button class="btn" data-mvs="${d}">Pindahkan</button><button class="btn sm" data-cl>Batal</button></div>`;
  show();
}

function renderHead() {
  const diff = Math.round((dt(DATA.race) - dt(today())) / 864e5);
  $('#days').textContent = diff > 0 ? diff : diff === 0 ? '🏁' : '✓';
  $('.count span').textContent = diff > 0 ? 'hari lagi' : diff === 0 ? 'race day!' : 'selesai';
  $('#sub').textContent = 'Race ' + dt(DATA.race).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · target 2:30–2:36';
}
function render() { renderHead(); renderToday(); renderPlan(); renderProg(); renderInfo(); }
const done = () => { $('#dlg').close(); save(); render(); };

const dlg = $('#dlg');
let downOut = false;
const outside = e => {
  const r = dlg.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
dlg.addEventListener('pointerdown', e => { downOut = e.target === dlg && outside(e); });
dlg.addEventListener('click', e => {
  if (downOut && e.target === dlg && outside(e)) dlg.close();
  downOut = false;
});

document.addEventListener('click', e => {
  const g = a => e.target.closest('[' + a + ']'); let x;
  if (x = g('data-e')) return openEdit(x.dataset.e);
  if (x = g('data-lg')) return openLog(x.dataset.lg);
  if (x = g('data-ls')) {
    const d = x.dataset.ls, v = id => $(id) ? $(id).value : '';
    st.log[d] = { km: parseFloat(v('#l1')) || 0, min: parseFloat(v('#l2')) || 0, hr: parseInt(v('#l3')) || 0, note: v('#l4').trim(), rpe: parseInt(v('#l5')) || 0, sleep: parseFloat(v('#l6')) || 0, fast: !!($('#l7') && $('#l7').checked), wt: readWt(d) };
    st.done[d] = 1; delete st.skip[d]; return done();
  }
  if (x = g('data-sk')) { st.skip[x.dataset.sk] = 1; delete st.done[x.dataset.sk]; return done(); }
  if (x = g('data-un')) { const d = x.dataset.un; delete st.done[d]; delete st.skip[d]; delete st.move[d]; return done(); }
  if (x = g('data-mv')) return openMv(x.dataset.mv);
  if (x = g('data-mvs')) { const d = x.dataset.mvs, v = $('#m1').value; if (v && v !== d) st.move[d] = v; else delete st.move[d]; return done(); }
  if (x = g('data-sv')) {
    const d = x.dataset.sv, y = S.find(z => z.d === d), a = st.mode === 'adj';
    y.t = $('#e1').value.trim() || y.t; y[a ? 'pa' : 'po'] = $('#e2').value.trim(); y[a ? 'ka' : 'ko'] = parseFloat($('#e3').value) || 0;
    st.edits[d] = { t: y.t, pa: y.pa, ka: y.ka, po: y.po, ko: y.ko }; return done();
  }
  if (x = g('data-rs')) { delete st.edits[x.dataset.rs]; applyEdits(); return done(); }
  if (g('data-cl')) return $('#dlg').close();
  if (x = g('data-s')) return openSes(x.dataset.s);
  if (e.target.id === 'dl-data') return dl('data.js', 'const DATA = ' + JSON.stringify(DATA, null, 1) + ';\n', 'text/javascript');
  if (g('data-bak')) return bak();
  if (g('data-share')) return shareBak();
  if (g('data-lt')) return openLt();
  if (g('data-lts')) return saveLt();
  if (x = g('data-ltd')) { if (confirm('Hapus hasil tes ini?')) { st.lt.splice(+x.dataset.ltd, 1); done(); } return; }
  if (g('data-zn')) return openZn();
  if (g('data-zns')) { st.zn[3] = [DATA.zones[3][0], $('#z1').value.trim(), $('#z2').value.trim(), DATA.zones[3][3]]; return done(); }
  if (g('data-znr')) { delete st.zn[3]; return done(); }
  if (g('data-wk')) return shareWk();
  if (g('data-img')) return expSum('png');
  if (g('data-pdf')) return expSum('pdf');
  if (g('data-sh')) return openSh();
  if (g('data-shs')) return applyShift();
  if (g('data-shu')) {
    if (st.undo && confirm('Urungkan geser terakhir? Sesi yang tergeser kembali ke status sebelumnya.')) {
      st.undo.forEach(u => { if (u.m) st.move[u.d] = u.m; else delete st.move[u.d]; if (u.k) st.skip[u.d] = 1; else delete st.skip[u.d]; });
      st.undo = null; done();
    }
    return;
  }
  if (x = g('data-pv')) { pv = x.dataset.pv; return render(); }
  if (x = g('data-cm')) { const M = monthsR(), j = M.indexOf(cm) + +x.dataset.cm; if (M[j]) cm = M[j]; return render(); }
  if (g('data-csv')) return csv();
  if (g('data-ical')) return openIcs();
  if (g('data-ics')) return ics();
  if (e.target.id === 'imp') return $('#file').click();
  if (e.target.id === 'impm') return $('#fileM').click();
  if (e.target.id === 'rst-ed' && confirm('Kembalikan semua sesi ke data awal?')) { st.edits = {}; applyEdits(); save(); return render(); }
  if (x = g('data-m')) { st.mode = x.dataset.m; save(); return render(); }
  const n = e.target.closest('nav button');
  if (n) { document.querySelectorAll('nav button, .view').forEach(z => z.classList.remove('on', 'active')); n.classList.add('on'); $('#' + n.dataset.v).classList.add('active'); scrollTo(0, 0); }
  if (e.target.id === 'reset' && confirm('Hapus semua progres, catatan, skip, dan pindah tanggal?')) { st.done = {}; st.log = {}; st.skip = {}; st.move = {}; save(); render(); }
});

document.addEventListener('input', e => { if (e.target.id === 'g1' || e.target.id === 'g2') $('#gpv').innerHTML = shiftPv(); });

document.addEventListener('change', e => {
  if (e.target.id === 'rt') {
    const v = e.target.value.trim();
    if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(v) && hms(v) > 3600) { st.raceT = v; save(); $('#rtab').innerHTML = splitTab(); }
    else alert('Format waktu h:mm:ss, mis. 2:33:00.');
    return;
  }
  if (e.target.id === 'wsel') { $('#wpre').textContent = weekText(+e.target.value); return; }
  if (e.target.id === 'fileM') {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { try { mergeBak(JSON.parse(r.result)); } catch (x) { alert('File backup tidak valid.'); } };
    r.readAsText(f); return;
  }
  if (e.target.id !== 'file' || !e.target.files[0]) return;
  const r = new FileReader();
  r.onload = () => { try { st = norm(JSON.parse(r.result)); applyEdits(); save(); render(); alert('Backup dipulihkan.'); } catch (x) { alert('File backup tidak valid.'); } };
  r.readAsText(e.target.files[0]);
});

// Geser kiri/kanan untuk pindah tab
let sw = null;
document.addEventListener('touchstart', e => {
  const t = e.touches[0];
  const skip = e.touches.length > 1 || $('#dlg').open || e.target.closest('input,textarea,select,pre')
    || t.clientX < 24 || t.clientX > innerWidth - 24;
  sw = skip ? null : { x: t.clientX, y: t.clientY, t: Date.now() };
}, { passive: true });
document.addEventListener('touchend', e => {
  if (!sw) return;
  const t = e.changedTouches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y, ms = Date.now() - sw.t;
  sw = null;
  if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5 || ms > 700) return;
  const b = [...document.querySelectorAll('nav button')];
  const i = b.findIndex(x => x.classList.contains('on')), j = i + (dx < 0 ? 1 : -1);
  if (j < 0 || j >= b.length) return;
  document.documentElement.dataset.dir = dx < 0 ? 'next' : 'prev';
  b[j].click();
  setTimeout(() => delete document.documentElement.dataset.dir, 400);
}, { passive: true });
document.addEventListener('touchcancel', () => { sw = null; }, { passive: true });

const sysDark = () => matchMedia('(prefers-color-scheme: dark)').matches;
const syncTheme = () => {
  const dark = (document.documentElement.dataset.theme || (sysDark() ? 'dark' : 'light')) === 'dark';
  $('#theme').textContent = dark ? '☀️' : '🌙';
  $('#theme').setAttribute('aria-label', dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
  document.querySelector('meta[name=theme-color]').content = dark ? '#0f1214' : '#16a34a';
};
$('#theme').addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && sysDark()) ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('hm-theme', t); } catch (e) {}
  syncTheme();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncTheme);
syncTheme();
render();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

