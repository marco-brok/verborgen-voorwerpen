// The sheets of "Van punt naar punt", as chosen by hand. tools/punten-make.mjs turns this into
// js/puzzle-punten-data.js. Per sheet: the drawing (room/object), its name, the number of dots asked
// for (fewer come out if the outline has no room for them) and, where needed:
//   with   a second drawing on the same sheet
//   rot    turn the drawing first
//   open   shrink and grow again (px of 800), to leave thin parts out of the outline
//   count  'abc' | 2 | 5 | 10 | 'back'
const E = (id, at, name, n, more) => ({ level: 0, id, at, name, n, ...more });
const M = (id, at, name, n, more) => ({ level: 1, id, at, name, n, ...more });
const H = (id, at, name, n, more) => ({ level: 2, id, at, name, n, ...more });

export default [
  E('hart', 'keuken/hartje', 'het hart', 9),
  E('ster', 'strand/zeester', 'de zeester', 10),
  E('kaas', 'ridderzaal/kaas', 'de kaas', 6),
  E('kroon', 'zolder/kroon', 'de kroon', 12),
  E('vis', 'strand/vis', 'de vis', 11),
  E('paddenstoel', 'keuken/paddenstoel', 'de paddenstoel', 12),
  E('vliegtuigje', 'slaapkamer/vliegtuigje', 'het vliegtuigje', 6),
  E('peer', 'markt/peer', 'de peer', 10),
  E('hoed', 'kermis/hogehoed', 'de hoge hoed', 10),
  E('wortel', 'markt/wortel', 'de wortel', 12, { rot: -90 }),
  E('bel', 'kerstkamer/belletje', 'de bel', 11),
  E('want', 'kerstkamer/want', 'de want', 12),
  E('raket', 'ruimteschip/raket', 'de raket', 12),
  E('ijsje', 'strand/ijsje', 'het ijsje', 11),
  E('appel', 'station/appel', 'de appel', 11),
  E('boot', 'speelgoedwinkel/bootje', 'de boot', 12),

  M('eend', 'keuken/eendje', 'het badeendje', 22),
  M('muis', 'keuken/muis', 'de muis', 18, { open: 3 }),
  M('vlinder', 'keuken/vlinder', 'de vlinder', 26, { count: 'abc' }),
  M('slak', 'kas/slak', 'de slak', 24),
  M('sneeuwpop', 'kerstkamer/sneeuwpop', 'de sneeuwpop', 28),
  M('lamp', 'werkplaats/gloeilamp', 'de gloeilamp', 18),
  M('pip', 'pip', 'Pip de ekster', 30),
  M('kopje', 'kas/theekopje', 'het theekopje', 24, { count: 'abc' }),
  M('schaats', 'kerstkamer/schaatsje', 'de schaats', 28),
  M('muts', 'ridderzaal/narrenmuts', 'de narrenmuts', 25),
  M('paard', 'studeerkamer/paard', 'het schaakpaard', 30),
  M('sok', 'piratenschip/sok', 'de sok', 20, { count: 'abc' }),
  M('klomp', 'markt/klompje', 'de klomp', 18),
  M('dino', 'speelgoedwinkel/dinosaurus', 'de dinosaurus', 30),
  M('pet', 'strand/pet', 'de pet', 22),
  M('kikker', 'kas/kikker', 'de kikker', 30),

  H('krab', 'strand/krab', 'de krab en de zeester', 56, { with: 'strand/zeester' }),
  H('beer', 'zolder/teddybeer', 'de teddybeer en de boot', 48, { with: 'speelgoedwinkel/bootje', count: 2 }),
  H('wekker', 'keuken/wekker', 'de wekker en de sleutel', 46, { with: 'keuken/sleutel', count: 'back' }),
  H('uil', 'studeerkamer/uil', 'de uil en de vlinder', 45, { with: 'keuken/vlinder' }),
  H('cupcake', 'bakkerij/cupcake', 'de cupcake en de slak', 40, { with: 'kas/slak', count: 5 }),
  H('koek', 'kerstkamer/peperkoekmannetje', 'het peperkoekmannetje', 52),
  H('zandloper', 'zolder/zandloper', 'de zandloper en de kroon', 50, { with: 'zolder/kroon' }),
  H('kabouter', 'kas/tuinkabouter', 'de tuinkabouter en de dinosaurus', 45, { with: 'speelgoedwinkel/dinosaurus', count: 5 }),
  H('anker', 'strand/anker', 'het anker', 44, { count: 'back' }),
  H('zeepaard', 'koraalrif/zeepaardje', 'het zeepaardje en de vis', 56, { with: 'strand/vis' }),
  H('koffer', 'station/koffertje', 'het koffertje en de hoed', 40, { with: 'kermis/hogehoed', count: 10 }),
  H('robot', 'speelgoedwinkel/robotje', 'de robot en de trompet', 50, { with: 'zolder/trompet' }),
  H('pistool', 'strand/waterpistool', 'het waterpistool en de eend', 48, { with: 'keuken/eendje', count: 'back' }),
  H('foto', 'zolder/fototoestel', 'het fototoestel en de narrenmuts', 56, { with: 'ridderzaal/narrenmuts', count: 2 }),
  H('dennenappel', 'kerstkamer/dennenappel', 'de dennenappel en de schaar', 56, { with: 'keuken/schaar' }),
];
