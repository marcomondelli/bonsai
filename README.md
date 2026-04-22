# bonsai

> Drop-in Cursor rules that cut AI response tokens — locally measured ~65% on sample pairs.

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Two `.cursor/rules/*.mdc` files that instruct Cursor's AI to answer lean: no filler, no hedging, no sycophancy, while preserving every code block and technical detail.

Works with any project. Copy the `.cursor/` folder in and the rules activate automatically.

---

## How it works

Cursor reads `.cursor/rules/*.mdc` files and applies any rule with `alwaysApply: true` to every assistant response. This repo ships two:

- `lean.mdc` — core compression rules (fragments, lists, drop filler)
- `no-filler.mdc` — explicit blacklists of opener/mid/closer phrases to never emit

No plugin, no API, no build step. Pure prompt engineering.

## Benchmarks (local, reproducible)

Measured with `tiktoken` `cl100k_base` on 4 sample response pairs (normal vs lean version of the same answer):

| Sample                          | Normal | Lean | Saved |   % |
| ------------------------------- | -----: | ---: | ----: | --: |
| React hooks explanation         |    123 |   59 |    64 | 52% |
| Fix undefined variable (code)   |     60 |   19 |    41 | 68% |
| Git merge vs rebase             |    115 |   39 |    76 | 66% |
| CSS centering (code)            |    113 |   26 |    87 | 77% |

**Average reduction: 65%** — reproduce locally with `cd benchmark && node measure.js` (no API key needed).

## Install

### Option A — curl (one-liner per file)

```bash
mkdir -p .cursor/rules
curl -fsSL -o .cursor/rules/lean.mdc \
  https://raw.githubusercontent.com/<you>/bonsai/main/.cursor/rules/lean.mdc
curl -fsSL -o .cursor/rules/no-filler.mdc \
  https://raw.githubusercontent.com/<you>/bonsai/main/.cursor/rules/no-filler.mdc
```

### Option B — git clone

```bash
git clone https://github.com/<you>/bonsai.git
cp -R bonsai/.cursor .
```

Restart Cursor (or reload rules). Done.

## Before / after (CSS centering)

**Normal** (verbose):

> Sure thing! Here's how to center a div horizontally and vertically. It's worth noting there are many ways (absolute positioning, grid, flexbox). Keep in mind responsiveness and unknown sizes. Here's one approach using absolute positioning:
>
> ```css
> .box { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); }
> ```
>
> Alternatively, flexbox is usually simpler and more robust. Let me know if you have any questions.

**Lean**:

> Flex centering.
> ```css
> .wrap{min-height:100vh;display:flex;align-items:center;justify-content:center}
> ```

Same answer. 77% fewer tokens on this sample.

## Scripts

```bash
cd scripts
npm install
node whispers-inspect.js paste     # count tokens in pasted text
node whispers-inspect.js session   # compare "without" vs "with" rules
node cursor-inspect.js          # scan local Cursor DBs, estimate savings
```

## Benchmark

No API key needed — local `tiktoken` benchmark.

```bash
cd benchmark
npm install
node measure.js
```

## Honesty & limits

- **The rules are a prompt, not a guarantee.** Cursor's model follows them closely in practice, but strictness varies with context size and task.
- **65% is a benchmark figure, not a promise.** It's the measured average on four hand-crafted sample pairs. Real-world savings will vary — expect more on explanatory answers, less on pure-code answers.
- **`cursor-inspect` is best-effort.** Cursor's SQLite schema isn't public and can change between versions. The script walks JSON looking for `{role, content}` objects and degrades gracefully when it can't parse.
- **Code blocks are never truncated.** That's rule #1 in `lean.mdc`.
- **No analytics, no telemetry.** Everything runs local.

## Related

- [`whispers`](https://github.com/marcomondelli/whispers) — compact-response skill for Claude Code (same philosophy, different tool).

## License

MIT
