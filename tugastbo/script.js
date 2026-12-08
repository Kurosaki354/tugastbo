"use strict";

/* ---------- Utilitas ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const list = a => "<ul>" + a.map(x => "<li>" + esc(x) + "</li>").join("") + "</ul>";

/* Menu mobile */
const menuBtn = $("#menuBtn");
if (menuBtn) menuBtn.addEventListener("click", () => {
  const open = $("#mainNav").classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});

/* =====================================================================
   KNOWLEDGE CHECK (pilihan pertama pada data = jawaban benar; urutan diacak)
   ===================================================================== */
const KC = {
  cfg: [
    { q: "Aturan produksi pada Context-Free Grammar selalu berbentuk…", o: ["A → α, dengan ruas kiri berupa satu variabel", "αAβ → αγβ dengan γ ≠ ε", "α → β dengan α dan β string sembarang", "A → aB atau A → a saja"], e: "CFG (Type 2) mensyaratkan ruas kiri satu variabel. Bentuk αAβ → αγβ adalah context-sensitive, dan A → aB atau A → a adalah regular." },
    { q: "Bahasa {aⁿbⁿ | n ≥ 0} termasuk…", o: ["Context-free tetapi bukan regular", "Regular", "Bukan context-free", "Tidak dapat dikenali mesin apa pun"], e: "Grammar S → aSb | ε menghasilkannya, jadi context-free. Finite automaton tidak dapat mencocokkan jumlah a dan b tanpa batas, sehingga bukan regular." },
    { q: "Hubungan yang benar dalam hierarki Chomsky adalah…", o: ["Regular ⊂ Context-Free ⊂ Context-Sensitive ⊂ Recursively Enumerable", "Context-Free ⊂ Regular", "Regular = Context-Free", "Recursively Enumerable ⊂ Context-Free"], e: "Setiap tingkat memuat tingkat di bawahnya secara ketat: Type 3 ⊂ Type 2 ⊂ Type 1 ⊂ Type 0." },
    { q: "Sebuah grammar disebut ambigu jika…", o: ["Ada string yang memiliki lebih dari satu parse tree", "Ada variabel yang tidak pernah dipakai", "Grammar memiliki aturan ε", "Ada string yang tidak dapat diturunkan"], e: "Contohnya E → E+E | E*E | (E) | a: string a+a*a punya dua parse tree dengan makna berbeda." },
    { q: "Mesin yang mengenali tepat kelas bahasa context-free adalah…", o: ["Pushdown Automaton (nondeterministik)", "DFA", "NFA", "Linear Bounded Automaton"], e: "PDA adalah finite automaton dengan stack. DFA/NFA hanya mengenali bahasa regular, dan LBA mengenali context-sensitive." }
  ],
  app: [
    { q: "Tahap compiler yang memecah kode sumber menjadi token umumnya memakai…", o: ["Regular expression / finite automaton", "Turing Machine universal", "Pushdown automaton", "Context-sensitive grammar"], e: "Pola token (angka, identifier, operator) berbentuk regular sehingga cukup ditangani lexer berbasis finite automaton." },
    { q: "Mengapa parser memakai CFG, bukan regular expression, untuk ekspresi bersarang?", o: ["Regular expression tidak dapat mencocokkan struktur bersarang dengan kedalaman tak terbatas", "Regular expression terlalu lambat", "CFG lebih mudah ditulis", "Regular expression tidak mengenal huruf"], e: "Kurung bersarang sedalam apa pun membutuhkan memori tak terbatas (stack), yang tidak dimiliki finite automaton." },
    { q: "Persoalan yang paling tepat dimodelkan sebagai finite state machine adalah…", o: ["Perilaku sistem yang berpindah antar sejumlah state terbatas berdasarkan event", "Struktur kurung bersarang dengan kedalaman tak terbatas", "Perhitungan sembarang yang belum tentu berhenti", "Pencarian rute terpendek pada graf"], e: "Lampu lalu lintas, mesin penjual otomatis, dan protokol seperti TCP adalah contoh sistem dengan state terbatas dan transisi akibat event." },
    { q: "Struktur lipatan RNA yang bersarang (stem-loop) dapat dimodelkan dengan…", o: ["Context-free grammar (termasuk stochastic CFG)", "Hanya regular expression", "Hanya DFA", "Tidak dapat dimodelkan secara formal"], e: "Pasangan basa bersarang mirip kurung seimbang sehingga cocok untuk CFG. Pseudoknot yang menyilang berada di luar CFG biasa." },
    { q: "Mengapa alat analisis statis tidak dapat sempurna mendeteksi semua bug?", o: ["Banyak pertanyaan tentang perilaku program undecidable (Teorema Rice), sehingga alat memakai aproksimasi", "Karena programmer kurang teliti", "Karena CPU kurang cepat", "Karena bahasa pemrograman tidak punya grammar"], e: "Untuk hampir semua properti perilaku program, tidak ada algoritma yang selalu benar untuk semua program. Alat praktis menerima peringatan palsu atau membatasi cakupan." }
  ]
};

