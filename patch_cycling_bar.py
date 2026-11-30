#!/usr/bin/env python3
"""Patch v1.4.2 -> v1.4.3: progres bar cycling di bawah progres bar lari."""
import io

def edit(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    for old, new, n in pairs:
        c = s.count(old)
        assert c == n, f'{path}: "{old[:50]}" ditemukan {c}x, harusnya {n}x (sudah dipatch?)'
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8').write(s)
    print('OK', path)

CY_BLOCK = """${ss.some(isCy) ? `<div style="display:flex;justify-content:space-between;margin:14px 0 8px"><b>🚴 ${cp ? nk(c) + ' / ' + nk(cp) : nk(c)} km</b><span style="color:var(--mu)">${cs} selesai · ${cl} tersisa</span></div><div class="bar cy"><i style="width:${cp ? Math.min(100, Math.round(c / cp * 100)) : 0}%"></i></div>` : ''}<div class="split"><b>Total ${nk(a + c)} km</b></div>"""

edit('app.js', [
    ("const VER = '1.4.2';", "const VER = '1.4.3';", 1),

    # target km cycling dari teks plan, mis. "(±10 km)" atau "(±10–13 km)"
    ("const weekCy = w =>",
     "const cyTarget = s => { const m = isCy(s) && txt(s).match(/\\(±(\\d+)/); return m ? +m[1] : 0; };\n"
     "const weekCyPlan = w => S.filter(s => s.w === w).reduce((a, s) => a + cyTarget(s), 0);\n"
     "const weekCy = w =>", 1),

    # variabel tambahan di weekCard
    ("d = ss.filter(s => st.done[s.d]).length, c = weekCy(w);",
     "d = ss.filter(s => st.done[s.d]).length, c = weekCy(w), cp = weekCyPlan(w),\n"
     "    cs = ss.filter(s => isCy(s) && st.done[s.d]).length, cl = ss.filter(s => isCy(s) && pend(s)).length;", 1),

    # label bar lari
    ("<b>${nk(a)} / ${nk(p)} km</b>", "<b>🏃 ${nk(a)} / ${nk(p)} km</b>", 1),

    # ganti baris split lama dengan bar cycling + total
    ('<div class="split"><span class="sr">🏃 Lari ${nk(a)} km</span><span class="sc">🚴 Cycling ${nk(c)} km</span><b>Total ${nk(a + c)} km</b></div>',
     CY_BLOCK, 1),
])

with io.open('extra.css', 'a', encoding='utf-8') as f:
    f.write("\n.bar.cy i{background:var(--t-cy)}\n")
print('OK extra.css')

edit('sw.js', [("'hm-v1.4.2'", "'hm-v1.4.3'", 1)])
print('Selesai. Buka ulang app (versi 1.4.3).')