#!/usr/bin/env python3
"""Jalankan di folder HM Tracker (yang berisi app.js, extra.css, index.html, sw.js):
   python3 add_cycling.py
Taruh cycling.js di folder yang sama."""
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
    ("const VER = '1.3.0';", "const VER = '1.4.0';", 1),
    ("const ak = s => { const l = st.log[s.d]; return l && l.km ? l.km : km(s); };",
     "const isCy = s => /Cycling/.test(s.t);\nconst ak = s => { if (isCy(s)) return 0; const l = st.log[s.d]; return l && l.km ? l.km : km(s); };", 1),
    ("  if (l.km && l.min) {",
     "  if (l.km && l.min && isCy(s)) p.push(nk(l.km / l.min * 60) + ' km/jam');\n  else if (l.km && l.min) {", 1),
    ("if (hrOver(s)) p.push('⚠ di atas zona easy');",
     "if (hrOver(s)) p.push('⚠ di atas zona easy');\n  if (isCy(s) && l.hr && l.hr >= 150) p.push('⚠ di atas batas cycling easy (±150)');", 1),
    ("const ty = s => /Strength/.test(s.t) ? 'st' :", "const ty = s => /Strength/.test(s.t) ? 'st' : /Cycling/.test(s.t) ? 'cy' :", 1),
    ("rn: 'Lari' })", "rn: 'Lari', cy: 'Cycling' })", 1),
    ("run = km(x) > 0;", "run = km(x) > 0 || isCy(x);", 1),
    ('value="${l.km || km(x)}"', 'value="${l.km || km(x) || \'\'}"', 1),
    ("st.log[s.d].km >= 8 && st.log[s.d].min > 0);", "st.log[s.d].km >= 8 && st.log[s.d].min > 0 && !isCy(s));", 1),
    ("const runs = d.filter(s => st.log[s.d] && st.log[s.d].km && st.log[s.d].min);",
     "const runs = d.filter(s => !isCy(s) && st.log[s.d] && st.log[s.d].km && st.log[s.d].min);", 1),
    ("(km(s) ? '🏃 '", "(isCy(s) ? '🚴 ' : km(s) ? '🏃 '", 1),
    ("Math.max(45, Math.round(km(s) * 8.5))", "(isCy(s) ? (s.mn || 35) : Math.max(45, Math.round(km(s) * 8.5)))", 1),
    ("? 'SO' : '🏁'", "? 'SO' : /Cycling/.test(s.t) ? 'CY' : '🏁'", 1),
    ('ty-st">Strength</span></div>', 'ty-st">Strength</span><span class="cx ok ty-cy">Cycling</span></div>', 2),
    ("SO shakeout.", "SO shakeout · CY cycling.", 1),
])

with io.open('extra.css', 'a', encoding='utf-8') as f:
    f.write("\n:root{--t-cy:#0d9488}\n@media(prefers-color-scheme:dark){:root:not([data-theme=light]){--t-cy:#2dd4bf}}\n:root[data-theme=dark]{--t-cy:#2dd4bf}\n.ty-cy{--tc:var(--t-cy)}\n")
print('OK extra.css')

edit('index.html', [('<script src="data.js"></script>', '<script src="data.js"></script>\n<script src="cycling.js"></script>', 1)])
edit('sw.js', [("'hm-v1.3.0'", "'hm-v1.4.0'", 1), ("'data.js','app.js'", "'data.js','cycling.js','app.js'", 1)])
print('Selesai. Buka ulang app (versi 1.4.0).')