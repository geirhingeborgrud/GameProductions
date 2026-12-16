# GameProductions

Fire nettleserspill fra Kvernbitt Kraft. De fungerer på mobil (berøring) og på Mac/PC (tastatur, bredskjerm).

| Spill | Mappe | Taster på Mac/PC |
|---|---|---|
| Avisruta | `avisruta/` | piltaster, mellomrom kaster, P pause |
| Karate Kåre | `karate-kaare/` | piltaster, A S D Z X C |
| BreakDance | `breakdance/` | 1–6 eller Q W E A S D |
| Kommando-Knut | `kommando-knut/` | piltaster/WASD, mellomrom skyter, G granat |

Hvert spill er én selvstendig `index.html` og kan startes direkte fra sin mappe.
`index.html` i roten er felles startskjerm: Kvernbitt-introen, og spillenes logoer som startknapper (kilde: `src/start.html`).
Avisruta henter Three.js fra cdnjs og trenger derfor nett.

## Bygging

Kildene ligger i `src/`. `src/kk.js` er felles lydmotor, produsentintro og toppliste og flettes inn i hvert spill:

    python3 build.py

Rediger filene i `src/`, ikke de ferdige `index.html`-filene.
