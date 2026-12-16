import {train, tokenize} from './model.js';
import {corpus, labels} from './data.js';

const $ = id => document.getElementById(id);
const field = $('issue');
const panel = $('result');
const key = 'triagekit:examples:1';
let extra = [];
try {
  const rows = JSON.parse(localStorage.getItem(key) || '[]');
  extra = rows.filter(r => typeof r?.text === 'string' && labels.includes(r.label));
} catch {
  $('status').textContent = 'Could not load saved examples.';
}

function add(parent, tag, text, cls = '') {
  const element = document.createElement(tag);
  element.className = cls;
  element.textContent = text;
  parent.append(element);
  return element;
}

function update() {
  $('count').textContent = field.value.length + ' / 2000';
  $('run').disabled = !field.value.trim();
  $('size').textContent = corpus.length + extra.length;
  $('saved').textContent = extra.length;
  $('reset').disabled = !extra.length;
}

function persist(rows) {
  try {
    localStorage.setItem(key, JSON.stringify(rows));
  } catch {
    $('status').textContent = 'Storage unavailable. Training unchanged.';
    return;
  }
  extra = rows;
  classify();
  $('status').textContent = rows.length ? 'Example saved. Model retrained on this device.' : 'Original training set restored.';
}

function classify() {
  update();
  $('status').textContent = '';
  panel.replaceChildren();
  const text = field.value.trim();
  const result = train([...corpus, ...extra])(text);
  if (!result) {
    add(panel, 'p', 'No familiar words yet. Try a longer English description or teach the model a label.');
  } else {
    const {scores, signals} = result;
    add(panel, 'div', 'SUGGESTED LABEL', 'eyebrow');
    add(panel, 'h2', scores[0].label);
    for (const {label, value} of scores) {
      const line = add(panel, 'div', '', 'score');
      add(line, 'span', label);
      const track = add(line, 'div', '', 'track');
      add(track, 'div', '').style.width = value*100 + '%';
      add(line, 'b', (value*100).toFixed(1) + '%');
    }
    add(panel, 'h3', 'Words favoring ' + scores[0].label + ' over ' + scores[1].label);
    const words = add(panel, 'div', signals.length ? '' : 'No strong signals.', 'words');
    for (const signal of signals.slice(0,5)) add(words, 'span', signal.word);
  }
  if (!tokenize(text).length) return;
  add(panel, 'h3', 'Teach the model');
  const controls = add(panel, 'div', '', 'row');
  const select = add(controls, 'select', '');
  select.setAttribute('aria-label', 'Training label');
  for (const label of labels) select.add(new Option(label, label));
  select.value = result?.scores[0].label || labels[0];
  add(controls, 'button', 'Save example', 'save').onclick = () => {
    const others = extra.filter(r => r.text.toLowerCase() !== text.toLowerCase());
    persist([...others, {text, label:select.value}]);
  };
}

field.oninput = () => {
  update();
  $('status').textContent = '';
  panel.replaceChildren();
  add(panel, 'p', 'Classify the issue to see a prediction here.');
};
field.onkeydown = event => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault();
    $('run').click();
  }
};
$('run').onclick = classify;
$('clear').onclick = () => { field.value = ''; field.oninput(); field.focus(); };
$('reset').onclick = () => { if (confirm('Remove all your saved examples?')) persist([]); };
$('about').onclick = () => document.querySelector('dialog').showModal();
$('close').onclick = () => document.querySelector('dialog').close();
for (const example of ['App crashes when uploading large files', 'Please add support for custom fonts', 'How do I change my password?', 'Outdated examples in the README']) {
  add($('samples'), 'button', example).onclick = () => { field.value = example; classify(); };
}
classify();
