#!/usr/bin/env python3
"""Patch v1.4.1 -> v1.4.2: mileage mingguan dipisah Lari vs Cycling."""
import io

def edit(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    for old, new, n in pairs:
        c = s.count(old)
        assert c == n, f'{path}: "{old[:50]}" ditemukan {c}x, harusnya {n}x (sudah dipatch?)'
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8').write(s)
    print('OK', path)

edit('app.js', [
    ("const VER = '1.4.1';", "const VER = '1.4.2';", 1),

    # km cycling aktual (hanya dari catatan; plan cycling tidak punya km)
    ("return l && l.km ? l.km : km(s); };\nconst target",
     "return l && l.km ? l.km : km(s); };\n"
     "const ck = s => { if (!isCy(s)) return 0; const l = st.log[s.d]; return l && l.km ? l.km : 0; };\n"
     "const target", 1),

    # helper km cycling per minggu
    ("const weekAct = w =>",
     "const weekCy = w => S.filter(s => s.w === w && st.done[s.d]).reduce((a, s) => a + ck(s), 0);\n"
     "const weekAct = w =>", 1),

    # kartu minggu: tampilkan split
    ("const left = ss.filter(pend).length, d = ss.filter(s => st.done[s.d]).length;",
     "const left = ss.filter(pend).length, d = ss.filter(s => st.done[s.d]).length, c = weekCy(w);", 1),
    ('Math.round(a / p * 100)) : 0}%"></i></div>',
     'Math.round(a / p * 100)) : 0}%"></i></div>'
     '<div class="split"><span class="sr">🏃 Lari ${nk(a)} km</span><span class="sc">🚴 Cycling ${nk(c)} km</span><b>Total ${nk(a + c)} km</b></div>', 1),

    # ringkasan mingguan
    ("if (tk && tm) L.push(",
     "if (weekCy(w)) L.push(`Cycling: ${nk(weekCy(w))} km`);\n  if (tk && tm) L.push(", 1),

    # CSV
    ("st.done[s.d] ? ak(s) : ''", "st.done[s.d] ? (isCy(s) ? ck(s) : ak(s)) : ''", 1),

    # grafik: batang aktual bertumpuk
    ("function chart(L, A, B, line, ref) {", "function chart(L, A, B, line, ref, C) {", 1),
    ("Math.max(...A, ...B.filter(v => v != null), ref || 0, 1) * 1.1",
     "Math.max(...A, ...B.map((v, i) => (v || 0) + (C ? C[i] : 0)), ref || 0, 1) * 1.1", 1),
    ('height="${H - b - y(v)}" class="${c}"/>`);',
     'height="${H - b - y(v)}" class="${c}"/>`);\n'
     '    if (!line && C && C[i] > 0) g += `<rect x="${p + bw * (i + .5)}" y="${y(B[i] + C[i])}" width="${bw * .36}" height="${y(B[i]) - y(B[i] + C[i])}" class="bc"/>`;', 1),

    ("const lr = weeks.map(w => S.find(s => s.w === w && /Run 3|RACE/.test(s.t)));",
     "const wc = weeks.map(w => weekCy(w));\n  const lr = weeks.map(w => S.find(s => s.w === w && /Run 3|RACE/.test(s.t)));", 1),
    ("chart(weeks, wp, wa, false)", "chart(weeks, wp, wa, false, 0, wc)", 1),
    ("■ Aktual</span>", "■ Lari</span><span style=\"color:var(--t-cy)\">■ Cycling</span>", 1),
    ("Km mingguan: plan vs aktual", "Km mingguan: plan vs aktual (lari + cycling)", 1),
])

with io.open('extra.css', 'a', encoding='utf-8') as f:
    f.write("\n.bc{fill:var(--t-cy)}\n"
            ".split{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;margin-top:10px}"
            ".split .sr{color:var(--ac)}.split .sc{color:var(--t-cy)}.split b{margin-left:auto}\n")
print('OK extra.css')

edit('sw.js', [("'hm-v1.4.1'", "'hm-v1.4.2'", 1)])
print('Selesai. Buka ulang app (versi 1.4.2).')