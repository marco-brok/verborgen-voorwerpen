// Zaak 1: Het winterdorpje. DATA ONLY. If you still want to solve it: stop reading here.
//
// Who says what, where the traces lie, what counts as proof and what people answer. js/casemode.js plays
// it, js/speurbord.js is the board, winterdorpje-art.js and winterdorpje-faces.js have the drawings.
// `node tools/check-case.mjs` proves that there is exactly one culprit, also without any single clue.
//
// What happened: professor Bloem wanted to look through a little window of the painting, with his nose on
// it. It fell, the frame cracked and a corner rolled down to the hall. He took the painting along to mend it
// (glue in the open workshop), came back for his magnifying glass, and while you search the workshop he
// wraps it up and puts it by the baker's oven to dry. He had no string, so he used his bow tie.
//
// The drawings are evidence, so nothing here may say something the room does not show: the crown is always in
// its case (pin), the big painting has one ship, the village has three yellow windows, it is small but not
// the smallest painting there, there are kites under the ceiling, and no stairs in sight (they are past the bear).

export const CASE = {
  id: 'winterdorpje',
  nr: 1,
  title: 'Het winterdorpje',
  tagline: 'Een schilderij is weg uit het museum. Wie nam het mee?',
  helper: 'harm',                                  // gives the hints
  people: {
    harm: 'Zaalwacht Harm', juf: 'Juf Noor', pip: 'Pip', regel: 'Speurregel',
    bloem: 'Professor Bloem', sjaak: 'Koopman Sjaak', tol: 'Mevrouw Tol', saar: 'Bakker Saar',
  },
  fromPip: { bloem: 'professor', sjaak: 'koopman', tol: 'winkelier', pip: 'pip' },      // their portraits in js/pip.js
  suspects: ['bloem', 'sjaak', 'tol', 'saar'],
  culprit: 'bloem',
  // The same person in the evening (steps with `evening`), when that is another portrait.
  evening: { bloem: 'bloemavond' },
  // What is on the photos, for who cannot see it. Everybody is described in the same way; nobody says what is different.
  looks: {
    bloem: 'Wit haar, een bril, een witte snor en een groene strik.', bloemavond: 'Wit haar, een bril, een witte snor en een open kraag.',
    sjaak: 'Een paarse hoed met een veer, een snor en een rode sjaal.', tol: 'Rood haar, een gele haarband, gouden oorbellen en een ketting.',
    saar: 'Een witte koksmuts, donkere krullen, meel op haar wang en een gestreept schort.',
  },

  // Who each clue leaves over (tools/check-case.mjs). `cards`: where the player sees it.
  proof: {
    letters: { cards: ['briefje', 'boek'], fits: ['bloem', 'saar'] },
    schoon: { cards: ['hand', 'boek', 'boekje', 'briefje', 'lijm', 'pakje'], fits: ['bloem', 'sjaak', 'tol'] },
    strik: { cards: ['pakje'], fits: ['bloem'] },
    hoekje: { cards: ['hoekje'], fits: ['bloem'] },
  },

  print: { card: 'boekje', alt: 'Een witte hand op het bord' },      // with that card the baker leaves her hand on the board as well

  // The evidence. `alt` says what the picture shows, for who cannot see it. `stamp` and `said` come with it.
  cards: {
    plek: { nr: 1, title: 'De lege plek', text: 'Hier hing het winterdorpje. De gouden kroon beneden ligt er nog.',
      alt: 'Een lichte rechthoek op rood behang, met een spijker erboven.' },
    hoekje: { nr: 2, title: 'Het gouden hoekje', text: 'Een afgebroken hoekje van een lijst. Het lag recht onder de lege plek. Het goud laat los.',
      alt: 'De hoek van een gouden lijst, met een ronde knop. Er vallen schilfers af.',
      stamp: 'Dit weet alleen jij', said: { who: 'harm', text: 'Dit blijft tussen ons. De anderen vertel ik alleen dat het schilderij weg is.' } },
    hand: { nr: 3, title: 'De witte hand', text: 'Een witte hand van meel, op de leuning. Vlak onder de lege plek.',
      alt: 'De houten leuning, met de afdruk van een witte hand.' },
    boek: { nr: 4, title: 'Het gastenboek', text: 'Wie naar boven gaat, schrijft hier zijn naam.',
      alt: 'Vier namen. Sjaak en Mevr. Tol: losse blokletters. Saar en Prof. Bloem: schuine letters aan elkaar, met krullen. Naast Saar staat een witte duim.' },
    briefje: { nr: 5, title: 'Het briefje', text: '"Lijm gebruikt. Morgen krijg je nieuwe. Dank je wel!" Een schoon briefje, met een schilfertje goud erop.',
      alt: 'Een geel briefje met schuine letters aan elkaar, met krullen.' },
    lijm: { nr: 6, title: 'De lijm', text: '"Een nacht laten drogen, vlak bij een warme oven." De fles is schoon. In het zaagsel onder de lamp liggen schilfers goud.',
      alt: 'Een witte fles lijm. Op het etiket een maan en een oven met een brood. Daarnaast goudschilfers rond een rechthoek in het zaagsel.',
      said: { who: 'pip', text: 'Een warme oven? Ik ruik brood. Krah!' } },
    boekje: { nr: 7, title: 'Jouw speurboekje', text: 'Flats! Een grote witte hand, midden op de kaft.',
      alt: 'Een speurboekje met de afdruk van een witte hand.' },
    pakje: { nr: 8, title: 'Het pakje', text: 'Een plat pakje, precies zo groot als de lege plek. Eén hoek is ingedeukt. Het papier is schoon.',
      alt: 'Een donkerblauw pakje met een groen lint, vast met een platte strik met een donkere knoop. Er zit geen vlekje op.',
      said: { who: 'harm', text: 'Laat het dicht en zeg nog niets. Eerst wil ik horen wat ze te vertellen hebben.' } },
  },

  // A room is a COPY of the scene with the case's drawings in it; js/scenes itself never changes.
  // traces: middle and radius in the room. front: drawn over the foreground. stays: it does not leave the
  // room when it is found. Objects and Pip never lie on a trace (js/casemode.js leaves those places out).
  // pin: this object has to be at that place (0 = its own, k = spots[k - 1]).
  rooms: {
    museum: {
      scene: 'museum', pin: { kroon: 0, appel: 0 },
      traces: {
        plek: { x: 645, y: 262, r: 46, stays: true, ask: 'Waar hing het winterdorpje? Tik op de lege plek.' },
        hoekje: { x: 675, y: 845, r: 26, ask: 'Wat glimt er op de rode loper beneden?' },
        hand: { x: 618, y: 340, r: 24, front: true, stays: true, ask: 'Wat zit er op de leuning, onder de lege plek?' },
        boek: { x: 764, y: 818, r: 48, stays: true, ask: 'Waar schrijf je hier je naam in?' },
      },
    },
    werkplaats: {
      scene: 'werkplaats', pin: {},
      traces: {
        briefje: { x: 1002, y: 349, r: 28, ask: 'Welk briefje hangt er tussen het gereedschap?' },
        lijm: { x: 740, y: 575, r: 22, stays: true, ask: 'Waar zit de lijm van mevrouw Tol in?' },
      },
    },
    bakkerij: {
      scene: 'bakkerij', pin: {},
      traces: {
        pakje: { x: 1313, y: 898, r: 50, ask: 'Wat hoort er niet bij het hout onder de oven?' },
      },
    },
  },

  // Played from top to bottom. `only`: this step is for one of the two levels. `next`: what the board's
  // button says when the player comes back here. `keep`: this line stays under that person's photo.
  steps: [
    { id: 'weg', kind: 'talk', room: 'museum', next: 'Begin de zaak', go: 'Ik zoek het uit',
      panels: [
        { who: 'harm', text: 'Er is een schilderij weg! Ons winterdorpje. Een kleintje, maar het mooiste dat we hebben.' },
        { who: 'harm', text: 'Vanochtend hing het er nog. En ik heb de hele dag geen oog dichtgedaan!' },
        { who: 'pip', text: 'Krah! Deze keer was ik het niet. Dat schilderij is groter dan ik!' },
        { who: 'regel', text: 'Wat je in de tekening ziet, is altijd waar. Wat mensen zeggen, is niet altijd waar.' } ] },
    { id: 'kijk', kind: 'room', room: 'museum', next: 'Naar het museum', lead: 'Zoek de lege plek, boven bij de schilderijen.', things: [], traces: ['plek'] },
    { id: 'juf', kind: 'talk', room: 'museum', next: 'Luister verder', go: 'Verder',
      panels: [
        { who: 'juf', text: 'Meneer Harm sliep heerlijk. We hebben heel zachtjes gedaan.' },
        { who: 'juf', text: 'Wij staan al de hele dag bij de beer. Wie naar boven wil, moet langs ons. Mijn klas bleef beneden.' },
        { who: 'juf', text: 'Er gingen maar vier mensen naar boven, één voor één. Allemaal met een grote tas.' },
        { who: 'juf', text: 'En Pip? Die at de hele dag mee uit onze broodtrommels.' },
        { who: 'harm', text: 'Goed dan. Ik rustte mijn ogen even uit. Een uurtje. Of vier.' } ] },
    { id: 'vier', kind: 'pin', next: 'Verder', go: 'Zoeken in het museum',
      text: 'Eén van deze vier nam het schilderij mee. Helemaal alleen.' },
    { id: 'museum', kind: 'room', room: 'museum', next: 'Zoek in het museum', lead: 'Zoek wat 4 bezoekers kwijt zijn, en 3 sporen.',
      things: ['vergrootglas', 'munt', 'potlood', 'appel'], traces: ['hoekje', 'hand', 'boek'] },
    { id: 'terug', kind: 'talk', room: 'museum', next: 'Geef alles terug', go: 'Verder',
      panels: [
        { who: 'bloem', item: 'vergrootglas', keep: true, text: 'Mijn vergrootglas! Kunst moet je van heel dichtbij bekijken. Met je neus erop.' },
        { who: 'sjaak', item: 'munt', keep: true, text: 'Mijn geluksmunt! Ik keek boven alleen naar dat grote doek met de drie zeilschepen.' },
        { who: 'tol', item: 'potlood', keep: true, text: 'Mijn potlood! Ik tekende de vliegers aan het plafond na, voor mijn winkel.' },
        { who: 'saar', item: 'appel', keep: true, text: 'Mijn appel! Ik stond lang bij dat dorpje. Zo lekker koel. Bij mij is het altijd heet.' } ] },
    { id: 'schepen', kind: 'quiz', next: 'Klopt wat Sjaak zegt?', ask: 'Klopt wat Sjaak zegt? Kijk in de tekening.',
      quote: { who: 'sjaak', text: 'Ik keek boven alleen naar dat grote doek met de drie zeilschepen.' },
      view: { room: 'museum', box: [592, 204, 304, 164], alt: 'Een groot schilderij van de zee, met één zeilschip. Links ervan is de lege plek.' },
      options: [{ id: 'ja', text: 'Ja, dat klopt' }, { id: 'nee', text: 'Nee, dat klopt niet' }], right: 'nee',
      wrong: [{ who: 'harm', text: 'Kijk nog eens naar dat grote doek. Hoeveel schepen tel jij?' }],
      hints: ['Kijk naar het grote schilderij, rechts van de lege plek.', 'Tel de schepen. Het is er maar één.'],
      after: [
        { who: 'sjaak', keep: true, text: 'Goed dan. Ik had mijn ogen dicht. Ik heb hoogtevrees!' },
        { who: 'regel', text: 'Harm jokte. Sjaak jokte. Maar wie jokt, is nog geen dief.' } ] },
    { id: 'gevoel', kind: 'trust', next: 'Wie vertrouw jij het minst?', ask: 'Wie vertrouw jij het minst?', note: 'Er is geen fout antwoord. Ik onthoud het voor je.' },
    { id: 'tol', kind: 'talk', room: 'werkplaats', next: 'Naar de werkplaats', go: 'Zoeken!',
      panels: [
        { who: 'tol', text: 'Kom gauw binnen! De deur is nooit op slot, en nu is er iets geks gebeurd.' },
        { who: 'tol', text: 'Iemand heeft aan mijn lijm gezeten! En ik mis ook nog drie dingen.' } ] },
    { id: 'werkplaats', kind: 'room', room: 'werkplaats', next: 'Zoek in de werkplaats', lead: 'Zoek 3 stukjes speelgoed en 2 sporen.',
      things: ['knikker', 'dobbelsteen', 'fluitje'], traces: ['briefje', 'lijm'] },
    { id: 'letters', kind: 'cross', next: 'Wie schreef het briefje?', cards: ['briefje', 'boek'], out: ['sjaak', 'tol'],
      ask: 'Wie schreef dit briefje níét? Vergelijk de letters en streep weg.',
      wrong: 'Dat klopt nog niet. Wie schreef het níét? Staan de letters los, of zitten ze aan elkaar?',
      short: 'Er kan nog iemand weg. Kijk nog eens goed naar de letters.',
      // Only in Samen: the face itself answers at once.
      live: {
        bloem: 'Hé! Zo schrijf ik juist wél.', saar: 'Wacht eens! Zulke krullen maak ik ook.',
        sjaak: 'Klopt! Mijn letters staan altijd los.', tol: 'Klopt! En ik bedank mezelf niet voor mijn eigen lijm.' },
      hints: ['Leg kaart 5 naast kaart 4: het briefje naast het gastenboek.', 'Op het briefje zitten de letters aan elkaar, met krullen. Bij twee namen niet.'],
      after: [{ who: 'harm', text: 'Goed gezien. Dan blijven er twee over: professor Bloem en bakker Saar.' }] },
    { id: 'avond', kind: 'talk', room: 'bakkerij', evening: true, next: 'Naar de bakkerij', go: 'Een hand geven',
      panels: [
        { who: 'harm', text: 'Ik heb ze alle vier gevraagd om vanavond naar de bakkerij te komen. Warm brood lust iedereen.' },
        { who: 'saar', text: 'Welkom! Geef me een hand.' } ] },
    { id: 'flats', kind: 'card', room: 'bakkerij', evening: true, next: 'Geef Saar een hand', card: 'boekje' },
    { id: 'meel', kind: 'talk', room: 'bakkerij', evening: true, next: 'Luister verder', go: 'Zoeken!',
      panels: [
        { who: 'saar', keep: true, text: 'Sorry! Dat meel gaat er de hele dag niet af. Alles wat ik aanraak, wordt wit.' },
        { who: 'saar', text: 'Help je even zoeken? Iedereen loopt hier in en uit, en ik ben van alles kwijt.' } ] },
    { id: 'bakkerij', kind: 'room', room: 'bakkerij', evening: true, next: 'Zoek in de bakkerij', lead: 'Zoek 3 dingen van Saar en 1 spoor.',
      things: ['garde', 'ei', 'stroopwafel'], traces: ['pakje'] },
    { id: 'vraag', kind: 'ask', evening: true, next: 'Naar de tafel', ask: 'Wat zou je tegen de dief zeggen?', note: 'Iedereen zit aan tafel. Tik op een gezicht om het te vragen.', go: 'Ik weet genoeg',
      lines: {
        tol: 'Breng het terug. En blijf voortaan van mijn lijm af.',
        bloem: 'Breng het terug. Om zo\'n hoekje wordt heus niemand boos.',
        saar: 'Breng het terug. Ik mis dat dorpje nu al.',
        sjaak: 'Breng het terug! Dan zeg ik eerlijk wat het waard is.' } },
    { id: 'kwijt', kind: 'photos', only: 'samen', evening: true, next: 'Kijk naar de foto\'s', ask: 'Wie is er iets kwijt?', note: 'Vergelijk de foto\'s van vanmiddag en vanavond.', right: 'bloem',
      wrong: [{ who: 'harm', text: 'Nee, daar is alles er nog. Kijk nog eens goed.' }],
      hints: ['Kijk bij iedereen onder de kin.', 'Vanmiddag droeg professor Bloem nog een groene strik.'],
      after: [{ who: 'harm', text: 'Zijn strik is weg! Waar heb je die vanavond nog meer gezien?' }] },
    { id: 'dader', kind: 'accuse', evening: true, next: 'Wijs de dader aan', ask: 'Wie nam het winterdorpje mee?',
      note: { samen: 'Wijs iemand aan. Mis is niet erg, dan zoeken we verder.', zelf: 'Wijs iemand aan en leg er één kaart bij die dat laat zien. Mis is niet erg.' },
      // The right face with one of these cards. Then what Harm says to it.
      good: {
        pakje: [{ who: 'harm', text: 'Dat is zijn strik, om het pakje! Vanmiddag droeg hij hem nog.' }],
        hoekje: [{ who: 'harm', text: 'Hij had het over een hoekje. En daar wisten alleen wij van!' }],
        briefje: [{ who: 'harm', text: 'Klopt, zo schrijft hij. Maar hij is niet de enige.' }],
        boek: [{ who: 'harm', text: 'Klopt, zo schrijft hij. Maar hij is niet de enige.' }] },
      vague: [{ who: 'harm', text: 'Dat zou kunnen. Maar dat zie je niet aan deze kaart. Wat hoort alleen bij hem?' }],
      samen: [{ who: 'harm', text: 'Kijk, om het pakje zit zijn strik! Vanmiddag droeg hij hem nog.' }],
      wrong: {
        sjaak: [{ who: 'sjaak', text: 'Ik? Met die trillende knieën? Ik zag niet eens dat er schilderijen hingen!' }, { who: 'harm', text: 'En zijn letters staan los. Leg dat maar eens naast het briefje.' }],
        tol: [{ who: 'tol', text: 'Mezelf bedanken voor mijn eigen lijm? Zo beleefd ben ik nou ook weer niet!' }, { who: 'harm', text: 'Kijk nog eens naar de letters op het briefje.' }],
        saar: [{ who: 'saar', text: 'Geef me nog eens een hand. Flats! Zie je? Zo gaat het met alles.' }, { who: 'harm', text: 'Bekijk dat pakje nog eens. Wat zie je er níét op?' }] },
      // After three wrong faces Harm brings out the photos of step `kwijt`.
      help: { after: 3, step: 'kwijt', say: [{ who: 'harm', text: 'Vanavond is er iets anders dan vanmiddag. Kijk maar goed naar de foto\'s.' }] },
      hints: ['Luister nog eens naar wat iedereen aan tafel zei. Wie weet er te veel?', 'Alleen jij en ik wisten van het gouden hoekje.'] },
    { id: 'niet', kind: 'pair', only: 'zelf', twin: 'nietsamen', evening: true, next: 'Waarom was het Saar niet?', about: 'saar', ask: 'Bakker Saar schrijft net als Bloem. Waarom was zij het niet?', note: 'Leg twee kaarten naast elkaar die dat samen laten zien.',
      sets: [['hand', 'boek', 'boekje'], ['briefje', 'lijm', 'pakje']],       // one of each
      toward: ['hoekje'], towardSay: [{ who: 'harm', text: 'Goed gezien, dat wijst naar de professor. Maar wat laat zien dat het Saar niet was?' }],
      wrong: [
        [{ who: 'harm', text: 'Goed gekeken. Maar waaraan zie je dat het Saar niet was?' }],
        [{ who: 'harm', text: 'Wat gebeurt er met alles wat ze aanraakt? Zoek iets wits en iets schoons.' }] ],
      hints: ['Kijk nog eens naar kaart 7. Wat gebeurt er als Saar iets aanraakt?', 'Leg iets wits naast iets schoons.'],
      after: [{ who: 'harm', text: 'Precies! Alles wat Saar aanraakt, wordt wit. En dit bleef schoon.' }] },
    { id: 'nietsamen', kind: 'quiz', only: 'samen', twin: 'niet', evening: true, next: 'Waarom was het Saar niet?', ask: 'En waarom was het Saar niet? Wat zie je níét op het pakje?', card: 'pakje',
      options: [{ id: 'strik', text: 'Een strik' }, { id: 'hand', text: 'Een witte hand' }, { id: 'deuk', text: 'Een deukje' }], right: 'hand',
      wrong: [{ who: 'harm', text: 'Dat zit er juist wél op. Kijk nog eens goed.' }],
      hints: ['Alles wat Saar aanraakt, wordt wit.', 'Er zit geen witte hand op het pakje.'],
      after: [{ who: 'harm', text: 'Precies! Alles wat Saar aanraakt, wordt wit. En dit pakje bleef schoon.' }] },
    { id: 'slot', kind: 'end', room: 'bakkerij', evening: true, next: 'Hoor hoe het afloopt',
      confess: [
        { who: 'bloem', face: 'bloemrood', text: 'Ja. Ik was het. Ik keek door zo\'n geel raampje, met mijn neus erop. Bons! Daar viel het.' },
        { who: 'bloem', face: 'bloemrood', text: 'Al veertig jaar zeg ik: voorzichtig met oude dingen! Ik durfde het niet te vertellen.' },
        { who: 'bloem', face: 'bloemrood', text: 'Toen jij mij mijn vergrootglas gaf, zat het schilderij in mijn tas.' },
        { who: 'harm', text: 'En ik... ik sliep.' },
        { who: 'saar', text: 'Kom. Eerst warm brood voor iedereen. En dan gaat dat pakje open.' },
        { who: 'bloem', face: 'bloemrood', text: 'De barst is gelijmd en droogt hier bij de oven. Maar het laatste hoekje vond ik nergens.' } ],
      frame: { text: 'Jij wel. Je hebt het al sinds vanmiddag.', go: 'Leg het hoekje erop', done: 'Klik! Het winterdorpje is weer heel.', next: 'Kijk door het vergrootglas',
        alt: 'Het winterdorpje in zijn gouden lijst. Er mist één hoekje.', altDone: 'Het winterdorpje, weer heel in zijn lijst.' },
      window: { text: 'Achter het middelste raampje staat iemand te zwaaien.', who: 'bloem', say: 'Zie je nu waarom?', go: 'Ik zie het',
        alt: 'Het middelste raampje door een vergrootglas. Iemand met een rode muts staat te zwaaien.' },
      moral: 'Wie eerlijk zegt dat er iets stuk is, heeft het al half gerepareerd.',
      // The answer to step `gevoel`.
      trust: {
        sjaak: 'Jij vertrouwde mij het minst. Geeft niets. Ik ben het gewend.',
        tol: 'Jij vertrouwde mij het minst. Vanwege mijn grote tas zeker! Kom morgen een knikker uitzoeken.',
        saar: 'Jij vertrouwde mij het minst. Dat komt door het meel. Hier, neem nog een broodje.',
        bloem: 'Jij vertrouwde mij het minst. Je hebt een scherpere neus dan ik.' } },
  ],
};
