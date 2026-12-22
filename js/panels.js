// The dialogs over a screen and the people talking in them, for the stories (js/storymode.js) and the
// cases (js/casemode.js). Each of them makes its own createPanels(); the nodes are shared by id (#talk),
// because only one of them is ever talking.
//
//   confetti(canvas) → stop() or null    thumbImg(scene) → <img> of a whole room    nameOf(who) → name
//   face(id) → html, or '' when there is no such portrait
//
// A panel is { who, text, face?, item? }. `face`: another portrait of the same person; when it is not
// there the ordinary one shows. `item`: html of a small picture, shown beside the text. It is decoration:
// the text has to say what it is.

const TAP_GUARD_MS = 400;   // a tap meant for the last object must not skip the first panel

export function createPanels({ sfx, confetti, thumbImg, face, nameOf }) {
  const app = document.querySelector('#app');

  // ---- overlays ----------------------------------------------------------------------------------
  // While one is up everything behind it is inert, so Tab and a screen reader stay inside.
  let up = null;
  function overlay(id, label) {
    const there = document.getElementById(id);
    if (there) return there;      // the other one made it, and may be talking in it right now
    const d = document.createElement('div');
    d.id = id;
    d.className = 'overlay';
    d.hidden = true;
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-label', label);
    app.append(d);
    return d;
  }
  function raise(d) {
    if (up && up !== d) up.hidden = true;
    up = d;
    d.hidden = false;
    d.scrollTop = 0;
    d.classList.remove('in'); void d.offsetWidth; d.classList.add('in');
    for (const s of document.querySelectorAll('.screen')) s.inert = true;
  }
  function lower() {
    party(null);
    if (up) up.hidden = true;
    up = null;
    for (const s of document.querySelectorAll('.screen')) s.inert = false;
  }
  let stopConfetti = null;
  // party(null) only stops it.
  function party(d) {
    stopConfetti?.();
    stopConfetti = d ? confetti(d.querySelector('canvas.confetti')) : null;
  }

  // ---- talk panels ----------------------------------------------------------------------------------
  const talkBox = overlay('talk', 'Verhaal');
  let talkEnd = null;         // finishes the running conversation
  function talk(panels, { scene, bg, head = '', dark = false, last = 'Verder' } = {}) {
    return new Promise((resolve) => {
      let i = 0, t0 = performance.now();
      talkBox.classList.toggle('dark', !!dark);
      talkBox.innerHTML = `
        <div class="talk-bg" aria-hidden="true"></div>
        <div class="talk-inner">
          ${head}
          <div class="talk-panel">
            <div class="talk-face"></div>
            <div class="talk-bubble">
              <div aria-live="polite" id="talk-zegt"><p class="talk-name"></p><p class="talk-text"></p></div>
              <div class="talk-foot">
                <span class="talk-dots" aria-hidden="true">${panels.length > 1 ? panels.map(() => '<i></i>').join('') : ''}</span>
                <button class="btn ghost" type="button" data-skip>Overslaan</button>
                <button class="btn primary" type="button" data-next></button>
              </div>
            </div>
          </div>
        </div>`;
      if (bg || scene) talkBox.querySelector('.talk-bg').append(bg || thumbImg(scene));
      const q = (s) => talkBox.querySelector(s);
      const paint = () => {
        const p = panels[i];
        const f = q('.talk-face'), look = p.face || p.who;
        if (f.dataset.who !== look) { f.dataset.who = look; f.innerHTML = face(look) || face(p.who); }
        q('.talk-name').textContent = nameOf(p.who);
        q('.talk-text').textContent = p.text;
        q('.talk-item')?.remove();
        if (p.item) q('.talk-name').insertAdjacentHTML('beforebegin', `<span class="talk-item" aria-hidden="true">${p.item}</span>`);
        q('[data-next]').textContent = i === panels.length - 1 ? last : 'Verder';
        q('[data-skip]').hidden = i === panels.length - 1;
        [...q('.talk-dots').children].forEach((d, k) => d.classList.toggle('on', k <= i));
        // A long conversation on a narrow phone: the dots push the buttons off the screen, so they go above them.
        if (talkBox.scrollWidth > talkBox.clientWidth) q('.talk-foot').before(q('.talk-dots'));
        q('.talk-bubble').classList.remove('turn'); void q('.talk-bubble').offsetWidth; q('.talk-bubble').classList.add('turn');
        // A live region that comes up together with its text is not read out, so the first time the button carries it.
        if (i) q('[data-next]').removeAttribute('aria-describedby'); else q('[data-next]').setAttribute('aria-describedby', 'talk-zegt');
        q('[data-next]').focus({ preventScroll: true });
      };
      talkEnd = () => { talkEnd = null; talkBox.onclick = null; resolve(); };
      talkBox.onclick = (e) => {
        if (performance.now() - t0 < TAP_GUARD_MS) return;
        sfx('tick');
        if (e.target.closest('[data-skip]') || i === panels.length - 1) { endTalk(); return; }
        i++;
        t0 = performance.now();      // nor the second tap what the next one says
        paint();
      };
      raise(talkBox);
      paint();
    });
  }
  // One that was put away halfway (lower) is not running any more; its promise never comes.
  function endTalk() {
    if (!talkEnd || up !== talkBox) return false;
    talkEnd();
    return true;
  }

  return { overlay, raise, lower, party, talk, endTalk, get open() { return up; } };
}
