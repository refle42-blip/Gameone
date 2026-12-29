// Petualangan Juara PJOK - logika permainan
const TOTAL = QUESTIONS.length;
const TIME_PER_Q = 20;
const START_LIVES = 5;

let state = null;

function newGameState(name) {
  return {
    name: name || 'Pejuang PJOK',
    index: 0,
    score: 0,
    lives: START_LIVES,
    status: new Array(TOTAL).fill('locked'),
    log: [],
    timer: null,
    timeLeft: TIME_PER_Q,
    options: null,
    answered: false
  };
}

const screens = {
  start: document.getElementById('screen-start'),
  game: document.getElementById('screen-game'),
  result: document.getElementById('screen-result')
};
const el = (id) => document.getElementById(id);

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

let audioCtx = null;
function beep(freq, duration, type) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.value = 0.08;
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) { /* audio tidak didukung, abaikan */ }
}
function soundCorrect() { beep(880, 0.18, 'triangle'); setTimeout(() => beep(1180, 0.18, 'triangle'), 120); }
function soundWrong() { beep(180, 0.3, 'sawtooth'); }

const BEST_KEY = 'pjok_adventure_best_score';
function getBestScore() {
  try { return JSON.parse(localStorage.getItem(BEST_KEY)) || null; } catch (e) { return null; }
}
function setBestScore(entry) {
  const best = getBestScore();
  if (!best || entry.score > best.score) {
    try { localStorage.setItem(BEST_KEY, JSON.stringify(entry)); } catch (e) {}
    return entry;
  }
  return best;
}
function renderBestScore() {
  const best = getBestScore();
  el('best-score-display').textContent = best
    ? `🏅 Rekor terbaik: ${best.name} - ${best.score} poin (${best.correct}/${TOTAL} benar)`
    : '';
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function buildOptions(q) {
  const opts = q.options.map((text, i) => ({ text, correct: i === q.answer }));
  return shuffle(opts);
}

function renderMap() {
  const path = el('map-path');
  path.innerHTML = '';
  QUESTIONS.forEach((q, i) => {
    if (i > 0) {
      const c = document.createElement('div');
      c.className = 'connector';
      path.appendChild(c);
    }
    const node = document.createElement('div');
    node.className = 'node ' + state.status[i];
    node.innerHTML = `${q.icon}<span class="node-no">${i + 1}</span>`;
    node.dataset.index = i;
    if (state.status[i] === 'current') {
      node.addEventListener('click', () => openQuestion(i));
    }
    path.appendChild(node);
  });
  el('hud-progress-text').textContent = `${state.index} / ${TOTAL}`;
  el('hud-score').textContent = `⭐ Skor: ${state.score}`;
  el('hud-player').textContent = `🧑‍🎓 ${state.name}`;
  el('hud-lives').textContent = '❤️'.repeat(Math.max(state.lives, 0)) + '🤍'.repeat(Math.max(START_LIVES - state.lives, 0));
  el('progress-bar').style.width = `${(state.index / TOTAL) * 100}%`;
  const current = path.querySelector('.node.current');
  if (current) current.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
}



function openQuestion(i) {
  const q = QUESTIONS[i];
  state.options = buildOptions(q);
  state.timeLeft = TIME_PER_Q;
  state.answered = false;

  el('q-topic').textContent = `${q.icon} ${q.topic}`;
  el('q-number').textContent = `Pos ${i + 1} dari ${TOTAL}`;
  el('q-text').textContent = q.text;
  el('q-timer').textContent = `⏱ ${state.timeLeft}`;
  el('q-timer').classList.remove('low');
  el('q-feedback').classList.add('hidden');
  el('btn-next').classList.add('hidden');

  const optionsBox = el('q-options');
  optionsBox.innerHTML = '';
  state.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'q-option';
    btn.textContent = opt.text;
    btn.addEventListener('click', () => selectOption(idx));
    optionsBox.appendChild(btn);
  });

  el('modal-question').classList.remove('hidden');
  startTimer();
}

function startTimer() {
  clearInterval(state.timer);
  state.timer = setInterval(() => {
    state.timeLeft--;
    el('q-timer').textContent = `⏱ ${state.timeLeft}`;
    if (state.timeLeft <= 5) el('q-timer').classList.add('low');
    if (state.timeLeft <= 0) {
      clearInterval(state.timer);
      selectOption(-1);
    }
  }, 1000);
}

