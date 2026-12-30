# Verborgen Voorwerpen

Een zoekspel voor in de browser: vind de verborgen voorwerpen in drukke, getekende scènes.
Werkt op telefoon, tablet en computer. Er is niets te installeren.

**Spelen:** https://marco-brok.github.io/verborgen-voorwerpen/

## Hoe het werkt

- Elke ronde kiest het spel 8 willekeurige voorwerpen uit een scène, dus elke ronde is anders.
- Tik of klik op een voorwerp om het te vinden. Een misser kost 10 seconden.
- Zoom in met knijpen, het muiswiel of dubbeltikken, en sleep om rond te kijken.
- Je hebt 3 hints per ronde. Een hint kost 15 seconden.
- Je beste tijd en sterren worden in je browser bewaard.

## Soorten rondes

Bij het vrije zoeken kies je zelf wat er in het bakje staat: **Woorden**, **Plaatjes** (voor wie nog niet kan lezen),
**Schaduw** of **Raadsel**. De regels per soort staan in `js/roundtypes.js`.

## Puzzels

Naast het zoekspel staan er losse puzzels op het tabblad Spelen, elk in een eigen bestand (`js/puzzle-<naam>.js`).
Voor klein en groot: **Kleurplaat** (68 platen uit de tekeningen van het spel, met emmer en kwast), **Wat is er weg?**
(een doek over de tafel, en dan is er iets weg), **Van punt naar punt** (47 tekeningen om al tellend te ontdekken),
**Pips doolhof** (eindeloos veel, van klein tot flink lastig), **Memory** en **Knikkerbaan** (zet plankjes, bochten en trampolines neer en laat de knikker los). Om even bij na te denken: **Zoek de verschillen**,
**Spoorbaan** (draai de rails tot de trein kan rijden, eindeloos veel banen; op Meester haal je de reizigers op volgorde op, en op Grootmeester zit de baan vol bochten en valse bruggen), **Waterleiding** (leg buizen van kraan naar bloem, zonder te kruisen, tot de hele tuin water heeft), **Opruimen maar** (voor kinderen van 3 en 4: speelgoed in de goede mand slepen), **Parkeerplaats** (schuif de auto's opzij tot de rode naar buiten kan), **Schaduwen** (welke schaduw hoort bij welk plaatje, voor de kleinsten), **Wat hoort bij elkaar?** (paren zoeken, en wie er niet bij hoort), **Kruiswoordpuzzel** (in het Nederlands, met een eigen toetsenbord), **Cryptogram** (met woordgrapjes), **Bubblepop** (bubbels schieten, onder Minigames), **Kleuren gieten** (giet van buis naar buis tot elke buis één kleur heeft, ook onder Minigames), **Pong** (tegen Pip of met z'n tweeën op één scherm, ook onder Minigames), **Pip de robot** (een programma van pijltjes maken), **Spiegelstralen** (spiegels draaien tot alle lampen branden), **Pakhuis** (duw de kisten op hun plek, trekken kan niet), **Rugzak inpakken** (past alles erin?), **Legpuzzel** en **Plaatjessudoku**.

## Dagpuzzel

Elke dag is er één puzzel, voor iedereen dezelfde: dezelfde scène en dezelfde 8 voorwerpen. Er is geen server
voor nodig, want de puzzel volgt uit de datum (Nederlandse tijd). Je eerste poging telt. Daarna kun je
oefenen, maar dat telt niet mee. Je reeks houdt bij hoeveel dagen op rij je hebt gespeeld, en met **Deel**
kopieer of deel je je uitslag.

## Speurzaken

Een speurzaak is een los detectiveverhaal van ongeveer een kwartier, onder **Verhaal**. Je zoekt sporen in een
paar kamers, luistert naar wat iedereen zegt, streept gezichten weg op je speurbord en wijst iemand aan. Er is
geen tijd en geen straf. Kies **Samen** (met hulp, fijn met kinderen) of **Zelf speuren** (lastiger). Er zijn
twee zaken: *Het winterdorpje* en *Eén eend te veel*. Wil je ze zelf nog oplossen? Lees dan niets in `js/cases/`.

## Verstop het zelf

Onder **Spelen** verstop je zelf acht dingen in een kamer: tik of sleep, draai, maak groter of kleiner. Het spel let op dat
alles te zien blijft. Daarna stuur je iemand de link, of laat je een QR-code scannen. Alles staat in die link zelf, dus er is geen server of account nodig.
Een link opent meestal in de browser. Wie het spel op het beginscherm heeft staan, kan hem daar plakken bij **Link gekregen?**.

## Spelers

Speel je met meer mensen op één apparaat? Maak dan voor iedereen een speler: een dier, een naam en een niveau om mee te
beginnen (*Ik lees nog niet*, *Ik lees al* of *Ik wil iets lastigers*). Ieder heeft eigen sterren, medailles, een eigen album,
eigen verhalen en een eigen dagpuzzel. Wisselen doe je met het dier bovenaan of bij **Instellingen → Spelers**; bij een nieuw
bezoek vraagt het spel wie er speelt. Alles blijft op het apparaat zelf. Wat er al gespeeld was, hoort bij de eerste speler.

## Meten zonder namen

Het spel telt met [Umami](https://umami.is) welke spellen worden begonnen en afgemaakt, op welk niveau en in welke kamer. Namen
van spelers, sterren en links gaan nooit mee, en er zijn geen cookies. Uitzetten kan bij **Instellingen → Privacy**; daar staat
ook wat de teller wel ziet. Wie zonder internet speelt, wordt niet geteld. De code staat in `js/measure.js`, en
`node tools/measure-check.mjs` controleert wat er verstuurd wordt.

## Als app op je telefoon

Op iPhone: deelknop → **Zet op beginscherm**. Het spel opent dan schermvullend, zonder browserbalk.
Na één bezoek met internet werkt het ook offline, dankzij een service worker (`sw.js`). Die haalt online
altijd eerst de nieuwste versie op, zodat je nooit op een oude versie blijft hangen.

## Techniek

Gewone HTML, CSS en JavaScript-modules zonder build-stap en zonder afhankelijkheden. Alle tekeningen
zijn SVG die in code is getekend (`js/scenes/*.js`), dus er zijn geen afbeeldingsbestanden.
De workflow in `.github/workflows/pages.yml` zet de repo bij elke push naar `main` op GitHub Pages.

Lokaal draaien (ES-modules hebben een server nodig, `file://` werkt niet):

```bash
python3 -m http.server 8000
# open http://localhost:8000   (voeg ?sw=1 toe om de offline-modus lokaal te testen)
```

Een nieuwe scène toevoegen: zie [`CONTRACT.md`](CONTRACT.md) en zet de id in `js/scenes/index.js`.
`tools/preview.html?scene=<id>&debug=1` laat alle verborgen voorwerpen zien.
