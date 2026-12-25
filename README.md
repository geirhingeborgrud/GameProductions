# GameProductions

Seks nettleserspill fra Kvernbitt Kraft. De fungerer på mobil (berøring) og på Mac/PC (tastatur, bredskjerm).

| Spill | Mappe | Taster på Mac/PC |
|---|---|---|
| Avisruta | `avisruta/` | piltaster, mellomrom kaster, P pause |
| Karate Kåre | `karate-kaare/` | piltaster, A S D Z X C |
| BreakDance | `breakdance/` | 1–6 eller Q W E A S D |
| HV-Gubbs | `hv-gubbs/` | piltaster/WASD, mellomrom skyter, G granat |
| Sølvgruva | `solvgruva/` | 1 spiller: piltaster/WASD og mellomrom · 2 spillere: WASD+F og piltaster+Enter |
| Ammodisken | `ammodisken/` | piltaster opp/ned, mellomrom sender eske |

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

`dist/` inneholder startskjermen og de seks spillene, uten kildene. Topplistene lagres i nettleseren på hver enhet.

## Flere utviklere: spill under egen logo

Andre utviklere legger spillene sine i `partnere/<produsent>/`. `build.py` finner dem selv og viser dem i en egen seksjon på startskjermen, under produsentens logo.

    partnere/
      min-produsent/            mappenavn: små bokstaver, tall og bindestrek
        produsent.json          {"navn": "...", "slagord": "..."}
        logo.svg                produsentens logo (kvadratisk)
        mitt-spill/
          spill.json            {"navn": "...", "undertittel": "...", "toppscore": "mitt-spill-topp10"}
          logo.svg              spillets logo til kortet (320 × 150)
          index.html            selve spillet, én selvstendig fil
          ...                   egne bilder, lyd og skript kan ligge ved siden av

`partnere/_eksempel/` er en ferdig mal: kopier mappen, gi den nytt navn uten understrek, og bytt innholdet. Mapper som starter med `_` bygges ikke.

**Slik bidrar du**

1. Få tilgang til repoet (eieren legger deg til under Settings → Collaborators).
2. Lag en gren, legg spillet ditt i `partnere/<produsent>/<spill>/`, og kjør `python3 build.py` for å se det på startskjermen (`index.html` i roten).
3. Send en pull request mot `main`. Når den er flettet inn, legges spillet ut.

**Krav til spillet**

- Én `index.html` som virker alene, på mobil og PC. Ingen byggetrinn; `src/kk.js` er ikke nødvendig.
- Egne figurer, navn, grafikk og musikk. Ingen kopier av eksisterende spill.
- En lenke tilbake til startskjermen: `../../../index.html`.
- Rør bare din egen mappe under `partnere/`.

**Samlet toppscore (valgfritt)**

Oppgi en nøkkel i `spill.json` (`"toppscore"`), og lagre de ti beste i `localStorage` under den nøkkelen som en JSON-liste: `[{"n": "NAVN", "s": 1234, "r": 1}]` (`n` navn, `s` poeng, `r: 1` ekte spiller). Startskjermen viser de tre beste. Se `partnere/_eksempel/mitt-spill/index.html`.
