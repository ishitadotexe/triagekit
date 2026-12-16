# TriageKit

A small, explainable machine learning app for sorting GitHub issues. Paste a title or description and compare **Bug**, **Feature**, **Question** and **Documentation**. Review the strongest words and save a corrected label to personalize the model. Everything runs in the browser with vanilla JavaScript.

## Quick demo

Run `python3 -m http.server 8000 --directory docs` from the project root and open [localhost:8000](http://localhost:8000). No package installation or API keys are needed.

1. Choose “App crashes when uploading large files” and inspect the words favoring Bug.
2. Enter “frobnicate” and classify. The baseline has never seen the term.
3. Choose Feature and save the example. The model retrains immediately. Reload and try the same term again.
4. Reset training to restore the baseline.

## Publish to GitHub Pages

Extract the ZIP with its hidden .git directory intact. With Git and [GitHub CLI](https://cli.github.com/) installed, run `bash publish.sh` in the extracted repository. Check the printed account name before typing `publish`. The script creates a public triagekit repository, pushes main with its history, and requests Pages hosting. It stops on a name collision. It never force pushes.

If you already created an empty repo, use these commands instead, substituting your username and repository name.

```sh
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin main
```

In Settings → Pages, choose Deploy from a branch, main and /docs, then Save. Check Actions for deployment status. The usual URL is https://USERNAME.github.io/REPOSITORY/.

## Model and evaluation

The 72 original hand-written examples in docs/data.js are balanced across four classes. The classifier lowercases English input, extracts alphanumeric tokens and skips unseen words. With equal priors, it sums log probabilities for each class using add-one smoothing. A shifted softmax gives relative scores. Explanations rank unique words by their per-occurrence log likelihood advantage over the runner-up.

With Node.js 20 or newer, run `node --test` and `node evaluate.js`. Leave-one-out evaluation retrains on 71 examples for each prediction. Rows are actual labels and columns are predictions.

| Actual | Bug | Feature | Question | Documentation |
|---|---:|---:|---:|---:|
| Bug | 12 | 2 | 2 | 2 |
| Feature | 2 | 11 | 1 | 4 |
| Question | 2 | 3 | 11 | 0 |
| Documentation | 0 | 1 | 0 | 17 |

Accuracy was **51/72 (70.8%)** on this small synthetic set. Real repository performance is unknown. Scores can be overconfident. Word order, negation and mixed intents can confuse the model. Review predictions before applying labels. The app never modifies GitHub issues.

Saved examples use localStorage on the site's origin. Avoid confidential text, particularly on shared hosting. Saving an existing personal example updates its label. Built-in examples remain unchanged. Reset removes personal examples from this browser.

## Development

- docs/model.js implements training, scoring and explanations.
- docs/app.js manages UI state and feedback.
- test/model.test.js covers the classifier with the Node test runner.
- scripts/browser_test.py exercises the page at desktop and mobile widths. See .github/workflows/checks.yml for the Python and Playwright setup.
- To extend the dataset, add examples in docs/data.js, run the tests and regenerate the evaluation table. For a real deployment, evaluate on independently labeled issues from the target repository.
