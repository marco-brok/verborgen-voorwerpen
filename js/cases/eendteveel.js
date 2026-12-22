// Zaak 2: Eén eend te veel. DATA ONLY. If you still want to solve it: stop reading here.
//
// What happened: in the back of the baking book opa Jan once drew a duck for everybody who belongs to the fair:
// five ducks, five signs, and the same five ducks float in the pond. At midnight on the last evening Oma Toos
// reads those names aloud. Milo of the ticket booth is new this year. He counts everything, so he counted that
// too: five signs, six people. He thinks he is the one too many, and packs a suitcase.
// Bram of the merry-go-round noticed. He carved a sixth duck, but he can only carve horses, so it has a mane.
// This morning he took the book from the attic to draw duck number six in it. He could not ask: Oma Toos tells
// everything to everybody. He hid the duck between the ducks and, that evening, the book between the books.
//
// The drawings are evidence. js/scenes/kermis.js already has five ducks, EACH WITH A RING on its head, a steaming
// pile of oliebollen, somebody in the ticket booth, and four horses whose manes all have the same shape: a pointed
// lock with two bites out of it. The new duck has that mane and no ring. The mirror hangs right above the pond.
// Whoever is in the mirror stands beside the camera, so he is in no photo himself.
// Attic: golden light, about four o'clock. Fair: dusk. Living room: night, thick snow. Fair again: snow over it.