function buildQuestion(item, host, onAnswer) {
  const opts = shuffle(item.o.map((t, i) => ({ t, ok: i === 0 })));
  host.innerHTML = "";
  const p = document.createElement("p"); p.className = "q-text"; p.textContent = item.q;
  const lst = document.createElement("div"); lst.className = "opts";
  const fb = document.createElement("div"); fb.className = "feedback"; fb.setAttribute("aria-live", "polite");
  opts.forEach((o, k) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "opt";
    const key = document.createElement("span"); key.className = "opt-key"; key.textContent = "ABCD"[k];
    const txt = document.createElement("span"); txt.textContent = o.t;
    b.append(key, txt);
    b.addEventListener("click", () => {
      $$(".opt", lst).forEach((x, j) => { x.disabled = true; if (opts[j].ok) x.classList.add("correct"); });
      if (!o.ok) b.classList.add("wrong");
      fb.className = "feedback show " + (o.ok ? "good" : "bad");
      fb.innerHTML = "<b>" + (o.ok ? "Benar!" : "Kurang tepat.") + "</b> ";
      const s = document.createElement("span"); s.textContent = item.e; fb.append(s);
      if (onAnswer) onAnswer(o.ok);
    });
    lst.append(b);
  });
  host.append(p, lst, fb);
}
function initKC(key) {
  const box = $("#kcList"); if (!box) return;
  const items = KC[key]; let right = 0;
  items.forEach((it, i) => {
    const w = document.createElement("div"); w.className = "kc-item";
    const t = document.createElement("p"); t.className = "kc-title"; t.textContent = "Soal " + (i + 1) + " dari " + items.length;
    const q = document.createElement("div"); w.append(t, q); box.append(w);
    buildQuestion(it, q, ok => { if (ok) right++; $("#kcScore").textContent = "Skor: " + right + " dari " + items.length + " soal terjawab benar."; });
  });
}

/* =====================================================================
   PAGE 1 — Hierarki Chomsky (diagram bersarang interaktif)
   ===================================================================== */
