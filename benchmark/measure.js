function pad(s, n) {
  return String(s).padEnd(n, " ");
}

function padL(s, n) {
  return String(s).padStart(n, " ");
}

function pct(saved, base) {
  if (!base) return "0%";
  return `${Math.round((saved / base) * 100)}%`;
}

function enc() {
  try {
    // eslint-disable-next-line global-require
    const t = require("tiktoken");
    if (typeof t.get_encoding === "function") return t.get_encoding("cl100k_base");
    return t.encoding_for_model("gpt-4");
  } catch {
    console.error("Missing dependency: tiktoken. Run: npm install");
    process.exit(1);
  }
}

function tokens(e, s) {
  const ids = e.encode(String(s || ""));
  return ids.length;
}

function main() {
  const e = enc();

  const samples = [
    {
      name: "React hooks",
      normal:
        "Great question! I'd be happy to help. It's important to note that both useMemo and useCallback might potentially help performance, but it's worth noting they can also add complexity. Here's how to think about it: useMemo memoizes a computed value, whereas useCallback memoizes a function. Keep in mind the goal is to prevent unnecessary recalculation and unnecessary re-renders, especially when passing props to memoized components. In summary: useMemo returns a memoized value; useCallback returns a memoized callback. Let me know if you have any questions and feel free to ask for more examples or edge cases.",
      lean:
        "useMemo: memoize value. useCallback: memoize function.\n\nUse useMemo for expensive calc; useCallback for stable prop callbacks.\n\n```js\nconst v = useMemo(() => heavy(x), [x]);\nconst onClick = useCallback(() => setX((p) => p + 1), []);\n```"
    },
    {
      name: "Fix undefined var",
      normal:
        "Certainly! The error means the variable wasn't declared. You may want to consider defining it before use. Here's how:\n\n```js\nconsole.log(foo)\n```\n\nTo recap: declare foo.\n\n```js\nconst foo = 1\nconsole.log(foo)\n```\n\nI hope this helps!",
      lean:
        "Define variable before use.\n\n```js\nconst foo = 1;\nconsole.log(foo);\n```"
    },
    {
      name: "Merge vs rebase",
      normal:
        "Of course! Keep in mind that both are useful depending on your workflow and team preferences. It's important to note that merge preserves the exact historical topology (with an explicit merge commit), while rebase rewrites commit history by replaying commits on top of a new base. Here's how: merge combines two branches and records the integration; rebase takes your commits and re-applies them on top of another branch. In summary: merge is history-preserving; rebase is history-rewriting. Let me know if you have any questions or want a longer walkthrough.",
      lean:
        "- merge: keeps branch commits + merge commit\n- rebase: rewrites commits on new base\n- default team choice: merge for shared branches; rebase locally before PR if policy allows"
    },
    {
      name: "CSS centering",
      normal:
        "Sure thing! Here's how to center a div horizontally and vertically. It's worth noting there are many ways (absolute positioning, grid, flexbox). Keep in mind responsiveness and unknown sizes. Here's one approach using absolute positioning:\n\n```html\n<div class=\"box\">Hi</div>\n```\n\n```css\n.box { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); }\n```\n\nAlternatively, flexbox is usually simpler and more robust. Let me know if you have any questions.",
      lean:
        "Flex centering.\n\n```css\n.wrap{min-height:100vh;display:flex;align-items:center;justify-content:center}\n```"
    }
  ];

  const rows = [];
  let sumN = 0;
  let sumL = 0;

  for (const s of samples) {
    const n = tokens(e, s.normal);
    const l = tokens(e, s.lean);
    const sv = n - l;
    rows.push({ name: s.name, n, l, sv, p: pct(sv, n) });
    sumN += n;
    sumL += l;
  }

  e.free?.();

  const wName = 14;
  const wN = 8;
  const wL = 8;
  const wS = 8;
  const wP = 5;

  console.log("No API key needed — local tiktoken benchmark");
  console.log("");
  console.log(`${pad("Sample", wName)} | ${padL("Normal", wN)} | ${padL("Lean", wL)} | ${padL("Saved", wS)} | ${padL("%", wP)}`);
  console.log(`${"-".repeat(wName)}-+-${"-".repeat(wN)}-+-${"-".repeat(wL)}-+-${"-".repeat(wS)}-+-${"-".repeat(wP)}`);
  for (const r of rows) {
    console.log(`${pad(r.name, wName)} | ${padL(r.n, wN)} | ${padL(r.l, wL)} | ${padL(r.sv, wS)} | ${padL(r.p, wP)}`);
  }

  const saved = sumN - sumL;
  const avg = sumN ? Math.round((saved / sumN) * 100) : 0;
  console.log("");
  console.log(`Average reduction: ${avg}%`);
}

main();

