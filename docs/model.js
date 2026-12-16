import {labels} from './data.js';

export function tokenize(text) {
  return text.toLowerCase().match(/[a-z0-9]+/g) || [];
}

// Multinomial naive Bayes with uniform class priors and Laplace smoothing.
export function train(rows) {
  const vocabulary = new Set();
  const classes = labels.map(label => {
    const counts = new Map();
    let total = 0;
    for (const row of rows) {
      if (row.label !== label) continue;
      for (const word of tokenize(row.text)) {
        vocabulary.add(word);
        counts.set(word, (counts.get(word) || 0) + 1);
        total++;
      }
    }
    return {label, counts, total};
  });

  return text => {
    const tokens = tokenize(text).filter(token => vocabulary.has(token));
    if (!tokens.length) return null;
    const ranked = classes.map(({label, counts, total}) => {
      const logP = word => Math.log(((counts.get(word) || 0) + 1) / (total + vocabulary.size));
      const score = tokens.reduce((sum, word) => sum + logP(word), 0);
      return {label, score, logP};
    }).sort((a,b) => b.score - a.score);
    const [first, second] = ranked;
    const sum = ranked.reduce((s,c) => s + Math.exp(c.score - first.score), 0);
    const signals = [...new Set(tokens)].map(word => ({
      word, weight: first.logP(word) - second.logP(word)
    })).filter(s => s.weight > 0.1).sort((a,b) => b.weight - a.weight);
    return {
      signals,
      scores: ranked.map(c => ({label:c.label, value:Math.exp(c.score - first.score) / sum}))
    };
  };
}