const CH = {
  r3: { name: "Type 3 — Regular", form: "A → aB atau A → a (juga S → ε)", auto: "Finite Automaton (DFA/NFA)", ex: ["a*b*", "String biner berakhiran 01", "Pengenal identifier"], note: "Memori terbatas: tidak dapat menghitung tanpa batas. Setiap bahasa regular juga context-free." },
  r2: { name: "Type 2 — Context-Free", form: "A → α, dengan A satu variabel dan α string variabel/terminal (boleh ε)", auto: "Pushdown Automaton (PDA)", ex: ["aⁿbⁿ", "Kurung seimbang", "Palindrom", "Sintaks bahasa pemrograman"], note: "Menambah stack sehingga dapat mengingat struktur bersarang. Tidak dapat membandingkan tiga hitungan sekaligus (aⁿbⁿcⁿ)." },
  r1: { name: "Type 1 — Context-Sensitive", form: "αAβ → αγβ dengan γ ≠ ε (aturan tidak memendekkan)", auto: "Linear Bounded Automaton (LBA)", ex: ["aⁿbⁿcⁿ", "{ww | w ∈ {a,b}*}"], note: "Penggantian variabel boleh bergantung pada konteks kiri dan kanan. Keanggotaan string tetap dapat diputuskan." },
  r0: { name: "Type 0 — Recursively Enumerable", form: "α → β, dengan α memuat minimal satu variabel", auto: "Turing Machine", ex: ["Bahasa penerimaan Turing Machine (A_TM)", "Halting Problem"], note: "Paling umum: mencakup semua yang dapat dikenali Turing Machine, termasuk masalah yang undecidable." }
};
function initChomsky() {
  const svg = $("#chSvg"); if (!svg) return;
  let sel = "r2";
  const rings = [["r0", 300, 160, "Type 0 · Recursively Enumerable", 30], ["r1", 235, 125, "Type 1 · Context-Sensitive", 66], ["r2", 170, 92, "Type 2 · Context-Free", 102], ["r3", 105, 56, "Type 3 · Regular", 176]];
  const draw = () => {
    svg.innerHTML = rings.map(([id, rx, ry, label, ty]) =>
      '<g class="zone' + (sel === id ? " sel" : "") + '" data-c="' + id + '" tabindex="0" role="button" aria-label="' + label + '"><ellipse class="z-' + id + '" cx="320" cy="170" rx="' + rx + '" ry="' + ry + '"/></g>').join("") +
      rings.map(([id, , , label, ty]) => '<text x="320" y="' + ty + '">' + label + "</text>").join("");
    $$(".zone", svg).forEach(g => {
      const pick = () => { sel = g.dataset.c; draw(); info(); };
      g.addEventListener("click", pick);
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    });
    $$("#chBtns .chip").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.c === sel)));
  };
  const info = () => {
    const c = CH[sel];
    $("#chInfo").innerHTML = "<h3 style='margin-top:0'>" + esc(c.name) + "</h3><div class='info-grid'><div><b>Bentuk aturan produksi</b><p>" + esc(c.form) + "</p><b>Mesin pengenal</b><p>" + esc(c.auto) + "</p></div><div><b>Contoh bahasa</b>" + list(c.ex) + "</div></div><p style='margin:0'>" + esc(c.note) + "</p>";
  };
  ["r3", "r2", "r1", "r0"].forEach(k => {
    const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.dataset.c = k; b.textContent = CH[k].name.split(" — ")[0] + " · " + CH[k].name.split(" — ")[1];
    b.addEventListener("click", () => { sel = k; draw(); info(); }); $("#chBtns").append(b);
  });
  draw(); info();
}

/* =====================================================================
   PAGE 1 — Simulator PDA (penelusuran semua cabang nondeterministik)
   Format transisi: [dari, baca, pop, ke, push]  ("ε" = kosong)
   ===================================================================== */
