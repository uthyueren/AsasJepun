// Draws kana stroke by stroke, in the right order.
// Stroke data: KanjiVG (kanjivg.tagaini.net), CC BY-SA 3.0, credited on the terms page.
const NS = 'http://www.w3.org/2000/svg';
const SPEED = 130; // drawing units per second; one letter is 109 wide
const PAUSE = 0.14; // seconds between strokes
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let strokes;
export function loadStrokes() {
  strokes ||= fetch('/kana-strokes-v1.json')
    .then(r => { if (!r.ok) throw new Error('No stroke data'); return r.json(); })
    .then(data => data.strokes)
    .catch(error => { strokes = null; throw error; });
  return strokes;
}

const node = (name, attributes) => {
  const el = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
  return el;
};

// Writes the text into the box and returns how many seconds that takes
export async function writeKana(box, text, { numbers = false } = {}) {
  const ticket = box.writing = Symbol('writing');
  const data = await loadStrokes();
  const letters = [...text];
  if (box.writing !== ticket || letters.some(c => !data[c])) return 0;
  const svg = node('svg', { viewBox: `0 0 ${109 * letters.length} 109`, class: 'kana-ink', role: 'img', 'aria-label': text });
  box.replaceChildren(svg);
  let time = 0.15;
  const labels = [];
  letters.forEach((letter, i) => {
    const group = node('g', { transform: `translate(${109 * i} 0)` });
    svg.append(group);
    data[letter].forEach(d => group.append(node('path', { d, class: 'guide' })));
    data[letter].forEach((d, n) => {
      const path = node('path', { d, pathLength: 1, class: 'stroke' });
      group.append(path);
      const seconds = Math.max(0.22, path.getTotalLength() / SPEED);
      path.style.animationDuration = `${seconds}s`;
      path.style.animationDelay = `${time}s`;
      if (numbers) {
        const start = path.getPointAtLength(0);
        const label = node('text', { x: Math.max(3, start.x - 9), y: Math.max(9, start.y - 3), class: 'number' });
        label.textContent = n + 1;
        label.style.animationDelay = `${time}s`;
        labels.push([group, label]);
      }
      time += seconds + PAUSE;
    });
  });
  labels.forEach(([group, label]) => group.append(label));
  return still() ? 0 : time;
}

// Homepage: writes the five vowels once, then the next letter on every tap
export function startPracticeSheet(sheet, playSound) {
  const box = sheet.querySelector('.sheet-paper');
  const name = sheet.querySelector('.sheet-romaji');
  const letters = [['あ', 'a'], ['い', 'i'], ['う', 'u'], ['え', 'e'], ['お', 'o']];
  let index = 0;
  let timer;
  async function show(auto) {
    clearTimeout(timer);
    const [letter, romaji] = letters[index];
    name.textContent = romaji;
    try {
      const seconds = await writeKana(box, letter);
      if (auto && seconds && sheet.isConnected && index < letters.length - 1) {
        timer = setTimeout(() => { index++; show(true); }, (seconds + 1.1) * 1000);
      }
    } catch { /* offline: the printed letter stays */ }
  }
  sheet.addEventListener('click', () => {
    index = (index + 1) % letters.length;
    show(false);
    playSound(letters[index][1]);
  });
  show(true);
}

// Kana pages: a small panel at the bottom that writes the letter you tapped
export function initKanaPanel(label) {
  let panel, shown;
  const close = () => {
    const old = panel;
    panel = null;
    old?.classList.add('leaving');
    setTimeout(() => old?.remove(), 200);
  };
  const write = () => writeKana(panel.querySelector('.writer-paper'), shown, { numbers: true }).catch(close);

  document.addEventListener('click', async (e) => {
    if (e.target.closest('.writer-close')) return close();
    if (e.target.closest('.writer-again')) return write();
    const cell = e.target.closest('.kana-cell, .kana-card, .level-card[onclick^="playYouon"]');
    // Chart letters have class names; the example words are simply a word above its meaning
    const text = (cell?.querySelector('.kana-char') || cell?.children[0])?.textContent.trim();
    if (!text || text.length > 5) return;
    const data = await loadStrokes().catch(() => null);
    if (!data || [...text].some(c => !data[c]) || !cell.isConnected) return;
    if (!panel) {
      panel = document.createElement('div');
      panel.className = 'kana-writer';
      panel.innerHTML = `<div class="writer-paper"></div>
        <div class="writer-side"><strong class="writer-romaji"></strong>
        <button type="button" class="writer-again"></button></div>
        <button type="button" class="writer-close"><svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>`;
      document.body.append(panel);
    }
    shown = text;
    panel.style.setProperty('--letters', text.length);
    panel.querySelector('.writer-romaji').textContent = (cell.querySelector('.kana-romaji') || cell.children[1])?.textContent.trim() || '';
    panel.querySelector('.writer-again').textContent = label('kana.writeAgain');
    panel.querySelector('.writer-close').setAttribute('aria-label', label('kana.closeWriter'));
    write();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  return close;
}
