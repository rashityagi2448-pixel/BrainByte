// ---- Quiz data: add or edit questions here ----
const questions = [
  { q: "Which symbol ends a statement in C?", options: [":", ";", ".", ","], answer: 1,
    why: "Every C statement ends with a semicolon." },
  { q: "What does this program print?", code: 'printf("%d", 5 / 2);', options: ["2.5", "3", "2", "Error"], answer: 2,
    why: "Both operands are integers, so C does integer division and drops the decimal part." },
  { q: "Which header file is needed to use printf()?", options: ["<stdlib.h>", "<stdio.h>", "<string.h>", "<math.h>"], answer: 1,
    why: "printf() and scanf() are declared in stdio.h (standard input/output)." },
  { q: "For int arr[5]; what is the index of the last element?", options: ["5", "6", "4", "0"], answer: 2,
    why: "Array indexing starts at 0, so valid indexes are 0 to 4." },
  { q: "Which loop always runs its body at least once?", options: ["for", "while", "do-while", "if"], answer: 2,
    why: "do-while checks its condition after running the body." },
  { q: "Typical size of an int in C on modern systems?", options: ["1 byte", "2 bytes", "4 bytes", "8 bytes"], answer: 2,
    why: "Most modern compilers use 4 bytes (32 bits) for int." },
  { q: "Supervised learning trains a model using:", options: ["Unlabeled data only", "Labeled data", "No data", "Random numbers"], answer: 1,
    why: "Supervised learning learns from examples that include the correct answer (label)." },
  { q: "Which of these is a classification task?", options: ["Predicting house price", "Detecting spam emails", "Forecasting temperature", "Estimating salary"], answer: 1,
    why: "Classification predicts a category (spam or not spam). The others predict numbers." },
  { q: "Which Python library is the base for numerical arrays in ML?", options: ["NumPy", "Flask", "Tkinter", "Pygame"], answer: 0,
    why: "NumPy provides fast arrays; libraries like pandas and scikit-learn build on it." },
  { q: "Overfitting means the model:", options: ["Is too simple", "Does well on training data but poorly on new data", "Trains too fast", "Has no errors"], answer: 1,
    why: "It memorizes the training data instead of learning general patterns." }
];

// ---- State ----
let current = 0, streak = 0;
let picked = new Array(questions.length).fill(null);
let soundOn = true, audioCtx = null;
const $ = id => document.getElementById(id);
const screens = { start: $("start"), quiz: $("quiz"), result: $("result") };
const score = () => picked.filter((p, i) => p === questions[i].answer).length;

// ---- Sound effects (Web Audio API, no files needed) ----
function tone(freq, start, dur, type = "sine", vol = 0.15) {
  if (!soundOn) return;
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  const t = audioCtx.currentTime + start;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(t); o.stop(t + dur);
}
const sfx = {
  click: () => tone(520, 0, 0.08, "triangle"),
  right: () => { tone(660, 0, 0.15); tone(880, 0.12, 0.25); },
  wrong: () => { tone(200, 0, 0.25, "sawtooth", 0.1); tone(150, 0.15, 0.3, "sawtooth", 0.1); },
  win:   () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.3))
};

// ---- Helpers ----
const CHECK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>';
const CROSS = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';

function show(name) {
  Object.entries(screens).forEach(([k, el]) => el.classList.toggle("hidden", k !== name));
}
function getBest() { try { return +localStorage.getItem("brainbyteBest") || 0; } catch { return 0; } }
function setBest(v) { try { localStorage.setItem("brainbyteBest", v); } catch {} }
function updateBestLine() {
  const b = getBest();
  $("bestLine").textContent = b ? `Your best score: ${b} / ${questions.length}` : "";
}

function confetti() {
  const colors = ["#5b4bdb", "#14b8a6", "#f59e0b", "#ef4444", "#7a63f0"];
  for (let i = 0; i < 60; i++) {
    const c = document.createElement("div");
    c.className = "confetti";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = 2 + Math.random() * 2 + "s";
    c.style.animationDelay = Math.random() * 0.6 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 5000);
  }
}