const PDAS = {
  anbn: { name: "aⁿbⁿ (n ≥ 0)", ex: "aaabbb", acc: ["q3"], d: [["q0", "ε", "ε", "q1", "$"], ["q1", "a", "ε", "q1", "a"], ["q1", "b", "a", "q2", "ε"], ["q2", "b", "a", "q2", "ε"], ["q1", "ε", "$", "q3", "ε"], ["q2", "ε", "$", "q3", "ε"]] },
  paren: { name: "Kurung seimbang ( )", ex: "(()())", acc: ["q2"], d: [["q0", "ε", "ε", "q1", "$"], ["q1", "(", "ε", "q1", "("], ["q1", ")", "(", "q1", "ε"], ["q1", "ε", "$", "q2", "ε"]] },
  pal: { name: "Palindrom {a,b} (nondeterministik)", ex: "abbba", acc: ["q3"], d: [["q0", "ε", "ε", "q1", "$"], ["q1", "a", "ε", "q1", "a"], ["q1", "b", "ε", "q1", "b"], ["q1", "ε", "ε", "q2", "ε"], ["q1", "a", "ε", "q2", "ε"], ["q1", "b", "ε", "q2", "ε"], ["q2", "a", "a", "q2", "ε"], ["q2", "b", "b", "q2", "ε"], ["q2", "ε", "$", "q3", "ε"]] }
};
function runPDA(m, w) {
  const nodes = [{ q: "q0", i: 0, st: [], par: -1, tr: null }], seen = new Set(["q0|0|"]);
  for (let h = 0; h < nodes.length && nodes.length < 50000; h++) {
    const n = nodes[h];
    if (n.i === w.length && m.acc.includes(n.q)) { const path = []; for (let k = h; k >= 0; k = nodes[k].par) path.unshift(nodes[k]); return { ok: true, path, explored: nodes.length }; }
    for (const t of m.d) {
      if (t[0] !== n.q) continue;
      if (t[1] !== "ε" && w[n.i] !== t[1]) continue;
      if (t[2] !== "ε" && n.st[n.st.length - 1] !== t[2]) continue;
      const st = n.st.slice(); if (t[2] !== "ε") st.pop(); if (t[4] !== "ε") st.push(t[4]);
      const i = n.i + (t[1] === "ε" ? 0 : 1), key = t[3] + "|" + i + "|" + st.join("");
      if (seen.has(key)) continue; seen.add(key);
      nodes.push({ q: t[3], i, st, par: h, tr: t });
    }
  }
  return { ok: false, explored: nodes.length };
}
function initPDA() {
  const sel = $("#pdaSel"); if (!sel) return;
  Object.keys(PDAS).forEach(k => sel.add(new Option(PDAS[k].name, k)));
  const showDelta = () => {
    const m = PDAS[sel.value];
    $("#pdaDelta").innerHTML = "<thead><tr><th>Dari</th><th>Baca</th><th>Pop</th><th>Ke</th><th>Push</th></tr></thead><tbody>" +
      m.d.map(t => "<tr>" + t.map(x => "<td class='mono'>" + esc(x) + "</td>").join("") + "</tr>").join("") + "</tbody>";
    $("#pdaIn").value = m.ex; $("#pdaTrace").hidden = true;
    $("#pdaOut").innerHTML = "State awal <b>q0</b>, state akhir <b>" + m.acc.join(", ") + "</b>. Simbol <code>$</code> adalah penanda dasar stack, dan ε berarti kosong. Klik Jalankan.";
  };
  const run = () => {
    const m = PDAS[sel.value], w = $("#pdaIn").value.trim(), r = runPDA(m, w), tb = $("#pdaTrace");
    if (!r.ok) {
      tb.hidden = true;
      $("#pdaOut").innerHTML = "<strong class='tag-no'>Ditolak</strong> · tidak ada jalur komputasi yang mencapai state akhir dengan seluruh input terbaca (" + r.explored + " konfigurasi ditelusuri).<br><span class='muted'>String \"" + esc(w || "ε") + "\" ∉ bahasa ini.</span>";
      return;
    }
    $("#pdaOut").innerHTML = "<strong class='tag-ok'>Diterima</strong> · jalur diterima ditemukan dalam " + (r.path.length - 1) + " langkah.<br><span class='muted'>String \"" + esc(w || "ε") + "\" ∈ bahasa ini.</span>";
    tb.hidden = false;
    tb.innerHTML = "<thead><tr><th>#</th><th>Transisi (baca, pop → push)</th><th>State</th><th>Input tersisa</th><th>Stack (puncak di kanan)</th></tr></thead><tbody>" +
      r.path.map((n, k) => "<tr><td>" + k + "</td><td class='mono'>" + (n.tr ? esc(n.tr[0] + " —" + n.tr[1] + ", " + n.tr[2] + " → " + n.tr[4] + "→ " + n.tr[3]) : "(konfigurasi awal)") + "</td><td class='mono'>" + n.q + "</td><td class='mono'>" + esc(w.slice(n.i) || "ε") + "</td><td class='stk'>[ " + esc(n.st.join(" ") || "kosong") + " ]</td></tr>").join("") + "</tbody>";
  };
  sel.addEventListener("change", showDelta);
  $("#pdaRun").addEventListener("click", run);
  $("#pdaIn").addEventListener("keydown", e => { if (e.key === "Enter") run(); });
  showDelta();
}

