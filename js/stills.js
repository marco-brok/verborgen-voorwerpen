// The rooms as small photographs for the menu: each is drawn once from its SVG (thousands of shapes),
// kept as a JPEG, and used by every card that shows that room. An SVG in an <img> would be drawn again
// every time it scrolls or its tab is opened, which a cheap tablet cannot do without stuttering.

const W = 800, H = 500;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// sceneUri(scene, w, h) → data URI of the whole room at that size.
export function createStills(sceneUri) {
  const made = new Map();       // scene id → Promise of a URL
  let line = Promise.resolve(); // one at a time, with room for a tap in between

  async function draw(scene) {
    const uri = sceneUri(scene, W, H), img = new Image();
    img.src = uri;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    c.getContext('2d').drawImage(img, 0, 0, W, H);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86));
    c.width = c.height = 0;
    return blob ? URL.createObjectURL(blob) : uri;
  }

  // An <img> that gets its picture as soon as there is one.
  return (scene) => {
    if (!made.has(scene.id)) {
      const p = line.then(() => draw(scene));
      made.set(scene.id, p);
      line = p.catch(() => {}).then(() => wait(16));
    }
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.className = 'still';
    made.get(scene.id).then((u) => { img.src = u; }, () => { img.src = sceneUri(scene, W, H); });
    return img;
  };
}
