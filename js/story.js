// Story mode content: "Het geheim van Ekster Pip". DATA ONLY — no DOM, no storage.
//
// Ten chapters, played in order: finishing one opens the next. Free play stays fully open; the
// story never locks a room there. Each chapter is one round in one scene with a fixed target list.
//   targets — object ids in that scene (tools/check-story.mjs verifies they all exist)
//   night   — true: played with the flashlight
//   intro / outro — panels, shown one at a time; `who` picks a portrait from js/pip.js, `face` another
//             one of the same person ('omazonder': Oma Toos while her glasses are missing)
//   clue    — what the chapter adds to the "aanwijzingen" list
export const STORY = {
  id: 'pip',
  title: 'Het geheim van Ekster Pip',
  tagline: 'Oma Toos mist haar speeldoos-sleuteltje. En dat is nog maar het begin.',
  people: { oma: 'Oma Toos', pip: 'Pip', professor: 'Professor Bloem', opa: 'Opa Jan', koopman: 'Koopman Sjaak', winkelier: 'Mevrouw Tol', conducteur: 'Conducteur Wim' },
  chapters: [
    { id: 'h1', scene: 'keuken', title: 'De stille speeldoos', hints: 3,
      targets: ['lepel', 'ring', 'munt', 'bril', 'vingerhoed', 'theezakje'],
      intro: [
        { who: 'oma', face: 'omazonder', text: 'Elk jaar met kerst speelt de speeldoos van opa Jan. Maar nu is het sleuteltje weg!' },
        { who: 'oma', face: 'omazonder', text: 'En er is nog meer zoek. Help je me even? Zonder bril vind ik niets.' } ],
      outro: [
        { who: 'oma', text: 'Mijn bril! En kijk eens, onder de ring lag een veer. Zwart met wit.' } ],
      clue: 'Een zwart-witte veer in de keuken.' },
    { id: 'h2', scene: 'zolder', title: 'De foto op zolder', hints: 3,
      targets: ['fototoestel', 'veer', 'vergrootglas', 'zakhorloge', 'sleutel', 'kroon', 'kaars'],
      intro: [
        { who: 'oma', text: 'Zo\'n veer heb ik eerder gezien. Opa bewaarde zijn oude spullen op zolder.' } ],
      outro: [
        { who: 'oma', text: 'Er zit nog een foto in het toestel. Dat is Jan, met een ekster op zijn schouder!' },
        { who: 'oma', text: 'Achterop staat: "Pip en ik, aan het strand."' } ],
      clue: 'Een foto van opa Jan met een ekster: Pip.' },
    { id: 'h3', scene: 'strand', title: 'Flessenpost', hints: 3,
      targets: ['fles', 'anker', 'horloge', 'munt', 'zonnebril', 'sleutel', 'zeester', 'pet'],
      intro: [
        { who: 'oma', text: 'Hier kwamen we elke zomer. Jan verstopte altijd briefjes voor me. Zou er nog een liggen?' } ],
      outro: [
        { who: 'opa', text: '"Lieve Toos, een ekster neemt nooit zomaar iets mee. Vraag het maar aan Bloem."' },
        { who: 'oma', text: 'Professor Bloem! Zijn lamp brandt altijd tot diep in de nacht.' } ],
      clue: 'Een brief in een fles: vraag het aan professor Bloem.' },
    { id: 'h4', scene: 'studeerkamer', title: 'Licht uit bij Bloem', night: true, hints: 3,
      targets: ['ganzenveer', 'vergrootglas', 'uil', 'envelop', 'kompas', 'zandloper', 'liniaal'],
      intro: [
        { who: 'professor', text: 'Welkom! De stoppen zijn doorgeslagen, dus pak deze zaklamp maar.' },
        { who: 'professor', text: 'Mijn aantekeningen over eksters liggen hier ergens. Ergens in het donker.' } ],
      outro: [
        { who: 'professor', text: 'Hier staat het. De eerste Pip leerde zijn jongen alles, en die leerden het weer aan hun jongen.' },
        { who: 'professor', text: 'De Pip van nu is dus een achterachterkleinkind. En Jan bouwde de speeldoos in zijn werkplaats.' } ],
      clue: 'De Pip van nu stamt af van de Pip van opa Jan.' },
    { id: 'h5', scene: 'werkplaats', title: 'De tekening van opa', hints: 3,
      targets: ['potlood', 'paperclip', 'magneet', 'gloeilamp', 'batterij', 'ring', 'kompas', 'knikker'],
      intro: [
        { who: 'oma', text: 'Ik ben hier in jaren niet geweest. Als de bouwtekening er nog is, dan ligt hij hier.' } ],
      outro: [
        { who: 'oma', text: 'De speeldoos heeft een geheim laatje! Dat wist ik helemaal niet.' },
        { who: 'oma', text: 'Het gaat alleen open met een klein koperen tandwiel. En dat zit er niet meer in.' } ],
      clue: 'De speeldoos heeft een geheim laatje met een koperen tandwiel.' },
    { id: 'h6', scene: 'markt', title: 'De koopman weet meer', hints: 3,
      targets: ['munt', 'sleutel', 'horloge', 'fietsbel', 'kaasschaaf', 'portemonnee', 'theelepel', 'bril'],
      intro: [
        { who: 'koopman', text: 'Een koperen tandwieltje? Help me eerst even, er is van alles uit mijn kraam verdwenen.' } ],
      outro: [
        { who: 'koopman', text: 'Bedankt! Zo\'n tandwiel lag vorige week ineens op mijn kleed. Er zat een ekster naast.' },
        { who: 'koopman', text: 'Ik heb het verkocht aan mevrouw Tol, van de speelgoedwinkel.' } ],
      clue: 'Het tandwiel is verkocht aan de speelgoedwinkel.' },
    { id: 'h7', scene: 'speelgoedwinkel', title: 'Mevrouw Tol telt haar speelgoed', hints: 3,
      targets: ['tandwiel', 'jojo', 'robotje', 'puzzelstukje', 'knikker', 'tol', 'sleutel', 'fluitje', 'eendje'],
      intro: [
        { who: 'winkelier', text: 'Het tandwiel? Dat ligt hier tussen het speelgoed. Als jij het kunt vinden, mag je het hebben.' } ],
      outro: [
        { who: 'winkelier', text: 'Daar is het! O nee, het raam staat open...' },
        { who: 'pip', text: 'Krah-krah-krah!' },
        { who: 'winkelier', text: 'Weg is hij, met het tandwiel. Hij vloog naar de oude kas!' } ],
      clue: 'Pip vloog met het tandwiel naar de kas.' },
    { id: 'h8', scene: 'kas', title: 'Nacht in de kas', night: true, hints: 3,
      targets: ['veer', 'eikel', 'ring', 'munt', 'theekopje', 'handschoen', 'fluitje', 'tuinkabouter'],
      intro: [
        { who: 'oma', text: 'Sst. Eksters slapen \'s nachts. Als we zachtjes doen, vinden we zijn nest.' } ],
      outro: [
        { who: 'oma', text: 'Een nest vol glimmertjes! Alles wat ik ooit kwijt was. Maar geen tandwiel, en geen Pip.' },
        { who: 'oma', text: 'Wel een treinkaartje. Van vandaag.' } ],
      clue: 'In het nest lag een treinkaartje.' },
    { id: 'h9', scene: 'station', title: 'Spoor negen', hints: 2,
      targets: ['treinkaartje', 'zakhorloge', 'koffertje', 'sleutel', 'paraplu', 'postzegel', 'munt', 'handschoen', 'bril', 'fluitje'],
      intro: [
        { who: 'conducteur', text: 'Een ekster? Die zit hier elk jaar rond kerst, boven op de stationsklok.' },
        { who: 'conducteur', text: 'Ruim jij even de gevonden voorwerpen op? Dan haal ik de ladder.' } ],
      outro: [
        { who: 'conducteur', text: 'Hij had dit in zijn snavel. Een tandwiel én een sleuteltje. Hij gaf het zo aan mij!' },
        { who: 'oma', text: 'Hier namen Jan en ik altijd de trein naar huis, voor kerst. Pip wilde dat ik hierheen kwam.' } ],
      clue: 'Pip bewaarde het sleuteltje en het tandwiel op het station.' },
    { id: 'h10', scene: 'kerstkamer', title: 'Het geheime laatje', night: true, hints: 2,
      targets: ['belletje', 'sleutel', 'envelop', 'dennenappel', 'vogeltje', 'ring', 'zuurstok', 'peperkoekmannetje', 'munt', 'sneeuwpop'],
      intro: [
        { who: 'oma', text: 'Kerstavond. Het sleuteltje past, het tandwiel zit erin. Laten we de lampen uitdoen, zoals vroeger.' },
        { who: 'oma', text: 'O jee. Nu is de envelop uit het laatje gevallen. Zie jij hem?' } ],
      outro: [
        { who: 'opa', text: '"Lieve Toos, ik heb Pip geleerd om jouw spullen te verstoppen. Dan blijf je zoeken, en kom je nog eens ergens."' },
        { who: 'opa', text: '"En wie zoekt, vindt onderweg altijd gezelschap. Vrolijk kerstfeest. Jan."' },
        { who: 'oma', text: 'Die Jan. Kom, we zetten de speeldoos aan. En het raam op een kier, voor Pip.' } ],
      clue: 'Opa Jan had alles zo bedacht.' },
  ],
};