/* =====================================================================
   PAGE 1 — Derivation Explorer + uji keanggotaan (algoritma Earley)
   Terminal dan variabel berupa satu karakter; variabel = kunci grammar.
   ===================================================================== */
const GR = {
  anbn: { name: "aⁿbⁿ", start: "S", rules: { S: ["aSb", ""] }, ex: "aabb" },
  paren: { name: "Kurung seimbang", start: "S", rules: { S: ["(S)S", ""] }, ex: "(())()" },
  pal: { name: "Palindrom {a,b}", start: "S", rules: { S: ["aSa", "bSb", "a", "b", ""] }, ex: "abbba" },
  expr: { name: "Ekspresi aritmetika (tak ambigu)", start: "E", rules: { E: ["E+T", "T"], T: ["T*F", "F"], F: ["(E)", "a"] }, ex: "a*(a+a)" },
  amb: { name: "Ekspresi (ambigu)", start: "E", rules: { E: ["E+E", "E*E", "(E)", "a"] }, ex: "a+a*a" }
};
function earley(G, start, w) {
  const nullable = new Set(); let ch = true;
  while (ch) { ch = false; for (const A in G) if (!nullable.has(A) && G[A].some(r => [...r].every(s => nullable.has(s)))) { nullable.add(A); ch = true; } }
  const n = w.length, S = Array.from({ length: n + 1 }, () => []), seen = Array.from({ length: n + 1 }, () => new Set());
  const add = (i, it) => { const k = it.A + ":" + it.r + ":" + it.d + ":" + it.o; if (!seen[i].has(k)) { seen[i].add(k); S[i].push(it); } };
  G[start].forEach((_, r) => add(0, { A: start, r, d: 0, o: 0 }));
  for (let i = 0; i <= n; i++) {
    for (let k = 0; k < S[i].length; k++) {
      const it = S[i][k], rule = G[it.A][it.r];
      if (it.d < rule.length) {
        const sym = rule[it.d];
        if (G[sym]) { G[sym].forEach((_, r) => add(i, { A: sym, r, d: 0, o: i })); if (nullable.has(sym)) add(i, { A: it.A, r: it.r, d: it.d + 1, o: it.o }); }
        else if (i < n && w[i] === sym) add(i + 1, { A: it.A, r: it.r, d: it.d + 1, o: it.o });
      } else {
        for (let q = 0; q < S[it.o].length; q++) { const p = S[it.o][q], pr = G[p.A][p.r]; if (p.d < pr.length && pr[p.d] === it.A) add(i, { A: p.A, r: p.r, d: p.d + 1, o: p.o }); }
      }
    }
  }
  return S[n].some(it => it.A === start && it.o === 0 && it.d === G[start][it.r].length);
}
function initExplorer() {
  const sel = $("#exSel"); if (!sel) return;
  Object.keys(GR).forEach(k => sel.add(new Option(GR[k].name, k)));
  let form, hist;
  const g = () => GR[sel.value];
  const leftmost = f => [...f].findIndex(c => g().rules[c]);
  const reset = () => { form = g().start; hist = []; $("#exTest").value = g().ex; $("#exTestOut").textContent = "Masukkan string (tanpa spasi). Kosongkan untuk menguji string kosong ε."; draw(); };
  const draw = () => {
    const G = g().rules, idx = leftmost(form);
    $("#exSent").innerHTML = form ? [...form].map(c => G[c] ? "<span class='v'>" + esc(c) + "</span>" : esc(c)).join("") : "ε";
    const box = $("#exRules"); box.innerHTML = "";
    for (const A in G) G[A].forEach((r, ri) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "chip";
      b.textContent = A + " → " + (r || "ε");
      const ok = idx >= 0 && form[idx] === A && (form.length - 1 + r.length) <= 40;
      b.disabled = !ok;
      b.addEventListener("click", () => { hist.push({ form, rule: b.textContent }); form = form.slice(0, idx) + r + form.slice(idx + 1); draw(); });
      box.append(b);
    });
    $("#exMsg").innerHTML = idx < 0 ? "<b class='tag-ok'>Selesai.</b> Tidak ada variabel tersisa, sehingga \"" + esc(form || "ε") + "\" ∈ L(G)." : "Variabel paling kiri: <b>" + esc(form[idx]) + "</b>. Pilih aturan yang akan dipakai.";
    $("#exHist").innerHTML = hist.map(h => "<li>" + esc(h.form || "ε") + "  ⇒  <span class='muted'>(" + esc(h.rule) + ")</span></li>").join("");
    $("#exUndo").disabled = !hist.length;
  };
  $("#exUndo").addEventListener("click", () => { const h = hist.pop(); if (h) { form = h.form; draw(); } });
  $("#exReset").addEventListener("click", reset);
  sel.addEventListener("change", reset);
  const test = () => {
    const w = $("#exTest").value.replace(/\s+/g, ""), G = g(), ok = earley(G.rules, G.start, w);
    $("#exTestOut").innerHTML = "\"" + esc(w || "ε") + "\" " + (ok ? "<strong class='tag-ok'>∈ L(G)</strong>: dapat diturunkan dari " + G.start + "." : "<strong class='tag-no'>∉ L(G)</strong>: tidak dapat diturunkan dari " + G.start + ".");
  };
  $("#exTestBtn").addEventListener("click", test);
  $("#exTest").addEventListener("keydown", e => { if (e.key === "Enter") test(); });
  reset();
}

