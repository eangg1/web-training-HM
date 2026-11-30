// Menyamakan data.js dengan PDF "Ramadan + cycling" + sesi cycling Jumat. Dimuat setelah data.js, sebelum app.js.
(() => {
  const S = DATA.sessions, by = d => S.find(s => s.d === d);
  const SB = ' Setelah berbuka.';
  const ST2 = '2×6–8 rep per gerakan, sisakan 2–3 rep.', STB = '2×6–8 rep (core 2×10), sisakan 2–3 rep.', STL = '2×6–8 rep per gerakan, boleh lebih ringan.';
  const Z4 = '(HR 175–182, pace 6:52–7:17, jeda 3 mnt jog)', RP = '(HR 170–178, 7:05–7:15';
  const LIBUR = 'Libur Lebaran: istirahat total atau jalan santai.';
  // Penyesuaian sesuai PDF: tanggal -> field yang diubah
  const O = {
    '2027-02-08': { pa: '2×6–8 rep per gerakan, beban ±90–95% dari M10, sisakan 2–3 rep.' },
    '2027-02-09': { ka: 6, pa: '6 km easy (HR di bawah 163, ±50 mnt) + 5 strides: 20 dtk cepat tapi rileks + 40 dtk jalan. Minggu pertama puasa, tanpa interval.' },
    '2027-02-11': { pa: STB },
    '2027-02-15': { pa: STL }, '2027-02-18': { pa: STL },
    '2027-02-22': { pa: ST2 }, '2027-03-01': { pa: ST2 },
    '2027-02-25': { pa: STB }, '2027-03-04': { pa: STB },
    '2027-02-23': { ka: 7, pa: `7 km: 2 km easy, 2×8 mnt Z4 ${Z4}, 1,5 km easy` },
    '2027-02-27': { ka: 14, pa: '14 km easy (HR di bawah 163, ±120 mnt), tanpa race pace. Gel/isotonik tiap 30–40 mnt' },
    '2027-03-02': { ka: 7, pa: `7 km: 2 km easy, 2×10 mnt Z4 ${Z4}, 1,5 km easy` },
    '2027-03-06': { ka: 12, pa: '12 km easy (HR di bawah 163, ±100 mnt). Malam-malam akhir Ramadan, tidur sering kurang: jangan dipaksa.' },
    '2027-03-08': { pa: '2 set ringan per gerakan (hanya gerakan yang biasa). Boleh skip kalau lelah.' },
    '2027-03-09': { ka: 0, pa: LIBUR, chg: true },
    '2027-03-10': { ka: 0, pa: LIBUR, chg: true },
    '2027-03-11': { t: 'Run 2: Easy', ko: 0, ka: 6, chg: true,
      po: 'Strength B: 2×6–8 rep (volume turun ±50%), gerakan yang sudah biasa',
      pa: '6 km easy, HR di bawah 163 (±50 mnt) + 4 strides: 20 dtk cepat tapi rileks + 40 dtk jalan. Menggantikan Run 1 dan Run 2.' },
    '2027-03-13': { ka: 12, pa: '12 km easy, HR di bawah 163 (±100 mnt). Gel/isotonik tiap 30–40 mnt' },
    '2027-03-16': { ka: 8, chg: true, pa: `±8 km: 1 km easy, 4×1,6 km race pace ${RP}, jeda 2 mnt jalan), 0,5 km easy` },
    '2027-03-20': { ko: 12, po: '12 km easy', ka: 14, chg: true,
      pa: `14 km total (±120 mnt): 4 km easy, 6 km race pace ${RP}), 4 km easy. Gel/isotonik tiap 30–40 mnt` }
  };
  Object.keys(O).forEach(d => { const x = by(d); if (x) Object.assign(x, O[d]); });
  // Selama Ramadan semua sesi dilakukan setelah berbuka
  S.forEach(x => { if (x.d >= '2027-02-08' && x.d <= '2027-03-08' && !/Setelah berbuka/.test(x.pa)) x.pa += (/\.$/.test(x.pa) ? '' : '.') + SB; });

  const add = (x, before) => { if (by(x.d)) return; const i = S.findIndex(s => s.w === x.w && s.d > x.d); if (i < 0) S.push(x); else S.splice(i, 0, x); };
  // Strength B Jumat 12 Mar (pindah dari Kamis)
  add({ w: 15, ph: 'Taper', d: '2027-03-12', day: 'Jumat', t: 'Strength B', po: 'Istirahat', pa: '2×6–8 rep per gerakan. Jangan coba gerakan baru.', ko: 0, ka: 0, chg: true });

  // Cycling Jumat
  if (!S.some(s => /Cycling/.test(s.t))) {
    const B = 'jalan datar, HR di bawah ±150 (masih bisa ngobrol), kadensi 80–90, tanpa sprint atau tanjakan.';
    const REST = 'Istirahat / jalan santai';
    // [minggu, tanggal, durasi, jarak, tambahan, menit, teks plan awal bila beda]
    [[1, '2026-12-04', '30', '±10', 'Helm dan lampu wajib, hindari jam 10.00–16.00. Hari ini jangan sampai capek karena besok long run.', 30],
     [2, '2026-12-11', '35', '±12', '', 35], [3, '2026-12-18', '40', '±13', '', 40],
     [4, '2026-12-25', '30', '±10', 'Minggu pemulihan, boleh skip.', 30],
     [5, '2027-01-01', '40', '±13', '', 40], [6, '2027-01-08', '45', '±15', '', 45], [7, '2027-01-15', '45', '±15', '', 45],
     [8, '2027-01-22', '30', '±10', 'Minggu pemulihan, boleh skip.', 30],
     [9, '2027-01-29', '40', '±13', 'Besok long run 15 km, jaga tetap santai.', 40],
     [10, '2027-02-05', '40', '±13', 'Besok long run 16 km, jaga tetap santai.', 40],
     [11, '2027-02-12', '30–40', '±10–13', 'Setelah berbuka. Skip kalau lelah atau kurang tidur.', 35, REST],
     [12, '2027-02-19', '30', '±10', 'Setelah berbuka. Minggu pemulihan, boleh skip.', 30, REST],
     [13, '2027-02-26', '30–40', '±10–13', 'Setelah berbuka. Skip kalau lelah.', 35, REST],
     [14, '2027-03-05', '30', '±10', 'Setelah berbuka. Skip kalau lelah atau kurang tidur.', 30, REST],
     [16, '2027-03-19', '30', '±10', 'Opsional, sangat santai. Skip kalau kaki terasa berat.', 30, REST]
    ].forEach(([w, d, dur, km, extra, mn, orig]) => {
      const ref = S.find(s => s.w === w); if (!ref) return;
      const pa = `Cycling easy ${dur} mnt (${km} km), ${B}${extra ? ' ' + extra : ''}`;
      add({ w, ph: ref.ph, d, day: 'Jumat', t: 'Cycling easy', po: orig || pa, pa, ko: 0, ka: 0, mn, chg: !!orig });
    });
  }

  // Panduan
  const G = DATA.guide, g = k => G.find(x => x[0].indexOf(k) === 0);
  const l = g('Jika Lebaran'); if (l) { l[0] = 'Lebaran'; l[1] = 'Tanggal resmi menunggu sidang isbat. Jadwal tetap berlaku jika bergeser sehari: Selasa–Rabu libur, Kamis lari easy 6 km, Jumat strength B, Sabtu long run 12 km.'; }
  const t = g('Target race'); if (t) t[1] = t[1].replace('16 km', '14 km');
  if (!g('Cycling')) G.push(['Cycling (Jumat)', 'Easy 30–45 mnt, HR di bawah ±150, jalan datar, helm dan lampu wajib. Pelengkap aerobik: skip kalau kaki berat atau kurang tidur. Tidak ada di M15 dan M17.']);
  const iv = g('Interval'); if (iv) iv[1] = 'Interval 5×1 km Z5a (M11) ditiadakan: M11 hanya easy + strides. Tempo Z4 kembali di M13–M14. Re-test LT dibatalkan karena puasa.';
  const r12 = by('2027-02-20'); if (r12) r12.pa = r12.pa.replace('Re-test LT ditunda', 'Re-test LT dibatalkan (tidak akurat saat puasa)');
  const s2 = (DATA.strengthTips || []).find(x => x[0] === 'Saat Ramadan'); if (s2) s2[1] = s2[1].replace('beban turun ±10%', 'beban ±90–95% dari M10');
})();