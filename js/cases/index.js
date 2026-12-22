// The cases, in the order of the menu: one line each. The words and the picture for the menu come along at once, the
// drawings and the faces only for who plays. Those paths stay literal, because sw.js finds the files by them.
//
//   data: js/cases/<id>.js    menu: { open, done }, the picture before and after    card: the section in index.html;
//   its buttons are called after it (zaak2-card: zaak2-play, zaak2-open)

import { CASE as winterdorpje } from './winterdorpje.js';
import { MENU as winterdorpjeMenu } from './winterdorpje-menu.js';
import { CASE as eendteveel } from './eendteveel.js';
import { MENU as eendteveelMenu } from './eendteveel-menu.js';

export const CASES = [
  { data: winterdorpje, menu: winterdorpjeMenu, card: 'zaak-card', art: () => import('./winterdorpje-art.js'), faces: () => import('./winterdorpje-faces.js') },
  { data: eendteveel, menu: eendteveelMenu, card: 'zaak2-card', art: () => import('./eendteveel-art.js'), faces: () => import('./eendteveel-faces.js') },
];