/* =====================================================================
   PAGE 2 — Mini Compiler Front-End (lexer + recursive descent parser)
   ===================================================================== */
function lex(src) {
  const toks = []; let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9]/.test(ch)) {
      let j = i; while (j < src.length && /[0-9.]/.test(src[j])) j++;
      const t = src.slice(i, j);
      if (t.split(".").length > 2 || t.endsWith(".")) throw new Error("Token angka tidak valid \"" + t + "\" pada posisi " + (i + 1) + ".");
      toks.push({ k: "NUM", v: t, p: i }); i = j; continue;
    }
    if ("+-*/()".includes(ch)) { toks.push({ k: ch, v: ch, p: i }); i++; continue; }
    throw new Error("Lexer: karakter \"" + ch + "\" pada posisi " + (i + 1) + " tidak termasuk token mana pun.");
  }
  toks.push({ k: "EOF", v: "", p: src.length });
  return toks;
}
function parse(toks) {
  let p = 0; const peek = () => toks[p];
  const fail = m => { throw new Error("Parser: " + m); };
  const unexpected = what => { const t = peek(); fail(t.k === "EOF" ? "ekspresi berakhir tiba-tiba, " + what + " diharapkan." : "token \"" + t.v + "\" pada posisi " + (t.p + 1) + " tidak diharapkan, " + what + " diharapkan."); };
  function E() {
    const n = { n: "E", c: [] }; let a = T(); n.c.push(a.node); let v = a.v;
    while (peek().k === "+" || peek().k === "-") { const op = toks[p++]; n.c.push({ t: op.v }); const b = T(); n.c.push(b.node); v = op.k === "+" ? v + b.v : v - b.v; }
    return { node: n, v };
  }
  function T() {
    const n = { n: "T", c: [] }; let a = F(); n.c.push(a.node); let v = a.v;
    while (peek().k === "*" || peek().k === "/") {
      const op = toks[p++]; n.c.push({ t: op.v }); const b = F(); n.c.push(b.node);
      if (op.k === "/" && b.v === 0) throw new Error("Sintaks valid, tetapi saat evaluasi terjadi pembagian dengan nol.");
      v = op.k === "*" ? v * b.v : v / b.v;
    }
    return { node: n, v };
  }
  function F() {
    const t = peek();
    if (t.k === "NUM") { p++; return { node: { n: "F", c: [{ t: t.v }] }, v: +t.v }; }
    if (t.k === "(") {
      p++; const e = E();
      if (peek().k !== ")") unexpected("tanda \")\"");
      p++; return { node: { n: "F", c: [{ t: "(" }, e.node, { t: ")" }] }, v: e.v };
    }
    unexpected("angka atau \"(\"");
  }
  const r = E();
  if (peek().k !== "EOF") unexpected("operator atau akhir ekspresi");
  return r;
}
function drawTree(node, prefix = "", last = true, root = true) {
  let out = (root ? "" : prefix + (last ? "└── " : "├── ")) + (node.n || node.t) + "\n";
  if (node.c) { const np = root ? "" : prefix + (last ? "    " : "│   "); node.c.forEach((c, i) => { out += drawTree(c, np, i === node.c.length - 1, false); }); }
  return out;
}
function initCompiler() {
  const inp = $("#mcIn"); if (!inp) return;
  const run = () => {
    const src = inp.value, out = $("#mcOut"), tk = $("#mcTokens"), tr = $("#mcTree");
    tk.innerHTML = ""; tr.textContent = "";
    if (!src.trim()) { out.innerHTML = "<strong class='tag-no'>Kosong</strong> · ketik ekspresi terlebih dahulu."; return; }
    let toks;
    try { toks = lex(src); } catch (e) { out.innerHTML = "<strong class='tag-no'>Gagal pada tahap lexer</strong><br>" + esc(e.message); return; }
    toks.filter(t => t.k !== "EOF").forEach(t => { const c = document.createElement("span"); c.className = "chip"; c.style.cursor = "default"; c.textContent = (t.k === "NUM" ? "NUM " : "") + t.v; tk.append(c); });
    try {
      const r = parse(toks);
      out.innerHTML = "<strong class='tag-ok'>Sintaks valid</strong> · string ∈ L(G).<br>Nilai ekspresi: <strong>" + esc(+r.v.toFixed(6)) + "</strong>";
      tr.textContent = drawTree(r.node);
    } catch (e) { out.innerHTML = "<strong class='tag-no'>Gagal pada tahap parser/evaluasi</strong><br>" + esc(e.message) + "<br><span class='muted'>Token sah, tetapi susunannya tidak dapat diturunkan dari grammar.</span>"; }
  };
  $("#mcRun").addEventListener("click", run);
  inp.addEventListener("keydown", e => { if (e.key === "Enter") run(); });
  run();
}

