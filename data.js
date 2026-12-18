// Plan latihan HM, versi revisi strength & recovery (sesuai PDF). Menggantikan data.js lama + cycling.js.
// Setiap sesi: s(minggu, fase, tanggal, hari, judul, plan_awal, km_awal, [plan_disesuaikan, km_disesuaikan])
// Bila plan_disesuaikan diisi, sesi ditandai "berubah" (chg).
// Struktur mingguan: Sen Strength B (core+upper) · Sel Run 1 · Rab Strength A (lower) · Kam Run 2 · Jum istirahat · Sab Long run · Min istirahat
const s = (w, ph, d, day, t, po, ko, pa, ka) => ({ w, ph, d, day, t, po, pa: pa === undefined ? po : pa, ko, ka: ka === undefined ? ko : ka, chg: pa !== undefined || ka !== undefined });
const SA = 'Strength A', SB = 'Strength B', R1 = 'Run 1: Quality', R2 = 'Run 2: Easy', R3 = 'Run 3: Long run';
const SAt = n => `Lower body ±35–45 mnt: goblet squat 3×10, RDL 2×12, Bulgarian split squat 2×8/kaki, Peterson step down 2×8/kaki, calf raise 2×15–20. ${n}`;
const SBt = n => `Core + upper body ±25–35 mnt, 2 set per gerakan, tanpa latihan kaki berat. ${n}`;
const RA = 'Ramadan: 2 set per gerakan (goblet squat juga 2 set), beban ±90–95% dari M10, sisakan 2–3 rep.';
const RB = 'Ramadan: 2 set per gerakan, beban ±90–95% dari M10, sisakan 2–3 rep.';
const Z4 = '(HR 175–182, pace 6:52–7:17, jeda 3 mnt jog)', RP = '(HR 170–178, 7:05–7:15';
const LIBUR = 'Libur Lebaran: istirahat total atau jalan santai.';
const Bk = (w, ph, d, n, pa) => s(w, ph, d, 'Senin', SB, SBt(n), 0, pa, pa === undefined ? undefined : 0);
const Ak = (w, ph, d, n, pa) => s(w, ph, d, 'Rabu', SA, SAt(n), 0, pa, pa === undefined ? undefined : 0);
const r1 = (w, ph, d, po, ko, pa, ka) => s(w, ph, d, 'Selasa', R1, po, ko, pa, ka);
const r2 = (w, ph, d, po, ko, pa, ka) => s(w, ph, d, 'Kamis', R2, po, ko, pa, ka);
const r3 = (w, ph, d, po, ko, pa, ka) => s(w, ph, d, 'Sabtu', R3, po, ko, pa, ka);
const DATA = {
 sessions: [
  Bk(1,'Base','2026-11-30','Base: teknik, beban ringan–sedang.'),
  r1(1,'Base','2026-12-01','5 km easy + 4 strides',5),
  Ak(1,'Base','2026-12-02','Base: teknik, beban ringan–sedang.'),
  r2(1,'Base','2026-12-03','4 km easy',4),
  r3(1,'Base','2026-12-05','5 km easy',5),
  Bk(2,'Base','2026-12-07','Base: pertahankan teknik dan konsistensi.'),
  r1(2,'Base','2026-12-08','6 km easy + 5 strides',6),
  Ak(2,'Base','2026-12-09','Base: pertahankan teknik dan konsistensi.'),
  r2(2,'Base','2026-12-10','5 km easy',5),
  r3(2,'Base','2026-12-12','6 km easy',6),
  Bk(3,'Base','2026-12-14','Base: teknik terkontrol, sisakan 2–3 rep.'),
  r1(3,'Base','2026-12-15','6 km: 2 km easy, 3×4 mnt Z3 (HR 165–173, jeda 2 mnt jog), 2 km easy',6),
  Ak(3,'Base','2026-12-16','Base: teknik terkontrol, sisakan 2–3 rep.'),
  r2(3,'Base','2026-12-17','5 km easy',5),
  r3(3,'Base','2026-12-19','7 km easy',7),
  Bk(4,'Base','2026-12-21','Minggu pemulihan: jangan menambah beban.'),
  r1(4,'Base','2026-12-22','5 km easy + 4–6 strides',5),
  Ak(4,'Base','2026-12-23','Minggu pemulihan: jangan menambah beban.'),
  r2(4,'Base','2026-12-24','4 km easy',4),
  r3(4,'Base','2026-12-26','8 km easy (minggu pemulihan, jangan ditambah)',8),
  Bk(5,'Build','2026-12-28','Build: mulai naikkan beban bertahap, sisakan 2–3 rep.'),
  r1(5,'Build','2026-12-29','7 km: 2,5 km easy, 2×8 mnt Z4 (jeda 3 mnt jog), 1,5 km easy',7),
  Ak(5,'Build','2026-12-30','Build: mulai naikkan beban bertahap, sisakan 2–3 rep.'),
  r2(5,'Build','2026-12-31','5 km easy',5),
  r3(5,'Build','2027-01-02','9 km easy. Mulai latihan minum/makan (>90 mnt)',9),
  Bk(6,'Build','2027-01-04','Build: naikkan beban bertahap, sisakan 2–3 rep.'),
  r1(6,'Build','2027-01-05','7 km: 1,5 km easy, 3×8 mnt Z4 (jeda 3 mnt jog), 1,5 km easy',7),
  Ak(6,'Build','2027-01-06','Build: naikkan beban bertahap, sisakan 2–3 rep.'),
  r2(6,'Build','2027-01-07','5 km easy',5),
  r3(6,'Build','2027-01-09','11 km easy. Gel/isotonik tiap 30–40 mnt',11),
  Bk(7,'Build','2027-01-11','Build: naikkan beban bertahap, sisakan 2–3 rep.'),
  r1(7,'Build','2027-01-12','8 km: 3 km easy, 20 mnt Z4 nonstop, 2 km easy',8),
  Ak(7,'Build','2027-01-13','Build: naikkan beban bertahap, sisakan 2–3 rep.'),
  r2(7,'Build','2027-01-14','6 km easy',6),
  r3(7,'Build','2027-01-16','13 km easy. Latih gel/isotonik tiap 30–40 mnt',13),
  Bk(8,'Build','2027-01-18','Minggu pemulihan: beban sama atau lebih ringan.'),
  r1(8,'Build','2027-01-19','6 km easy + 4–6 strides',6),
  Ak(8,'Build','2027-01-20','Minggu pemulihan: beban sama atau lebih ringan.'),
  r2(8,'Build','2027-01-21','5 km easy',5),
  r3(8,'Build','2027-01-23','10 km easy. Re-test LT opsional hanya bila pulih baik',10),
  Bk(9,'Specific','2027-01-25','Specific: beban lebih berat, sisakan ±2 rep.'),
  r1(9,'Specific','2027-01-26','8 km: 1,5 km easy, 3×10 mnt Z4 (jeda 3 mnt jog), 1,5 km easy',8),
  Ak(9,'Specific','2027-01-27','Specific: beban lebih berat, sisakan ±2 rep.'),
  r2(9,'Specific','2027-01-28','6 km easy',6),
  r3(9,'Specific','2027-01-30','15 km easy. Gel/isotonik tiap 30–40 mnt',15),
  Bk(10,'Specific','2027-02-01','Specific: beban lebih berat, sisakan ±2 rep.'),
  r1(10,'Specific','2027-02-02','8 km: 2,5 km easy, 25 mnt Z4 nonstop, 2 km easy',8),
  Ak(10,'Specific','2027-02-03','Specific: beban lebih berat, sisakan ±2 rep.'),
  r2(10,'Specific','2027-02-04','6 km easy',6),
  r3(10,'Specific','2027-02-06','16 km easy. Gel/isotonik tiap 30–40 mnt',16),
  // Ramadan (M11–M15)
  Bk(11,'Specific','2027-02-08','Specific: sisakan ±2 rep.',RB),
  r1(11,'Specific','2027-02-09','9 km: 1,5 km easy, 5×1 km Z5a (HR 184–188, pace 6:45–6:55, jeda 3 mnt jog), 1 km easy',9,'6 km easy (HR di bawah 163, ±50 mnt) + 5 strides: 20 dtk cepat tapi rileks + 40 dtk jalan. Minggu pertama puasa, tanpa interval.',6),
  Ak(11,'Specific','2027-02-10','Specific: sisakan ±2 rep.',RA),
  r2(11,'Specific','2027-02-11','6 km easy',6,'5 km easy',5),
  r3(11,'Specific','2027-02-13','17 km easy. Gel/isotonik',17,'12 km easy (±105 mnt). Gel/isotonik',12),
  Bk(12,'Specific','2027-02-15','Minggu pemulihan.',RB+' Boleh lebih ringan.'),
  r1(12,'Specific','2027-02-16','6 km easy + 4–6 strides',6,'5 km easy + 4 strides',5),
  Ak(12,'Specific','2027-02-17','Minggu pemulihan.',RA+' Boleh lebih ringan.'),
  r2(12,'Specific','2027-02-18','5 km easy',5,'4 km easy',4),
  r3(12,'Specific','2027-02-20','12 km easy. Minggu pemulihan; boleh re-test LT',12,'10 km easy. Re-test LT dibatalkan (tidak akurat saat puasa)',10),
  Bk(13,'Specific','2027-02-22','Specific: sisakan ±2 rep.',RB),
  r1(13,'Specific','2027-02-23','9 km: 2,5 km easy, 30 mnt Z4 nonstop, 2 km easy',9,`7 km: 2 km easy, 2×8 mnt Z4 ${Z4}, 1,5 km easy`,7),
  Ak(13,'Specific','2027-02-24','Specific: sisakan ±2 rep.',RA),
  r2(13,'Specific','2027-02-25','6 km easy',6,'5 km easy',5),
  r3(13,'Specific','2027-02-27','18 km: 14 km easy + 4 km race pace (HR 170–178, 7:05–7:15). Gel/isotonik',18,'14 km easy (HR di bawah 163, ±120 mnt), tanpa race pace. Gel/isotonik tiap 30–40 mnt',14),
  Bk(14,'Specific','2027-03-01','Specific: sisakan ±2 rep.',RB),
  r1(14,'Specific','2027-03-02','9 km: 2,5 km easy, 2×15 mnt Z4 (jeda 4 mnt jog), 1,5 km easy',9,`7 km: 2 km easy, 2×10 mnt Z4 ${Z4}, 1,5 km easy`,7),
  Ak(14,'Specific','2027-03-03','Specific: sisakan ±2 rep.',RA),
  r2(14,'Specific','2027-03-04','6 km easy',6,'5 km easy',5),
  r3(14,'Specific','2027-03-06','19 km: 14 km easy + 5 km race pace. Long run terpanjang',19,'12 km easy (HR di bawah 163, ±100 mnt). Malam-malam akhir Ramadan, tidur sering kurang: jangan dipaksa.',12),
  // Taper
  Bk(15,'Taper','2027-03-08','2×6–8 rep (volume turun ±50%), gerakan yang sudah biasa.','Strength B ringan (opsional): 2 set ringan, hanya gerakan yang biasa. Boleh skip kalau lelah.'),
  r1(15,'Taper','2027-03-09','8 km: 1 km easy, 4×1,6 km race pace (jeda 2 mnt jalan), 0,5 km easy',8,LIBUR,0),
  Ak(15,'Taper','2027-03-10','Taper: 2 set, jangan coba gerakan baru.',LIBUR),
  r2(15,'Taper','2027-03-11','6 km easy',6,'6 km easy, HR di bawah 163 (±50 mnt) + 4 strides: 20 dtk cepat tapi rileks + 40 dtk jalan. Menggantikan Run 1 dan Run 2.',6),
  s(15,'Taper','2027-03-12','Jumat',SB,'Istirahat',0,'Strength B ringan (opsional): 2 set, hanya gerakan yang biasa, jangan coba gerakan baru. Boleh dilewati jika lelah.',0),
  r3(15,'Taper','2027-03-13','16 km: 4 km easy, 8 km race pace, 4 km easy',16,'12 km easy, HR di bawah 163 (±100 mnt). Gel/isotonik tiap 30–40 mnt',12),
  Bk(16,'Taper','2027-03-15','Taper: 2 set, jangan coba gerakan baru.'),
  r1(16,'Taper','2027-03-16','7 km: 2,5 km easy, 3×1 km race pace (jeda 2 mnt), 1,5 km easy',7,`±8 km: 1 km easy, 4×1,6 km race pace ${RP}, jeda 2 mnt jalan), 0,5 km easy`,8),
  Ak(16,'Taper','2027-03-17','Taper: 2 set, jangan coba gerakan baru.'),
  r2(16,'Taper','2027-03-18','5 km easy',5),
  r3(16,'Taper','2027-03-20','12 km easy',12,`14 km total (±120 mnt): 4 km easy, 6 km race pace ${RP}), 4 km easy. Gel/isotonik tiap 30–40 mnt`,14),
  Bk(17,'Taper','2027-03-22','Race week: 2 set ringan, strength terakhir.'),
  r1(17,'Taper','2027-03-23','6 km: 1,5 km easy, 2×1,6 km race pace (jeda 2 mnt jalan), 1 km easy',6),
  r2(17,'Taper','2027-03-25','4 km easy + 4 strides',4),
  s(17,'Taper','2027-03-27','Sabtu','Run 3: Shakeout','Shakeout 3 km sangat santai + 4 strides',3),
  s(18,'Race','2027-03-29','Senin','RACE DAY','Half marathon 21,1 km. Target 2:30–2:36 (pace 7:05–7:15, HR 170–178). Mulai di sisi lambat; tidak ada hal baru.',21.1,'Sama dengan plan awal',21.1)
 ],
 zones: [
  ['Z1–Z2 Easy', '< 163', '7:55–8:55', 'Easy run, long run'],
  ['Z3 Steady', '165–173', '7:20–7:50', 'Bagian long run tertentu'],
  ['Race pace (HM)', '170–178', '7:05–7:15', 'Sesi race pace'],
  ['Z4 Tempo/Threshold', '175–182', '6:52–7:17', 'Tempo run'],
  ['Z5a Interval', '184–188', '6:43–6:56', 'Interval 1 km']
 ],
 guide: [
  ['Struktur mingguan', 'Senin Strength B (core + upper), Selasa Run 1 quality, Rabu Strength A (lower body), Kamis Run 2 easy, Jumat istirahat penuh (mobility ringan boleh), Sabtu long run, Minggu istirahat. Lower body di Rabu ±48 jam sebelum long run; Kamis harus tetap easy.'],
  ['Kaki berat?', 'Setelah strength kaki terasa berat: kurangi set/rep Strength A atau pendekkan easy run. Bila kelelahan belum pulih, utamakan pemulihan daripada mengejar semua sesi.'],
  ['Pemanasan lari', '5–10 mnt jalan cepat atau jog sangat ringan, lalu leg swing, ankle mobility, dan 2–3 akselerasi pendek bila sesi quality. Jarak pemanasan dan pendinginan sudah dihitung dalam total jarak.'],
  ['Setelah latihan', '5–10 mnt jalan atau jog ringan, lalu peregangan ringan bila nyaman (jangan sampai nyeri). Tidur, makan, dan hidrasi bagian dari pemulihan.'],
  ['Waktu: quality & strength', 'Selama Ramadan: setelah berbuka; tunggu ±1,5–2 jam setelah makan besar (mis. setelah tarawih).'],
  ['Waktu: easy run', 'Selama Ramadan: setelah berbuka, atau maksimal 40 mnt santai sebelum berbuka.'],
  ['Waktu: long run', 'Selama Ramadan: Sabtu malam setelah berbuka.'],
  ['Intensitas / HR', 'Easy: HR jadi patokan utama (di bawah 163), bukan pace. Saat puasa, panas, atau kurang tidur HR bisa naik ±5–10 bpm: perlambat atau jalan sebentar. Jangan kejar pace.'],
  ['Cairan', 'Minum bertahap ±2–3 L dari berbuka sampai sahur.'],
  ['Berbuka / Sahur', 'Berbuka: air, kurma, karbo + protein. Sahur: karbo kompleks + protein + sedikit garam. Jangan lewatkan sahur.'],
  ['Interval & re-test LT', 'Interval 5×1 km Z5a (M11) ditiadakan: M11 hanya easy + strides. Tempo Z4 kembali di M13–M14. Re-test LT dibatalkan karena puasa.'],
  ['Hentikan sesi bila', 'Nyeri tajam, pusing, mual, jantung berdebar, HR melonjak tidak wajar, atau urine sangat pekat.'],
  ['Sesi terlewat', 'Jangan menumpuk dua latihan berat untuk mengganti sesi yang terlewat. Sakit atau nyeri tajam: lewati sesi dan pulihkan diri.'],
  ['Lebaran', 'Tanggal resmi menunggu sidang isbat. Jadwal tetap berlaku jika bergeser sehari: Selasa–Rabu libur, Kamis lari easy 6 km, Jumat strength B ringan (opsional), Sabtu long run 12 km.'],
  ['Target race', 'Target 2:30–2:36. Jika long run pasca-Lebaran (14 km) terasa sangat berat, pertimbangkan 2:36–2:40.'],
  ['Umum', 'Minggu pemulihan (4, 8, 12) jangan dilewatkan. Konsultasi dokter jika ada riwayat jantung atau cedera. Long run >90 mnt: gel/isotonik tiap 30–40 mnt. Program ini panduan umum; sesuaikan dengan respons tubuh.'],
  ['Sumber tanggal Ramadan', 'Perkiraan 8 Feb–9/10 Mar 2027 (KHGT Muhammadiyah: Antara, CNN Indonesia, Metro TV); keputusan pemerintah menunggu sidang isbat Kemenag.']
 ],
 strength: [
  { t: 'Strength A', sub: 'Lower body · Rabu · ±35–45 mnt', warm: 'Pemanasan 10–12 mnt: marching 60 dtk, jumping jacks atau jalan cepat 60 dtk, bodyweight squat 60 dtk; hip circles, ankle circles, leg swing 10–12; aktivasi: glute bridge 1–2×10–12, reverse lunge tanpa beban 8/kaki, bodyweight good morning 10–12, calf raise 15.', ex: [
    ['Goblet squat', 'Gerakan utama, teknik terkontrol. Dumbbell di depan dada, turun sampai paha sejajar lantai, tumit menapak. Istirahat 90–120 dtk.', '3 × 10'],
    ['Romanian deadlift (dumbbell)', 'Jaga punggung netral. Pinggul mundur, lutut sedikit tekuk, turun sampai hamstring tertarik. Istirahat 90–120 dtk.', '2 × 12'],
    ['Bulgarian split squat', 'Kaki belakang di bangku, turun terkontrol, lutut depan searah jari kaki. Jangan sampai gagal rep. Istirahat 60–90 dtk.', '2 × 8 per kaki'],
    ['Peterson step down', 'Berdiri di step, turunkan tumit kaki lain pelan ke lantai sambil jaga lutut tetap sejajar jari kaki. Istirahat 60–90 dtk.', '2 × 8 per kaki', 'bw'],
    ['Calf raise', 'Bodyweight atau dumbbell. Naik penuh, turun pelan. Istirahat 60–90 dtk.', '2 × 15–20']
  ] },
  { t: 'Strength B', sub: 'Core + upper body · Senin · ±25–35 mnt', warm: 'Pemanasan ringan 5 mnt: jalan cepat, arm circles, cat-cow. Tanpa latihan kaki berat. Core: istirahat 30–45 dtk antar set.', ex: [
    ['Plank', 'Siku di bawah bahu, badan satu garis, perut kencang.', '2 × 30–40 dtk'],
    ['Side plank', 'Siku di bawah bahu, pinggul jangan turun.', '2 × 30–40 dtk per sisi'],
    ['Dead bug', 'Telentang, punggung bawah menempel lantai, turunkan lengan dan kaki berlawanan pelan.', '2 × 10 per sisi', 'bw'],
    ['Glute bridge', 'Dorong pinggul dengan tumit, tahan sebentar di atas. Hip thrust boleh sebagai pengganti.', '2 × 10–12', 'bw'],
    ['Leg raises', 'Telentang, angkat kaki lurus pelan, punggung bawah tetap menempel lantai.', '2 × 10–12', 'bw'],
    ['Side plank dives', 'Dari side plank, tangan atas menyelip di bawah badan lalu kembali, pinggul tetap tinggi.', '2 × 10 per sisi', 'bw'],
    ['Bicycle crunch', 'Siku ke lutut berlawanan, gerak terkontrol, jangan menarik leher.', '2 × 20 total', 'bw'],
    ['Push-up', 'Badan lurus, dada turun mendekati lantai. Boleh versi lutut bila perlu.', '2 × 8–12', 'bw'],
    ['Dumbbell row', 'Satu tangan bertumpu di bangku, tarik dumbbell ke pinggul, punggung netral.', '2 × 10–12']
  ] }
 ],
 strengthTips: [
  ['Beban', 'Sisakan ±2–3 rep sebelum gagal (RIR 2–3), terutama saat volume lari naik. Teknik lebih penting daripada beban.'],
  ['Set & rep', 'Ikuti tabel gerakan. Gerakan satu kaki dihitung per kaki. Plank dan side plank berbasis waktu.'],
  ['Jeda', 'Lower body utama 90–120 dtk; unilateral dan calf raise 60–90 dtk; core 30–45 dtk.'],
  ['Rabu (lower body)', '±48 jam sebelum long run Sabtu. Kamis harus tetap benar-benar easy. Jika kaki berat, kurangi set/rep lower body atau pendekkan easy run.'],
  ['Gerakan tambahan', 'Strength A: side lunges 2×8/sisi atau lunges 2×8/kaki, bergantian; jangan keduanya pada minggu beban lari tinggi. Strength B: Russian twist 2×20 dtk atau flutter kicks 2×30 dtk, pilih satu saja jika masih segar.'],
  ['Alat', 'Sepasang dumbbell dan bangku/step. Tanpa dumbbell, tas ransel berisi buku bisa dipakai.'],
  ['Saat Ramadan', '2 set, beban ±90–95% dari M10, sisakan 2–3 rep. Lakukan setelah berbuka dan jeda makan besar.'],
  ['Hentikan bila', 'Nyeri tajam di sendi (terutama lutut dan punggung bawah). Pegal otot wajar, nyeri tajam tidak.']
 ],
 race: '2027-03-29',
 start: '2026-11-30',
 ramadan: '2027-02-08',
 lebaran: '2027-03-09'
};
// Selama Ramadan semua sesi dilakukan setelah berbuka
DATA.sessions.forEach(x => { if (x.d >= '2027-02-08' && x.d <= '2027-03-08' && !/Setelah berbuka/.test(x.pa)) x.pa += (/\.$/.test(x.pa) ? '' : '.') + ' Setelah berbuka.'; });