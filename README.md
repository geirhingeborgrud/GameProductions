# GameProductions

Fem nettleserspill fra Kvernbitt Kraft. De fungerer på mobil (berøring) og på Mac/PC (tastatur, bredskjerm).

| Spill | Mappe | Taster på Mac/PC |
|---|---|---|
| Avisruta | `avisruta/` | piltaster, mellomrom kaster, P pause |
| Karate Kåre | `karate-kaare/` | piltaster, A S D Z X C |
| BreakDance | `breakdance/` | 1–6 eller Q W E A S D |
| HV-Gubbs | `hv-gubbs/` | piltaster/WASD, mellomrom skyter, G granat |
| Trollgruva | `trollgruva/` | 1 spiller: piltaster/WASD og mellomrom · 2 spillere: WASD+F og piltaster+Enter |

Hvert spill er én selvstendig `index.html` og kan startes direkte fra sin mappe.
`index.html` i roten er felles startskjerm: Kvernbitt-introen, og spillenes logoer som startknapper (kilde: `src/start.html`).
Avisruta henter Three.js fra cdnjs og trenger derfor nett.

## Bygging

Kildene ligger i `src/`. `src/kk.js` er felles lydmotor, produsentintro og toppliste og flettes inn i hvert spill:

    python3 build.py

Rediger filene i `src/`, ikke de ferdige `index.html`-filene.

## Netlify

Repoet er klart for Netlify (`netlify.toml`): byggkommando `python3 build.py`, publiseringsmappe `dist`.

- **Fra GitHub:** Netlify → Add new site → Import an existing project → velg dette repoet. Innstillingene leses fra `netlify.toml`.
- **Uten GitHub:** kjør `python3 build.py` og dra mappen `dist/` inn på https://app.netlify.com/drop.

`dist/` inneholder startskjermen og de fem spillene, uten kildene. Topplistene lagres i nettleseren på hver enhet.