/* =====================================================================
   PAGE 2 — Simulator DFA
   ===================================================================== */
const classify = c => /[A-Za-z_]/.test(c) ? "L" : /[0-9]/.test(c) ? "D" : "X";
const DFAS = {
  mod3: { name: "Bilangan biner kelipatan 3", states: ["r0", "r1", "r2"], start: "r0", acc: ["r0"], syms: [["0", "0"], ["1", "1"]], valid: c => c === "0" || c === "1", err: "Gunakan hanya simbol 0 dan 1.", ex: "110",
    step: (s, c) => "r" + ((2 * (+s[1]) + (+c)) % 3), sym: c => c,
    note: "State rᵢ berarti nilai bilangan yang sudah terbaca bersisa i jika dibagi 3. Membaca bit b mengubah nilai v menjadi 2v + b. Pola seperti ini muncul pada pemeriksaan sisa bagi dan checksum sederhana." },
  end01: { name: "Biner berakhiran 01", states: ["s0", "s1", "s2"], start: "s0", acc: ["s2"], syms: [["0", "0"], ["1", "1"]], valid: c => c === "0" || c === "1", err: "Gunakan hanya simbol 0 dan 1.", ex: "11001", sym: c => c,
    step: (s, c) => ({ s0: { 0: "s1", 1: "s0" }, s1: { 0: "s1", 1: "s2" }, s2: { 0: "s1", 1: "s0" } })[s][c],
    note: "s1 berarti simbol terakhir adalah 0, dan s2 berarti dua simbol terakhir adalah 01. Inilah dasar pencarian pola (pattern matching) dengan automaton." },
  id: { name: "Identifier (huruf/underscore diikuti huruf, angka, underscore)", states: ["q0", "q1", "dead"], start: "q0", acc: ["q1"], syms: [["L", "huruf atau _"], ["D", "angka"], ["X", "lainnya"]], valid: () => true, ex: "total_2", sym: classify,
    step: (s, k) => s === "dead" ? "dead" : s === "q0" ? (k === "L" ? "q1" : "dead") : (k === "X" ? "dead" : "q1"),
    note: "Beginilah lexer mengenali nama variabel: karakter pertama harus huruf atau underscore, selanjutnya boleh juga angka. State dead adalah jebakan: sekali masuk, string pasti ditolak." }
};
function initDFA() {
  const sel = $("#dfaSel"); if (!sel) return;
  Object.keys(DFAS).forEach(k => sel.add(new Option(DFAS[k].name, k)));
  const show = () => {
    const m = DFAS[sel.value];
    $("#dfaNote").textContent = m.note;
    $("#dfaDelta").innerHTML = "<thead><tr><th>State</th>" + m.syms.map(s => "<th>Input: " + esc(s[1]) + "</th>").join("") + "</tr></thead><tbody>" +
      m.states.map(s => "<tr><td class='mono'>" + (s === m.start ? "→ " : "") + (m.acc.includes(s) ? "((" + s + "))" : s) + "</td>" + m.syms.map(y => "<td class='mono'>" + m.step(s, y[0]) + "</td>").join("") + "</tr>").join("") + "</tbody>";
    $("#dfaIn").value = m.ex; $("#dfaTrace").hidden = true;
    $("#dfaOut").innerHTML = "State awal ditandai <b>→</b>, state akhir ditandai <b>((…))</b>. Klik Jalankan.";
  };
  const run = () => {
    const m = DFAS[sel.value], w = $("#dfaIn").value.trim(), tb = $("#dfaTrace");
    if (!w) { $("#dfaOut").innerHTML = "Masukkan minimal satu simbol."; tb.hidden = true; return; }
    if (![...w].every(m.valid)) { $("#dfaOut").innerHTML = "<strong class='tag-no'>Input tidak valid.</strong> " + esc(m.err); tb.hidden = true; return; }
    let s = m.start; const rows = [];
    [...w].forEach((c, i) => { const to = m.step(s, m.sym(c)); rows.push("<tr><td>" + (i + 1) + "</td><td class='mono'>" + esc(c) + "</td><td class='mono'>" + s + "</td><td class='mono'>" + to + "</td></tr>"); s = to; });
    const ok = m.acc.includes(s);
    $("#dfaOut").innerHTML = "State akhir: <b class='mono'>" + s + "</b> · " + (ok ? "<strong class='tag-ok'>Diterima</strong>" : "<strong class='tag-no'>Ditolak</strong>") + (sel.value === "mod3" && ok ? "<br><span class='muted'>Nilai desimal " + parseInt(w, 2) + " habis dibagi 3.</span>" : sel.value === "mod3" ? "<br><span class='muted'>Nilai desimal " + parseInt(w, 2) + " tidak habis dibagi 3.</span>" : "");
    tb.hidden = false;
    tb.innerHTML = "<thead><tr><th>Langkah</th><th>Simbol</th><th>Dari state</th><th>Ke state</th></tr></thead><tbody>" + rows.join("") + "</tbody>";
  };
  sel.addEventListener("change", show);
  $("#dfaRun").addEventListener("click", run);
  $("#dfaIn").addEventListener("keydown", e => { if (e.key === "Enter") run(); });
  show();
}

/* =====================================================================
   INISIALISASI
   ===================================================================== */
const page = document.body.dataset.page;
if (page === "cfg") { initChomsky(); initPDA(); initExplorer(); initKC("cfg"); }
if (page === "app") { initCompiler(); initDFA(); initKC("app"); }
