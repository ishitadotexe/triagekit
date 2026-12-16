import test from 'node:test';
import assert from 'node:assert/strict';
import {train,tokenize} from '../docs/model.js';
import {corpus} from '../docs/data.js';

const classify = train(corpus);
test('normalizes case and punctuation', () => assert.deepEqual(tokenize('BUG! #404'), ['bug','404']));
test('abstains on empty or unfamiliar inputs', () => {
  for (const s of ['', '***', 'qwertyuiop']) assert.equal(classify(s), null);
});
for (const [text,label] of [
  ['App crashes when uploading large files','Bug'],
  ['Please add support for custom fonts','Feature'],
  ['How do I change my password?','Question'],
  ['Outdated examples in the README','Documentation']
]) test(text, () => assert.equal(classify(text).scores[0].label,label));
test('normalizes long inputs without underflow', () => {
  const {scores} = classify('login '.repeat(300));
  assert.ok(Math.abs(scores.reduce((s,c) => s+c.value,0)-1)<1e-10);
});
test('feedback teaches unseen vocabulary', () => {
  const predict = train([...corpus,{text:'frobnicate',label:'Feature'}]);
  assert.equal(predict('frobnicate').scores[0].label,'Feature');
});
test('explanations only use observed words', () => {
  assert.deepEqual(classify('crashes xyzzy').signals.map(s=>s.word),['crashes']);
});
