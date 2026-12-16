import {train} from './docs/model.js';
import {corpus,labels} from './docs/data.js';

let correct = 0;
const matrix = {};
for (const label of labels) matrix[label] = Object.fromEntries([...labels,'Unknown'].map(l => [l,0]));
for (const sample of corpus) {
  const predict = train(corpus.filter(row => row !== sample));
  const guess = predict(sample.text)?.scores[0].label ?? 'Unknown';
  matrix[sample.label][guess]++;
  if (guess === sample.label) correct++;
}
console.table(matrix);
console.log('Leave-one-out accuracy:', correct, '/', corpus.length, (100*correct/corpus.length).toFixed(1)+'%');
