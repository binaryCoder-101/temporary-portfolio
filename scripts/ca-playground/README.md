# ContextAnvil playground data

The playground on the ContextAnvil page runs `src/ca-engine.js`, a JavaScript port of the
library's allocator. Its input, `content/ca-playground.json`, comes from running the real
library. Rebuild it when ContextAnvil's scoring, variants or token counting change.

Needs a checkout of the ContextAnvil repo and a Python with its dependencies
(pydantic, pyyaml, tiktoken, numpy). Run from this folder:

```sh
python prep.py <contextanvil repo> data.json check.json        # export items, scores, variants; record real builds
node docs-keys.cjs ../../src/ca-engine.js                       # list every documents message the playground can show
python docs-count.py <contextanvil repo>                         # count each one exactly, into data.json
node verify.cjs ../../src/ca-engine.js                           # port vs library: expect 0 mismatches
python order-check.py <contextanvil repo> && node order-verify.cjs ../../src/ca-engine.js   # final message order
cp data.json ../../content/ca-playground.json
```

The benchmark chart on the same page is drawn from `content/ca-bench.json`, read from the
repo's own report. After a new benchmark run:

```sh
node bench.cjs <contextanvil repo> ../../content/ca-bench.json
```

Then check the sentences around the chart in `scripts/build-pages.cjs`; those are written by hand.

The JSON files written here are scratch output and are not committed.
