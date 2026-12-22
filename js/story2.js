// The second story: "Pip en de brief die nooit aankwam". DATA ONLY — no DOM, no storage.
//
// Same shape as js/story.js, plus per chapter the two optional extras of the contract:
//   uses — the found `item` stays in the bag and is used `at` a drawn spot in the room; `reveals`
//          targets only appear then. Coordinates are scene units (1600×1000). A revealed object takes
//          one of its own random spots, so every text is written to be true wherever it lands.
//   lock — a small puzzle before the outro. Every fact it asks for is drawn in that room's
//          background (never on a hidden object, never something that moves) or told in the story.
// The story stands on its own: nothing from "Het geheim van Ekster Pip" is needed.

// Pictures for the workshop lock, drawn like the tools on the pegboard they stand for.
const ZAAG = '<path d="M12 34 L68 34 L68 68 L12 50 Z" fill="#c4ccd2" stroke="#56626a" stroke-width="3" stroke-linejoin="round"/>'
  + '<path d="M12 50 l8 7 l2-4 l8 7 l2-4 l8 7 l2-4 l8 7 l2-4 l8 7 l2-4 l8 7 v-7" fill="#c4ccd2" stroke="#56626a" stroke-width="3" stroke-linejoin="round"/>'
  + '<path d="M64 26 h22 q8 0 8 8 v36 q0 8-8 8 h-10 l-12-10 z" fill="#e0702c" stroke="#8a3c10" stroke-width="3" stroke-linejoin="round"/>'
  + '<rect x="74" y="40" width="11" height="24" rx="5" fill="#fff3e0" stroke="#8a3c10" stroke-width="3"/>';
const HAMER = '<rect x="44" y="30" width="13" height="62" rx="6" fill="#d8a666" stroke="#7a5228" stroke-width="3"/>'
  + '<path d="M10 40 Q18 14 46 14 H70 l8-6 h10 v30 h-10 l-8-6 H42 Q26 32 10 40 Z" fill="#929aa0" stroke="#4a5258" stroke-width="3" stroke-linejoin="round"/>';
const STEEKSLEUTEL = '<g transform="rotate(40 50 50)"><rect x="43" y="28" width="14" height="44" fill="#aab2b8" stroke="#4a5258" stroke-width="3"/>'
  + '<path d="M40 8 Q27 16 30 28 Q34 40 50 40 Q66 40 70 28 Q73 16 60 8 L59 24 H41 Z" fill="#aab2b8" stroke="#4a5258" stroke-width="3" stroke-linejoin="round"/>'
  + '<circle cx="50" cy="79" r="15" fill="#aab2b8" stroke="#4a5258" stroke-width="3"/><circle cx="50" cy="79" r="6" fill="#fff" stroke="#4a5258" stroke-width="3"/></g>';
const SCHROEVENDRAAIER = '<g transform="rotate(40 50 50)"><rect x="46" y="46" width="8" height="42" fill="#c4ccd2" stroke="#4a5258" stroke-width="3"/>'
  + '<path d="M46 88 l4 8 l4-8 z" fill="#4a5258"/><rect x="39" y="6" width="22" height="38" rx="9" fill="#c8443a" stroke="#70221c" stroke-width="3"/>'
  + '<path d="M50 12 v26" stroke="#70221c" stroke-width="3" stroke-linecap="round"/><rect x="42" y="42" width="16" height="7" fill="#c4ccd2" stroke="#4a5258" stroke-width="2.5"/></g>';