// ---- Quiz flow ----
function render() {
  const item = questions[current];
  $("counter").textContent = `Question ${current + 1} of ${questions.length}`;
  $("scoreLive").textContent = `Score ${score()}`;
  $("streak").textContent = streak;
  $("barFill").style.width = `${(current / questions.length) * 100}%`;
  $("question").textContent = item.q;
  // replay the heading animation for each question
  $("question").style.animation = "none"; void $("question").offsetWidth; $("question").style.animation = "";

  const code = $("code");
  code.classList.toggle("hidden", !item.code);
  code.textContent = item.code || "";

  const box = $("options");
  box.innerHTML = "";
  item.options.forEach((text, i) => {
    const b = document.createElement("button");
    b.className = "opt";
    const label = document.createElement("span");
    label.textContent = text;
    b.appendChild(label);
    b.addEventListener("click", () => choose(i));
    box.appendChild(b);
  });

  if (picked[current] !== null) lock(false); else clearFeedback();
  $("prevBtn").disabled = current === 0;
  $("nextBtn").textContent = current === questions.length - 1 ? "Finish" : "Next";
  $("nextBtn").disabled = picked[current] === null;
}

function choose(i) {
  if (picked[current] !== null) return;
  picked[current] = i;
  const right = i === questions[current].answer;
  streak = right ? streak + 1 : 0;
  right ? sfx.right() : sfx.wrong();
  $("scoreLive").textContent = `Score ${score()}`;
  $("streak").textContent = streak;
  if (right && streak >= 2) { const s = $("streakPill"); s.classList.remove("hot"); void s.offsetWidth; s.classList.add("hot"); }
  lock(true);
  $("nextBtn").disabled = false;
}

function lock(animate) {
  const item = questions[current], chosen = picked[current];
  [...$("options").children].forEach((b, i) => {
    b.disabled = true;
    const mark = (cls, icon) => {
      b.classList.add(cls);
      const s = document.createElement("span");
      s.className = "ico"; s.innerHTML = icon; b.appendChild(s);
      if (!animate) b.style.animation = "none";
    };
    if (i === item.answer) mark("correct", CHECK);
    else if (i === chosen) mark("wrong", CROSS);
  });
  const right = chosen === item.answer;
  const fb = $("feedback");
  fb.className = "feedback " + (right ? "ok" : "bad");
  fb.textContent = (right ? "Correct! " : "Not quite. ") + item.why;
}
function clearFeedback() { $("feedback").className = "feedback"; $("feedback").textContent = ""; }

function finish() {
  const s = score(), n = questions.length;
  if (s > getBest()) setBest(s);
  $("finalOf").textContent = `out of ${n}`;
  $("finalTitle").textContent =
    s === n ? "Perfect score!" : s >= n * 0.7 ? "Great job!" : s >= n * 0.4 ? "Good effort!" : "Keep practicing!";
  $("message").textContent =
    s >= n * 0.7 ? "You know your basics. Check the review below." : "Read the explanations below and try again.";

  const list = $("review");
  list.innerHTML = "";
  questions.forEach((item, i) => {
    const ok = picked[i] === item.answer;
    const li = document.createElement("li");
    li.className = ok ? "r-ok" : "r-bad";
    const text = document.createElement("span");
    text.textContent = `${i + 1}. ${item.q} ${ok ? "Correct." : "Answer: " + item.options[item.answer] + ". " + item.why}`;
    li.innerHTML = ok ? CHECK : CROSS;
    li.firstChild.style.flex = "none"; li.firstChild.style.marginTop = "3px";
    li.appendChild(text);
    list.appendChild(li);
  });

  show("result");
  // animate ring and count-up number
  const ring = $("ringFg");
  ring.style.strokeDashoffset = 326.7;
  requestAnimationFrame(() => requestAnimationFrame(() => { ring.style.strokeDashoffset = 326.7 * (1 - s / n); }));
  let k = 0; $("finalNum").textContent = 0;
  const timer = setInterval(() => { $("finalNum").textContent = Math.min(++k, s); if (k >= s) clearInterval(timer); }, 900 / Math.max(s, 1));
  if (s >= n * 0.7) { sfx.win(); confetti(); }
}

// ---- Events ----
$("startBtn").addEventListener("click", () => { sfx.click(); show("quiz"); render(); });
$("prevBtn").addEventListener("click", () => { sfx.click(); if (current > 0) { current--; render(); } });
$("nextBtn").addEventListener("click", () => {
  sfx.click();
  if (current < questions.length - 1) { current++; render(); } else finish();
});
$("restartBtn").addEventListener("click", () => {
  sfx.click();
  current = 0; streak = 0;
  picked = new Array(questions.length).fill(null);
  updateBestLine(); show("start");
});
$("soundBtn").addEventListener("click", () => {
  soundOn = !soundOn;
  $("soundOn").classList.toggle("hidden", !soundOn);
  $("soundOff").classList.toggle("hidden", soundOn);
  $("soundBtn").setAttribute("aria-label", soundOn ? "Turn sound off" : "Turn sound on");
  sfx.click();
});
updateBestLine();