export const CASE = {
  id: 'eendteveel',
  nr: 2,
  title: 'Eén eend te veel',
  tagline: 'Het oliebollenboek is weg. En wat doet die eend in de vijver?',
  helper: 'oma',
  people: {
    oma: 'Oma Toos', pip: 'Pip',
    bram: 'Bram van de draaimolen', wil: 'Wil van de eendjes', floor: 'Floor van de spooktrein',
    sjaak: 'Koopman Sjaak', milo: 'Milo van de kaartjes',
  },
  short: { bram: 'Bram', wil: 'Wil', floor: 'Floor', sjaak: 'Sjaak', milo: 'Milo' },      // under the photos
  fromPip: { oma: 'oma', sjaak: 'koopman', pip: 'pip' },
  suspects: ['milo', 'wil', 'sjaak', 'floor', 'bram'],
  culprit: 'bram',
  evening: {},
  // What is on the photos, for who cannot see it. Everybody is described in the same way; nobody says what is the same.
  looks: {
    milo: 'Bruin haar, oorwarmers om zijn nek en een potlood achter zijn oor.', wil: 'Een gele regenhoed met een dobber, kort haar en een sjaal met strepen.',
    sjaak: 'Een paarse hoed met een veer, een snor en een kort rood halsdoekje.', floor: 'Een wit laken als kap, met twee zwarte ogen erop. Eén oog is gescheurd. Vlechten en sproeten.',
    bram: 'Een muts met een bol, een grote baard en een sjaal met strepen.',
  },

  // Who each clue leaves over. The label on the duck and the label on the book are the same: one person did both.
  proof: {
    manen: { cards: ['eend', 'paard'], fits: ['bram'] },                       // carved by who carves the horses
    sjaal: { cards: ['spiegel'], fits: ['bram', 'wil'] },                      // a striped scarf; Milo is in his booth
    kapstok: { cards: ['kapstok'], fits: ['bram', 'sjaak', 'floor'] },         // who was inside when the book came
  },

  // later: from that step on the card shows more than when it was found.
  cards: {
    doos: { nr: 1, title: 'De lege boekendoos', text: 'Hier lag het oliebollenboek. Het stro is nog platgedrukt.',
      alt: 'Een open houten doos met stro. In het stro zit een rechthoekige kuil. Op het deksel is een oliebol geschilderd.' },
    schets: { nr: 2, title: 'De schets van opa Jan', text: 'Vijf eendjes, elk met een eigen teken. Dat teken staat ook onder de eendjes in de vijver.',
      alt: 'Een oude tekening van vijf eendjes met een ring op hun kop. Eronder vijf tekens: een oliebol, een paard, een spook, een hengel en een hoed met een veer.',
      said: { who: 'oma', text: 'Opa Jan maakte ze zelf. Hij zei altijd: vijf is precies genoeg.' } },
    lap: { nr: 3, title: 'Het reepje laken', text: 'Een reepje wit laken. Het bleef haken aan de kist.',
      alt: 'Een gescheurde reep witte stof, met een half zwart rondje erop, zoals het oog van een spook.' },
    eend: { nr: 4, title: 'De zesde eend', text: 'Van hout. Geen ring, wel twee rare puntjes achter het briefje: "Pas kijken om 12 uur!"',
      alt: 'Een houten eend zonder ring op zijn kop. Over zijn nek hangt een briefje met een klok op twaalf uur. Boven en onder het briefje steekt een licht puntje uit.',
      said: { who: 'oma', text: 'Pas om twaalf uur? Dat houd ik niet vol.' },
      later: { from: 'nek', pic: 'eend2', text: 'Onder het briefje zit een kuif: een puntige lok met twee happen eruit.',
        alt: 'De houten eend zonder ring. Het briefje is opgetild. Over zijn nek hangt een puntige lok met twee happen eruit.',
        said: { who: 'pip', text: 'Zes eenden, en eentje was bij de kapper. Krah!' } } },
    koffer: { nr: 5, title: 'De volle koffer', text: 'Een oude koffer, tot de rand toe vol. Aan het handvat hangt een kaartje: "Milo".',
      alt: 'Een oude koffer met een riem erom. Er steekt een mouw uit. Aan het handvat hangt een kermiskaartje met de naam Milo.' },
    spiegel: { nr: 6, title: 'De foto van 5 uur', text: 'In de spiegel zie je wie er bij de vijver staat. Geen hoofd, wel een natte mouw en een sjaal met strepen.',
      alt: 'De spiegel van de draaimolen. Daarin een druipende mouw en een lange sjaal met brede strepen. Het hoofd valt buiten de spiegel. Links zit Milo gewoon in zijn hokje.' },
    boek: { nr: 7, title: 'Het oliebollenboek', text: 'Dicht, met een touwtje erom. Er zit een briefje op: "Pas open om 12 uur!"',
      alt: 'Een dik oud boek met een oliebol op de kaft. Er zit een touwtje om, met net zo\'n briefje als bij de eend: een klok op twaalf uur.',
      said: { who: 'oma', text: 'Hetzelfde briefje als bij de eend! Dan is het ook dezelfde dader.' } },
    kapstok: { nr: 8, title: 'De derde foto', text: 'Hier staat het dikke boek er voor het eerst. Kijk ook naar de kapstok.',
      alt: 'De boekenplank met een halve kaars en een dik boek ertussen. Aan de kapstok eronder hangen een muts met een bol, een hoed met een veer en een spooklaken. Twee haken zijn leeg.',
      helpAlt: 'De kapstok van dichtbij. Er hangen een muts met een bol, een hoed met een veer en een spooklaken. Om de twee lege haken staat een rondje van stippels.' },
    paard: { nr: 9, title: 'Het bruine paard', text: 'Zijn manen zijn uit hout gesneden: een puntige lok met twee happen eruit.',
      alt: 'De kop van een houten draaimolenpaard. Over zijn nek hangt een puntige lok met twee happen eruit.',
      said: { who: 'pip', text: 'Die zit niet lekker. Ik gleed er steeds af. Krah!' } },
  },

  rooms: {
    zolder: {
      scene: 'zolder', pin: {},
      traces: {
        doos: { x: 872, y: 908, r: 48, stays: true, ask: 'Waar lag het oliebollenboek in?' },
        schets: { x: 800, y: 455, r: 44, stays: true, ask: 'Welke tekening hangt er onder het ronde raam?' },
        lap: { x: 606, y: 838, r: 30, ask: 'Wat bleef er aan de kist met kleren haken?' },
      },
    },
    kermis: {
      scene: 'kermis', pin: {},
      traces: {
        eend: { x: 640, y: 868, r: 27, ask: 'Welke eend heeft géén ring op zijn kop?' },
        koffer: { x: 604, y: 822, r: 28, stays: true, ask: 'Wat staat er klaar voor een lange reis?' },
      },
    },
    kamer: {
      scene: 'kerstkamer', pin: {},
      traces: {
        boek: { x: 1493, y: 360, r: 36, ask: 'Welk boek steekt boven alle andere uit, met een touwtje erom?' },
      },
    },
    kermislaat: {
      scene: 'kermis', pin: {},
      traces: {
        paard: { x: 672, y: 604, r: 40, stays: true, ask: 'Op welk paard zat Pip? Het bruine, links van de spiegel.' },
      },
    },
  },

  steps: [
    { id: 'weg', kind: 'talk', room: 'zolder', next: 'Begin de zaak', go: 'Ik ga zoeken',
      panels: [
        { who: 'oma', text: 'Daar ben je! Het is de laatste avond van het jaar, en het oliebollenboek is weg.' },
        { who: 'oma', text: 'Opa Jan schreef het. Hij bakte en ik proefde. Eerlijk verdeeld.' },
        { who: 'pip', text: 'Kijk niet zo naar mij. Een boek glimt niet. Wat moet ik ermee? Krah!' },
        { who: 'oma', text: 'Om twaalf uur lees ik eruit voor, op de kermis. Dat doe ik ieder jaar.' } ] },
    { id: 'zolder', kind: 'room', room: 'zolder', next: 'Zoek op zolder', lead: { samen: 'Zoek 4 dingen voor vanavond en 3 sporen.', zelf: 'Zoek 6 dingen voor vanavond en 3 sporen.' },
      things: ['trompet', 'zakhorloge', 'fototoestel', 'harmonica'], more: ['kaars', 'hoefijzer'], traces: ['doos', 'schets', 'lap'] },
    { id: 'vijf', kind: 'pin', next: 'Wie waren er op zolder?', go: 'Wie zijn dat?', text: 'Deze vijf kwamen vanochtend dozen halen, één voor één. Eén van hen nam het boek mee.' },
    { id: 'hulp', kind: 'ask', teller: 'oma', next: 'Wie waren er op zolder?', ask: 'Wat weet Oma van deze vijf?', note: 'Tik op een gezicht. Dan vertelt Oma het.', go: 'Naar de kermis',
      lines: {
        milo: 'Milo is nieuw. Hij verkoopt de kaartjes. Van hem weet ik nog niets. Nog niet!',
        wil: 'Bij Wil van de eendjes wint iedereen altijd. Niet doorvertellen!',
        sjaak: 'Sjaak bakt ook weleens oliebollen. Die stuiteren. Niet doorvertellen!',
        floor: 'Floor van de spooktrein is bang in het donker. Niet doorvertellen!',
        bram: 'Bram snijdt al zijn paarden zelf. Maar van draaien wordt hij misselijk. Niet doorvertellen!' },
      after: [{ who: 'pip', text: 'En een geheim bewaren kan ze niet. Niet doorvertellen! Krah!' }] },
    { id: 'tellen', kind: 'talk', room: 'kermis', full: true, next: 'Naar de kermis', go: 'Even kijken',
      panels: [
        { who: 'milo', text: 'Goedenavond. U bent bezoeker 231. En er klopt iets niet.' },
        { who: 'milo', text: 'Gisteren telde ik vijf eenden in de vijver. Nu zijn het er zes. Dat is er één te veel.' },
        { who: 'oma', text: 'Eenden! Mijn boek is weg. Zonder dat boek kan ik niet bakken!' } ] },
    { id: 'berg', kind: 'quiz', next: 'Klopt wat Oma zegt?', ask: 'Heeft Oma gelijk? Kijk in haar kraam.',
      quote: { who: 'oma', text: 'Zonder dat boek kan ik niet bakken!' },
      view: { room: 'kermis', box: [1190, 650, 290, 156], alt: 'Een hoge berg oliebollen op een bakplaat. Er komt damp af.' },
      options: [{ id: 'oud', text: 'Ja, die berg is van gisteren' }, { id: 'vers', text: 'Nee, die berg is net gebakken' }, { id: 'leeg', text: 'Ja, haar kraam is leeg' }], right: 'vers',
      wrong: [{ who: 'pip', text: 'Kijk eens boven die berg. Wat kringelt daar? Krah!' }],
      hints: ['Kijk naar de grote berg.', 'Er komt damp af. Hij is nog warm.'],
      after: [
        { who: 'oma', text: 'Betrapt. Bakken kan ik uit mijn hoofd. Al veertig jaar.' },
        { who: 'oma', text: 'Het gaat mij om de laatste bladzijde. Die lees ik voor om twaalf uur.' } ] },
    { id: 'kermis', kind: 'room', room: 'kermis', next: 'Zoek op de kermis', lead: 'Zoek 5 verloren dingen en 2 sporen.',
      things: ['sok', 'portemonnee', 'paraplu', 'handschoen', 'munt'], traces: ['eend', 'koffer'] },
    { id: 'terug', kind: 'talk', room: 'kermis', next: 'Geef alles terug', go: 'Verder',
      panels: [
        { who: 'floor', item: 'sok', keep: true, text: 'Mijn sok! Ik zocht in die kist een langer laken. Nu ziet iedereen mijn voeten.' },
        { who: 'sjaak', item: 'portemonnee', keep: true, text: 'Leeg! Net als vanochtend. Ik koop oude boeken. Dat van Toos wil ik al jaren.' },
        { who: 'wil', item: 'paraplu', keep: true, text: 'Zes eenden? Ik tel ze nooit. En zonder ring vang je hem niet. Wie maakt er nou zoiets?' },
        { who: 'bram', item: 'handschoen', keep: true, text: 'Mijn handschoen. Mooi. Dat scheelt weer splinters.' },
        { who: 'milo', item: 'munt', keep: true, text: 'Een euro! Nu klopt mijn geld weer. Dat scheelt een nacht tellen.' },
        { who: 'oma', text: 'En die koffer, Milo? Ga je op reis?' },
        { who: 'milo', keep: true, text: 'Dat is... de was.' } ] },
    { id: 'gevoel', kind: 'trust', next: 'Wie vertrouw jij het minst?', ask: 'Wie vertrouw jij het minst?', note: 'Er is geen fout antwoord.' },
    { id: 'fotos', kind: 'flip', next: 'Bekijk de foto\'s van de spooktrein', go: 'Verder', ask: 'Wat is er veranderd? Zoek 3 dingen.',
      note: 'Het toestel van de spooktrein maakt elke tien minuten vanzelf een foto.',
      view: { room: 'kermis', box: [440, 440, 640, 480], alt: 'De draaimolen met de spiegel in het midden. Links het hokje van Milo, vooraan de eendenvijver.' },
      times: ['16:50', '17:00'],
      changes: [
        { id: 'pip', at: [724, 610], r: 48, text: 'Pip zit op een paard. Zonder kaartje!' },
        { id: 'eend', at: [640, 868], r: 46, text: 'Daar is de zesde eend.' },
        { id: 'spiegel', at: [802, 545], r: 46, text: 'Er staat iemand in de spiegel! Vlak naast het fototoestel.' } ],
      hints: ['Tel de eenden. Kijk daarna naar de draaimolen.', 'In het midden hangt een grote spiegel.'],
      card: 'spiegel',
      after: [{ who: 'floor', text: 'Iemand zonder hoofd! Brr. En ik werk nog wel in de spooktrein.' }] },
    { id: 'sjaal', kind: 'talk', room: 'kermis', next: 'Luister verder', go: 'Mee naar Oma',
      panels: [
        { who: 'oma', text: 'Een sjaal met strepen! Wil, die heb jij toch ook?' },
        { who: 'wil', keep: true, text: 'Zelf gebreid! Elke winter brei ik er een voor iemand.' },
        { who: 'pip', text: 'Waar verstop je een eend? Tussen de eenden. Niet dom. Krah!' },
        { who: 'oma', text: 'Het gaat sneeuwen. Kom, iedereen eet soep bij mij. Vóór twaalf uur gaan we terug.' } ] },
    { id: 'soep', kind: 'talk', room: 'kamer', next: 'Naar het huis van Oma', go: 'Ik denk na',
      panels: [
        { who: 'oma', text: 'Hang je spullen maar op! Wie rommelde daar net bij de boekenplank?' },
        { who: 'floor', keep: true, text: 'Ik! Ik zocht een boek zonder enge plaatjes.' },
        { who: 'milo', keep: true, text: 'Ik tel zes mensen van de kermis en vijf kommen. Geeft niets. Ik eet wel uit de pan.' },
        { who: 'oma', text: 'O jee! Al jaren pak ik er vijf. Dat doen mijn handen vanzelf.' } ] },
    { id: 'verstop', kind: 'quiz', next: 'Waar zou het boek zijn?', ask: 'Een eend verstop je tussen eenden. Waar verstop je dan een boek?',
      options: [{ id: 'hond', text: 'Onder de hond' }, { id: 'boeken', text: 'Tussen de boeken' }, { id: 'soep', text: 'In de soep' }], right: 'boeken',
      wrong: [{ who: 'pip', text: 'Daar keek ik al. Er lag alleen een worst. Nu niet meer. Krah!' }],
      hints: ['Waar valt een boek het minste op?', 'Waar staan er nog veel meer?'],
      after: [{ who: 'oma', text: 'In mijn eigen kamer? Dat zou brutaal zijn. En knap.' }] },
    { id: 'kamer', kind: 'room', room: 'kamer', next: 'Zoek bij Oma thuis', lead: { samen: 'Zoek 3 dingen van Oma en 1 spoor.', zelf: 'Zoek 6 dingen van Oma en 1 spoor.' },
      things: ['lepel', 'belletje', 'dobbelsteen'], more: ['bril', 'vingerhoed', 'potlood'], traces: ['boek'] },
    { id: 'dicht', kind: 'talk', room: 'kamer', next: 'Luister naar Oma', go: 'Laat zien',
      panels: [
        { who: 'oma', text: 'Mijn boek! Maar ik mag er nog niet in. Dit is het ergste briefje ooit.' },
        { who: 'pip', text: 'Ze heeft al drie keer aan het touwtje gezeten. Niet doorvertellen! Krah!' },
        { who: 'oma', text: 'En bij de eend keek ik héél even onder het briefje. Alleen bij zijn nek!' } ] },
    { id: 'nek', kind: 'card', room: 'kamer', next: 'Kijk onder het briefje', card: 'eend' },
    { id: 'jassen', kind: 'talk', room: 'kamer', next: 'Luister naar Oma', go: 'Leg ze goed',
      panels: [
        { who: 'oma', text: 'Het toestel dat jij vond, doet het nog! Ik maakte vanavond vier foto\'s van jullie.' },
        { who: 'pip', text: 'Van de kapstok. Mooi scherp. Krah!' },
        { who: 'oma', text: 'En toen liet ik ze vallen.' } ] },
    { id: 'volgorde', kind: 'order', next: 'Leg de foto\'s goed', go: 'Zo ging het', ask: 'Welke foto kwam eerst? Leg ze op volgorde.', note: 'Wie binnen is, blijft binnen. Er is soep.',
      items: [{ id: 'boek', text: 'De foto met het ezelsoor' }, { id: 'een', text: 'De foto met de scheur' }, { id: 'vijf', text: 'De foto met de duim' }, { id: 'drie', text: 'De foto met de vlek' }],
      right: ['een', 'drie', 'boek', 'vijf'],
      wrong: [{ who: 'oma', text: 'Kijk naar de kaars. Die wordt nooit langer. Net als ik.' }],
      hints: ['Een kaars die brandt, wordt steeds korter.', 'Begin met de langste kaars. Eindig met de kortste.'],
      after: [{ who: 'oma', text: 'Kijk, op de derde foto staat het boek er opeens!' }] },
    { id: 'derde', kind: 'card', room: 'kamer', next: 'Bekijk de derde foto', card: 'kapstok' },
    { id: 'binnen', kind: 'cross', next: 'Wie was er nog niet?', cards: ['kapstok'], out: ['wil', 'milo'], by: ['kapstok'],
      ask: 'Wie was er nog níét binnen toen het boek op de plank kwam? Streep weg.',
      wrong: 'Dat klopt nog niet. Van wie hangt er nog niets?',
      short: 'Er kan nog iemand weg. Er zijn twee lege haken.',
      live: {
        milo: 'Klopt! Ik kwam pas om 19:42.', wil: 'Klopt! Ik moest eerst de eenden nog instoppen.',
        sjaak: 'Mis! Mijn hoed hangt daar te pronken.', floor: 'Nee hoor, mijn laken hangt er al.', bram: 'Hm. Mijn muts hangt er al. Ik had honger.' },
      hints: ['Wat hangt er op kaart 8? En wat draagt iedereen op zijn foto?', 'De regenhoed en de oorwarmers hangen er nog niet.'],
      after: [{ who: 'oma', text: 'Dan blijven er drie over. En die gaf ik nog wel soep!' }] },
    { id: 'sneeuw', kind: 'talk', room: 'kermislaat', next: 'Terug naar de kermis', go: 'Zoeken!',
      panels: [
        { who: 'oma', text: 'Het sneeuwt! We hebben nog een half uur. Help je met de feestspullen?' },
        { who: 'milo', text: 'Onder elke eend staat een teken. Vijf tekens, zes mensen. Ik tel het nog één keer.' },
        { who: 'milo', text: 'En dan ga ik maar eens.' },
        { who: 'pip', text: 'Die zesde eend heeft gek haar. Voor een eend dan. Ik zeg niks. Krah!' } ] },
    { id: 'laat', kind: 'room', room: 'kermislaat', next: 'Zoek in de sneeuw', lead: { samen: 'Zoek 4 dingen voor het feest en 1 spoor.', zelf: 'Zoek 6 dingen voor het feest en 1 spoor.' },
      things: ['kroon', 'hogehoed', 'toverstaf', 'molentje'], more: ['masker', 'trompet'], traces: ['paard'] },
    { id: 'dader', kind: 'accuse', next: 'Wijs de dader aan', ask: 'Wie nam het boek mee en maakte de eend?',
      note: { samen: 'Mis is niet erg, dan zoeken we verder.', zelf: 'Leg er één kaart bij die dat laat zien. Mis is niet erg.' },
      good: {
        paard: [{ who: 'oma', text: 'Die eend heeft paardenmanen! En wie maakt hier de paarden? Bram!' }],
        eend: [{ who: 'oma', text: 'Dat zijn paardenmanen! En wie maakt hier de paarden? Bram!' }],
        spiegel: [{ who: 'oma', text: 'Zijn sjaal! Die breide Wil vorige winter voor hem.' }],
        kapstok: [{ who: 'oma', text: 'Klopt, zijn muts hing er al. En van die drie heeft alleen hij een sjaal met strepen!' }] },
      vague: [{ who: 'oma', text: 'Zou kunnen. Maar op deze kaart zie ik hem niet. Welke kaart hoort bij hem?' }],
      samen: [{ who: 'oma', text: 'Een eend met paardenmanen! En zie je zijn sjaal? Bram!' }],
      wrong: {
        milo: [{ who: 'milo', text: 'Ik verkocht toen kaartje 211 en 212. Dat zijn er twee.' }, { who: 'oma', text: 'Kijk maar op de foto van 5 uur. Hij zit in zijn hokje.' }],
        wil: [{ who: 'wil', text: 'Ik, een eend zonder ring? Dat is een fiets zonder wielen!' }, { who: 'oma', text: 'En kijk nog eens op de derde foto. Hangt haar hoed er al?' }],
        sjaak: [{ who: 'sjaak', text: 'Als ik dat boek had, stond ik nu te bakken. Dan hoorde je het stuiteren!' }, { who: 'oma', text: 'Hij draagt een kort halsdoekje. Kijk nog eens in de spiegel.' }],
        floor: [{ who: 'floor', text: 'Ik? In het donker? Ik durf \'s avonds niet eens alleen naar de wc!' }, { who: 'oma', text: 'Kijk nog eens in de spiegel. Zie jij daar een laken?' }] },
      hints: ['Drie mensen waren al binnen. Wie van hen draagt wat je in de spiegel zag?', 'Leg de eend naast het paard. Wie maakt er zulke manen?'] },
    { id: 'niet', kind: 'pair', only: 'zelf', next: 'Waarom was het Wil niet?', about: 'wil', ask: 'Wil heeft ook een sjaal met strepen. Waarom was zij het toch niet?', note: 'Leg twee kaarten naast elkaar die dat samen laten zien.',
      sets: [['kapstok'], ['boek', 'eend', 'spiegel']],
      toward: ['eend', 'paard'], towardSay: [{ who: 'oma', text: 'Dat wijst naar Bram. Maar waarom was het Wil niet?' }],
      wrong: [
        [{ who: 'oma', text: 'Goed gekeken. Maar waaraan zie je dat het Wil niet was?' }],
        [{ who: 'oma', text: 'Wanneer kwam het boek op de plank? En waar was Wil toen?' }] ],
      hints: ['Wanneer kwam het boek op de plank? En wie was er toen al?', 'Leg het boek naast de foto van de kapstok.'],
      after: [{ who: 'oma', text: 'Precies! Het boek stond er al, en haar regenhoed hing er nog niet.' }] },
    { id: 'voorwie', kind: 'quiz', next: 'Voor wie is de eend?', ask: 'Voor wie is die zesde eend? Kijk op de schets.', card: 'schets',
      options: [{ id: 'floor', text: 'Voor Floor', picture: 'spook' }, { id: 'wil', text: 'Voor Wil', picture: 'hengel' }, { id: 'milo', text: 'Voor Milo', picture: 'kaartje' }, { id: 'sjaak', text: 'Voor Sjaak', picture: 'hoed' }], right: 'milo',
      wrong: [{ who: 'oma', text: 'Die heeft al een eend. Wie staat er níét op de schets?' }],
      hints: ['Bij wie hoort elk teken op de schets?', 'Een oliebol, een paard, een spook, een hengel en een hoed. Geen kaartje.'],
      after: [
        { who: 'oma', text: 'Milo! O, wat ben ik een kip. Waar is hij?' },
        { who: 'pip', text: 'Bij het hek! Met zijn koffer! Ik haal hem. KRAH!' } ] },
    { id: 'slot', kind: 'end', room: 'kermislaat', next: 'Hoor hoe het afloopt',
      confess: [
        { who: 'bram', face: 'bramrood', text: 'Milo, blijf hier! Toos, ik was het. Ik nam het boek mee onder mijn jas.' },
        { who: 'milo', text: 'Ik wilde stilletjes weg. Anders ga ik tellen wie ik ga missen. Het zijn er vijf.' },
        { who: 'oma', text: 'Maar Bram! Waarom vroeg je het niet gewoon?' },
        { who: 'bram', face: 'bramrood', text: 'Aan jou? Dan wist de hele stad het al vóór het toetje.' },
        { who: 'oma', text: 'Dat is niet waar! Nou ja. De halve stad.' },
        { who: 'bram', face: 'bramrood', text: 'Achterin tekende Jan een eend voor iedereen die hier hoort. Ik heb er één bij getekend.' },
        { who: 'bram', face: 'bramrood', text: 'Vanavond zette ik het boek terug. Tussen de andere, waar het niet opvalt.' },
        { who: 'milo', text: 'Vijf eenden, zes mensen. Ik wist het al. Er is er één te veel.' },
        { who: 'bram', face: 'bramrood', text: 'Jij telt goed, jongen. Maar je rekent verkeerd. Er was een eend te weinig.' } ],
      frame: { sound: 'plons', text: 'Jij hebt hem al de hele avond bij je. Het is bijna twaalf uur.', go: 'Zet de eend in de vijver', done: 'Plons! Oma leest zes namen voor. De laatste is Milo.', next: 'Kijk onder de eend',
        alt: 'De eendenvijver in de sneeuw, met vijf eenden in een kring. Eén plek is leeg. Achter de vijver staan Oma, Bram, Wil, Floor en Sjaak bij elkaar. Milo staat apart, met zijn koffer.',
        altDone: 'Zes eenden in een kring. Achter de vijver lacht iedereen. Milo staat in het midden, tussen Oma en Bram. Op de rand ligt het open boek, met zes eenden op de bladzijde. Boven de vijver vuurwerk.' },
      window: { text: 'Het briefje is eraf. Daar staat een kaartje in het hout, en een naam: Milo.', who: 'milo', say: 'Eén. Ik tel hem nog een keer. Eén. Hij is echt van mij.', go: 'Gelukkig nieuwjaar!',
        alt: 'De onderkant van de houten eend, van heel dichtbij. In het hout is een kermiskaartje gekerfd, met daaronder in scheve letters: Milo. Het briefje drijft ernaast.' },
      moral: 'Is er ergens iemand te veel? Dan is er gewoon een stoel te weinig.',
      trust: {
        milo: 'U vertrouwde mij het minst. En vier anderen wel. Vier is best veel.',
        wil: 'Jij vertrouwde mij het minst. Kom morgen hengelen. Je wint. Niet doorvertellen.',
        sjaak: 'Jij vertrouwde mij het minst. Hier, een oliebol. Zelf gebakken. Pas op je tenen.',
        floor: 'Jij vertrouwde mij het minst. Dus ik was eng? Echt eng? O, dank je wel!',
        bram: 'Jij vertrouwde mij het minst. Goed gezien. Eén rondje gratis. Ik kijk wel even weg.' } },
  ],
};