function selectOption(idx) {
  if (state.answered) return;
  state.answered = true;
  clearInterval(state.timer);
  const buttons = Array.from(el('q-options').children);
  buttons.forEach(b => b.classList.add('disabled'));

  const q = QUESTIONS[state.index];
  const correctIdx = state.options.findIndex(o => o.correct);
  const isCorrect = idx === correctIdx;

  if (idx >= 0) {
    buttons[idx].classList.add(isCorrect ? 'selected-correct' : 'selected-wrong');
  }
  if (!isCorrect) buttons[correctIdx].classList.add('reveal-correct');


  const feedback = el('q-feedback');
  feedback.classList.remove('hidden', 'ok', 'fail');
  if (isCorrect) {
    feedback.classList.add('ok');
    feedback.textContent = `✅ Benar! ${q.explain}`;
    state.score += 4;
    state.status[state.index] = 'correct';
    soundCorrect();
  } else {
    feedback.classList.add('fail');
    const msg = idx === -1 ? 'Waktu habis!' : 'Kurang tepat.';
    feedback.textContent = `❌ ${msg} ${q.explain}`;
    state.lives = Math.max(0, state.lives - 1);
    state.status[state.index] = 'wrong';
    soundWrong();
  }

  state.log.push({
    topic: q.topic, icon: q.icon, text: q.text,
    chosen: idx === -1 ? '(tidak dijawab)' : state.options[idx].text,
    correctText: q.options[q.answer], isCorrect
  });

  el('btn-next').classList.remove('hidden');
}

function goNext() {
  el('modal-question').classList.add('hidden');
  state.index++;
  if (state.index < TOTAL) {
    state.status[state.index] = 'current';
    renderMap();
  } else {
    finishGame();
  }
}


function finishGame() {
  const correctCount = state.log.filter(l => l.isCorrect).length;
  const pct = Math.round((correctCount / TOTAL) * 100);
  let badge, title;
  if (pct >= 90) { badge = '🥇'; title = 'Juara Emas!'; }
  else if (pct >= 75) { badge = '🥈'; title = 'Juara Perak!'; }
  else if (pct >= 60) { badge = '🥉'; title = 'Juara Perunggu!'; }
  else { badge = '💪'; title = 'Semangat Belajar Lagi!'; }

  setBestScore({ name: state.name, score: state.score, correct: correctCount, date: new Date().toISOString() });

  el('result-badge').textContent = badge;
  el('result-title').textContent = title;
  el('result-summary').textContent = `${state.name}, kamu menjawab benar ${correctCount} dari ${TOTAL} soal (${pct}%).`;
  el('result-stats').innerHTML = `
    <div class="stat">⭐ Skor<br>${state.score}</div>
    <div class="stat">✅ Benar<br>${correctCount}</div>
    <div class="stat">❌ Salah<br>${TOTAL - correctCount}</div>
    <div class="stat">❤️ Semangat<br>${state.lives}/${START_LIVES}</div>
  `;

  const reviewList = el('review-list');
  reviewList.innerHTML = state.log.map((l, i) => `
    <div class="review-item ${l.isCorrect ? 'ok' : 'fail'}">
      <b>${i + 1}. ${l.icon} ${l.topic}</b>
      ${l.text}<br>
      Jawabanmu: <i>${l.chosen}</i>${l.isCorrect ? '' : ` — Jawaban benar: <i>${l.correctText}</i>`}
    </div>
  `).join('');
  reviewList.classList.add('hidden');
  el('btn-review').textContent = 'Lihat Pembahasan 📖';

  renderBestScore();
  showScreen('result');
}

function startGame() {
  const nameInput = el('player-name').value.trim();
  state = newGameState(nameInput);
  state.status[0] = 'current';
  showScreen('game');
  renderMap();
}

function restartGame() {
  renderBestScore();
  showScreen('start');
}

el('btn-start').addEventListener('click', startGame);
el('player-name').addEventListener('keydown', (e) => { if (e.key === 'Enter') startGame(); });
el('btn-next').addEventListener('click', goNext);
el('btn-restart').addEventListener('click', restartGame);
el('btn-review').addEventListener('click', () => {
  const box = el('review-list');
  const willShow = box.classList.contains('hidden');
  box.classList.toggle('hidden');
  el('btn-review').textContent = willShow ? 'Sembunyikan Pembahasan 🔼' : 'Lihat Pembahasan 📖';
});

renderBestScore();