export const STORY2 = {
  id: 'pip2',
  title: 'Pip en de brief die nooit aankwam',
  tagline: 'Een brutale ekster, een vergeelde envelop en een afspraak van vijftig jaar geleden.',
  people: { oma: 'Oma Toos', pip: 'Pip', professor: 'Professor Bloem', opa: 'Opa Jan', koopman: 'Koopman Sjaak', winkelier: 'Mevrouw Tol', conducteur: 'Conducteur Wim' },
  // The two faces on the menu card, and the last screen (js/storymode.js).
  faces: ['koopman', 'pip'],
  ending: {
    faces: ['winkelier', 'pip', 'koopman'],
    text: ['Het bootje vaart, en Riet draagt haar ringetje weer. Tussen de markt en de speelgoedwinkel is het sindsdien nooit meer stil.',
      'En Pip? Die zit boven op de brievenbus te wachten. Je weet maar nooit.'],
  },
  chapters: [
    // ── 1. One very simple use, no lock: this chapter teaches the idea. ──
    { id: 'p1', scene: 'keuken', title: 'Post door het raam', hints: 3,
      targets: ['sleutel', 'bril', 'lepel', 'theezakje', 'wekker', 'eendje'],
      intro: [
        { who: 'pip', text: 'Tik, tik! Krah!' },
        { who: 'oma', face: 'omazonder', text: 'Dat is Pip, een ekster. Hij liet een oude brief vallen. Hij zit nog dicht!' },
        { who: 'oma', face: 'omazonder', text: 'Zonder bril kan ik niets lezen. Die ligt in een la. Zoek eerst het sleuteltje.' } ],
      uses: [
        // The drawer under the stove. All ten in that row look alike, so each of them will do.
        // bril: any of its spots (table, shelf, floor).
        { item: 'sleutel', at: { x: 882, y: 609, r: 62 }, also: [357, 488, 620, 751, 1013, 1144, 1275, 1406, 1536].map((x) => ({ x, y: 609, r: 62 })), label: 'een keukenla', reveals: ['bril'],
          text: 'Klik! De la schiet zo hard open dat oma\'s bril door de keuken vliegt. Waar is hij geland?' } ],
      outro: [
        { who: 'oma', text: '"Voor S.", van ene R. En op de postzegel staat een vuurtoren.' },
        { who: 'oma', text: 'Een brief hoort aan te komen. Professor Bloem weet alles van postzegels.' } ],
      clue: 'Een dichte brief voor S., van R., met een vuurtoren op de postzegel.' },

    // ── 2. Night. One use, the first (easy) lock: read the big clock. ──
    { id: 'p2', scene: 'studeerkamer', title: 'Nachtwerk bij Bloem', night: true, hints: 3,
      targets: ['vergrootglas', 'postzegel', 'ganzenveer', 'zandloper', 'uil', 'kompas', 'liniaal'],
      intro: [
        { who: 'professor', text: 'Zo laat nog op? Mooi! Postzegels bekijk je het best in het donker, met een lamp.' },
        { who: 'professor', text: 'Precies zo\'n zegel heb ik bewaard. Pak de loep en zoek bij mijn dikke boek.' } ],
      uses: [
        // The open book on the desk. postzegel: any of its spots (desk, beside the book, floor).
        { item: 'vergrootglas', at: { x: 875, y: 750, r: 65 }, label: 'het dikke boek', reveals: ['postzegel'],
          text: 'Door de loep zie je een ezelsoor. Je slaat de bladzij om en er dwarrelt een postzegel weg!' } ],
      // Mantel clock (studeerkamer.js): minute hand on 12, hour hand on 4. Only the second hand moves.
      lock: { type: 'klok', title: 'Het archiefkastje', question: 'Bloems kastje opent op de tijd van de klok op de schoorsteen. Zet de wijzers gelijk.',
        hint: 'De grote houten klok boven het haardvuur, tussen de twee kaarsen.', answer: '4:00' },
      outro: [
        { who: 'professor', text: 'Hier staat het: dit zegel kocht je alleen bij paviljoen Zeezicht, aan het strand.' } ],
      clue: 'Het vuurtorenzegel werd alleen verkocht bij paviljoen Zeezicht.' },

    // ── 3. No use; a number to read off a sign. ──
    { id: 'p3', scene: 'strand', title: 'Het blik van Zeezicht', hints: 3,
      targets: ['zonnebril', 'fles', 'anker', 'zeester', 'ijsje', 'pet', 'munt'],
      intro: [
        { who: 'oma', text: 'Zeezicht bewaart oude kiekjes in een blik. Maar er zit een cijferslot op.' },
        { who: 'oma', text: 'Help eerst even de gasten, ze zijn van alles kwijt. Daarna kraken we het blik.' } ],
      // The sign "STRAND 12" left of the pavilion, static background.
      lock: { type: 'cijfers', title: 'Het blik met kiekjes', question: 'Op het deksel staat: "Het nummer van ons strand." Welk nummer is dat?',
        hint: 'Kijk naar het blauwe bordje aan het pad, links van het paviljoen.', answer: '12' },
      outro: [
        { who: 'oma', text: 'Een foto! Een meisje en een jongen, samen achter een marktkraam. "R. en S."' },
        { who: 'oma', text: 'Die jongen heeft de neus van koopman Sjaak. Morgen is het markt!' } ],
      clue: 'Op een oude foto staan R. en S. achter een marktkraam.' },

    // ── 4. One use that opens up two things, then a price to read. ──
    { id: 'p4', scene: 'markt', title: 'De jongen op de foto', hints: 3,
      targets: ['sleutel', 'klompje', 'horloge', 'portemonnee', 'wortel', 'kaasschaaf', 'bril', 'fietsbel'],
      intro: [
        { who: 'koopman', text: 'Die snotneus ben ik! En R. is Riet, mijn beste vriendin van toen.' },
        { who: 'koopman', text: 'Haar spullen zitten in een kistje. Zoek de sleutel, dan durf ik de brief te openen.' } ],
      uses: [
        // The brown box on the antiques table. klompje: cobbles/stall spots; horloge: antiques table spots.
        { item: 'sleutel', at: { x: 1288, y: 642, r: 50 }, label: 'het bruine kistje', reveals: ['klompje', 'horloge'],
          text: 'Het kistje springt open! Sjaak schrikt zo dat zijn klompje en zijn horloge wegvliegen.' } ],
      // Price card "€2,75" on the fish stall, static, no object spot covers it.
      lock: { type: 'cijfers', title: 'Het geheime vakje', question: 'Sjaak: "De code? Wat er op het prijskaartje bij de viskraam staat."',
        hint: 'De kraam met het blauwwitte dak. Kijk tussen de vissen.', answer: '275' },
      outro: [
        { who: 'koopman', text: '"Ik ga verhuizen. Neem afscheid onder de klok op spoor 9, en breng mijn bootje mee."' },
        { who: 'pip', text: 'Krah! Krah!' },
        { who: 'koopman', text: 'Die ekster pikt het ringetje uit de envelop! En dat bootje heb ik nooit afgemaakt.' } ],
      clue: 'Riet vroeg Sjaak naar spoor 9, met het bootje. Pip heeft haar ringetje.' },

    // ── 5. Two uses, chained: the key gives the magnet, the magnet gives the paperclip. ──
    { id: 'p5', scene: 'werkplaats', title: 'Een bootje voor Riet', hints: 3,
      targets: ['sleutel', 'magneet', 'paperclip', 'potlood', 'vingerhoed', 'theelepel', 'fluitje', 'kompas'],
      intro: [
        { who: 'koopman', text: 'Daar staat hij nog, op de werkbank. Vijftig jaar te laat, maar hij komt af!' },
        { who: 'koopman', text: 'Zoek de spullen bij elkaar. In de oranje kist zit een vakje dat op slot is.' } ],
      uses: [
        // The orange toolbox under the bench. magneet: any spot (pegboard or shelf).
        { item: 'sleutel', at: { x: 494, y: 816, r: 85 }, label: 'de oranje kist', reveals: ['magneet'],
          text: 'Klik! Het vakje springt open en de magneet stuitert eruit. Waar is hij gebleven?' },
        // The tray of nuts and bolts on the bench. paperclip: any spot.
        { item: 'magneet', at: { x: 812, y: 580, r: 55 }, label: 'de bak met boutjes', reveals: ['paperclip'],
          text: 'Tsjak! Alle boutjes aan de magneet. Van de herrie valt er ergens een paperclip op: een ankertje!' } ],
      // Pegboard top row, left to right: saw, hammer, spanners, screwdrivers.
      lock: { type: 'volgorde', title: 'Het laatje met verf', question: 'Tik het gereedschap aan zoals het bovenaan op het bord hangt, van links naar rechts.',
        hint: 'Kijk naar het grote gaatjesbord boven de werkbank. Begin links.',
        answer: ['zaag', 'hamer', 'steeksleutel', 'schroevendraaier'],
        items: [
          { id: 'steeksleutel', label: 'Steeksleutel', svg: STEEKSLEUTEL },
          { id: 'zaag', label: 'Zaag', svg: ZAAG },
          { id: 'schroevendraaier', label: 'Schroevendraaier', svg: SCHROEVENDRAAIER },
          { id: 'hamer', label: 'Hamer', svg: HAMER } ] },
      outro: [
        { who: 'koopman', text: 'Een likje verf, en klaar! Nu het ringetje nog.' },
        { who: 'oma', text: 'Pip vloog naar de oude kas. Vanavond gaan we kijken. Zachtjes!' } ],
      clue: 'Het bootje is af. Pip vloog met het ringetje naar de kas.' },

    // ── 6. Night. Two uses, side by side. A breather without a lock. ──
    { id: 'p6', scene: 'kas', title: 'Pips schatkamer', night: true, hints: 3,
      targets: ['schaar', 'handschoen', 'veer', 'ring', 'zaadzakje', 'eikel', 'tuinkabouter', 'horloge', 'bril'],
      intro: [
        { who: 'oma', text: 'Eksters verstoppen hun schatten goed. Volg de veren, maar pas op de cactussen.' } ],
      uses: [
        // The trailing hanging plant in the middle. veer: any spot.
        { item: 'schaar', at: { x: 800, y: 250, r: 70 }, label: 'de middelste hangplant', reveals: ['veer'],
          text: 'Knip! Een paar slierten vallen en er dwarrelt een veer door de kas. Pip was hier!' },
        // The cactus rack on the left: the top shelf, but every shelf has cacti. ring: any spot.
        { item: 'handschoen', at: { x: 150, y: 285, r: 75 },
          also: [[60, 285], [245, 285], [60, 395], [150, 395], [245, 395], [60, 505], [150, 505], [245, 505]].map(([x, y]) => ({ x, y, r: 70 })), label: 'de cactusplank', reveals: ['ring'],
          text: 'Veilig tasten tussen de stekels... Ping! Je tikt iets weg. Daar rolt Riets ringetje!' } ],
      outro: [
        { who: 'pip', text: 'Krrr...' },
        { who: 'oma', text: 'Kijk, hij slaapt gewoon door. Morgen zoeken we Riet. Ik ken maar één Riet: mevrouw Tol!' } ],
      clue: 'Het ringetje is terug. Riet is mevrouw Tol van de speelgoedwinkel.' },

    // ── 7. One use, a counting lock with two counts. ──
    { id: 'p7', scene: 'speelgoedwinkel', title: 'Riet telt af', hints: 2,
      targets: ['munt', 'jojo', 'tol', 'robotje', 'puzzelstukje', 'eendje', 'trompet', 'belletje', 'dinosaurus'],
      intro: [
        { who: 'winkelier', text: 'Sjaak? Die kwam nooit opdagen. Ik heb een uur staan wachten met mijn koffertje.' },
        { who: 'winkelier', text: 'Iets van toen? Alles ligt overhoop. En de kassa klemt, daar moet een muntje in.' } ],
      uses: [
        // The drawer of the cash register. jojo: any spot.
        { item: 'munt', at: { x: 872, y: 600, r: 65 }, label: 'de kassa', reveals: ['jojo'],
          text: 'Tring! De la vliegt open en de jojo die ze van Sjaak kreeg rolt de winkel in.' } ],
      // Three marionettes left of the shelves; four stars on the four counter doors.
      lock: { type: 'cijfers', title: 'Riets spaardoosje', question: 'Eerst: hoeveel poppen hangen er aan touwtjes? Dan: hoeveel sterren op de toonbank?',
        hint: 'De poppen hangen naast het raampje. De sterren staan op de deurtjes van de toonbank.', answer: '34' },
      outro: [
        { who: 'winkelier', text: 'Mijn ringetje... en die brief kwam dus nooit aan. Hij wist van niets!' },
        { who: 'winkelier', text: 'Goed. Vanmiddag op spoor 9. Net als toen. En nu geen minuut te laat.' } ],
      clue: 'Riet komt vanmiddag naar spoor 9.' },

    // ── 8. The finale: one use, and a time to work out from the departure board. ──
    { id: 'p8', scene: 'station', title: 'Onder de klok', hints: 2,
      targets: ['schaar', 'treinkaartje', 'koffertje', 'zakhorloge', 'paraplu', 'teddybeer', 'appel', 'handschoen', 'muis', 'pet'],
      intro: [
        { who: 'conducteur', text: 'Riet en Sjaak? Toen was ik net begonnen. Haar kaartje van toen zit nog bij de oude kranten.' },
        { who: 'conducteur', text: 'Er zit wel een touwtje om. Ruim je meteen de verloren spullen op?' } ],
      uses: [
        // The tied bundle of papers on the platform. treinkaartje: any spot.
        { item: 'schaar', at: { x: 1138, y: 975, r: 55 }, label: 'de stapel kranten', reveals: ['treinkaartje'],
          text: 'Knip! De stapel waaiert open en Riets oude treinkaartje fladdert weg.' } ],
      // Departure board: DEVENTER leaves at 16:11; four minutes later is 16:15.
      lock: { type: 'klok', title: 'De afgesproken tijd', question: 'Riet schreef: "Vier minuten na de trein naar Deventer." Zet de klok op die tijd.',
        hint: 'Het bord VERTREK hangt rechts van de grote klok. Zoek Deventer en tel er vier minuten bij.', answer: '4:15' },
      outro: [
        { who: 'koopman', text: 'Riet... ik heb je bootje bij me. Een beetje laat.' },
        { who: 'winkelier', text: 'Vijftig jaar en vier minuten. Kom hier, gekke jongen.' },
        { who: 'oma', text: 'Kijk, boven op de klok: Pip. Volgens mij heeft hij dit zo bedacht.' },
        { who: 'pip', text: 'Krah-krah!' } ],
      clue: 'Sjaak en Riet hebben elkaar terug. De brief is aangekomen.' },
  ],
};
