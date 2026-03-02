// ══ STATE ══
const state = { type:'', room:1, emoji:'👔', email:'', phone:'' };
const typeNames = { 'رجالي':'الرجالية','حريمي':'النسائية','أطفال':'الأطفال' };
const typeEmojis = { 'رجالي':'👔','حريمي':'👗','أطفال':'👶' };
const days = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

let cdInterval, idleTimer;

// ══ CLOCK ══
function updateClock() {
  const n = new Date();
  const p = x => String(x).padStart(2,'0');
  document.getElementById('clock').textContent = p(n.getHours()) + ':' + p(n.getMinutes());
  document.getElementById('dayName').textContent = days[n.getDay()];
  document.getElementById('dateNum').textContent = n.getDate();
  document.getElementById('monthName').textContent = months[n.getMonth()];
  document.getElementById('yearNum').textContent = n.getFullYear();
}
updateClock();
setInterval(updateClock, 1000);

// ══ PARTICLES ══
const cv = document.getElementById('cv');
const cx = cv.getContext('2d');
function resizeCanvas() { cv.width = innerWidth; cv.height = innerHeight; }
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const pts = Array.from({length:65}, () => ({
  x: Math.random() * innerWidth,
  y: Math.random() * innerHeight,
  r: Math.random() * 1.5 + 0.4,
  dx: (Math.random() - 0.5) * 0.22,
  dy: -Math.random() * 0.38 - 0.1,
  a: Math.random() * 0.35 + 0.05,
  c: Math.random() > 0.65 ? '0,212,255' : '59,123,255'
}));

function drawParticles() {
  cx.clearRect(0, 0, cv.width, cv.height);
  pts.forEach(p => {
    cx.beginPath();
    cx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    cx.fillStyle = `rgba(${p.c},${p.a})`;
    cx.fill();
    p.x += p.dx; p.y += p.dy;
    if (p.y < -10) { p.y = cv.height + 10; p.x = Math.random() * cv.width; }
  });
  requestAnimationFrame(drawParticles);
}
drawParticles();

// ══ NAVIGATION ══
function go(n) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('s' + n).classList.add('active');
  resetIdle();
}

// ══ IDLE ══
function resetIdle() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    const active = document.querySelector('.screen.active');
    if (active && active.id !== 's1') {
      document.getElementById('idle').classList.add('show');
    }
  }, 60000);
}

function resetKiosk() {
  clearInterval(cdInterval);
  state.type = ''; state.room = 1; state.emoji = '👔';
  state.email = ''; state.phone = '';
  document.getElementById('emailInput').value = '';
  document.getElementById('phoneInput').value = '';
  document.querySelectorAll('.type-card').forEach(c => c.classList.remove('sel'));
  document.getElementById('idle').classList.remove('show');
  go(1);
}

// ══ SCAN STEPS ══
function runScan() {
  go(5);
  const ids = ['ss1','ss2','ss3'];
  ids.forEach(id => { const el = document.getElementById(id); el.className = 'ss'; });
  let i = 0;
  function next() {
    if (i > 0) {
      const prev = document.getElementById(ids[i-1]);
      prev.classList.remove('act'); prev.classList.add('done');
    }
    if (i < ids.length) {
      document.getElementById(ids[i]).classList.add('act');
      i++; setTimeout(next, 1000);
    } else {
      setTimeout(() => showConfirm(), 500);
    }
  }
  next();
}

// ══ CONFIRM ══
function showConfirm() {
  const e = state.emoji, t = state.type, r = state.room;
  document.getElementById('confIcon').textContent = e;
  document.getElementById('confTitle').textContent = 'ملابس ' + t;
  document.getElementById('confType').textContent = t;
  document.getElementById('confRoom').textContent = 'الغرفة ' + r;

  const contact = [state.email, state.phone].filter(Boolean).join(' • ');
  document.getElementById('confContact').textContent = contact || '—';
  document.getElementById('confContact').className = contact ? 'cg-v b' : 'cg-v muted';
  go(6);
}

// ══ SEND + THANKS ══
async function doConfirm() {
  const id = '#' + String(Math.floor(Math.random() * 9000) + 1000);
  document.getElementById('recType').textContent = state.type;
  document.getElementById('recRoom').textContent = state.room;
  document.getElementById('recId').textContent = id;
  go(7);

  try {
    await fetch('/api/kiosk/donate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: state.type, room: state.room, source: 'kiosk',
        email: state.email || null, phone: state.phone || null
      })
    });
  } catch(e) {}

  let n = 10;
  document.getElementById('cdNum').textContent = n;
  document.getElementById('cdFill').style.width = '100%';
  cdInterval = setInterval(() => {
    n--;
    document.getElementById('cdNum').textContent = n;
    document.getElementById('cdFill').style.width = (n * 10) + '%';
    if (n <= 0) { clearInterval(cdInterval); resetKiosk(); }
  }, 1000);
}

// ══ EVENT LISTENERS ══
document.getElementById('btnStart').addEventListener('click', () => go(2));

document.getElementById('btnBack2').addEventListener('click', () => go(1));

document.querySelectorAll('.type-card').forEach(card => {
  card.addEventListener('click', () => {
    state.type = card.dataset.type;
    state.room = parseInt(card.dataset.room);
    state.emoji = typeEmojis[state.type];

    document.querySelectorAll('.type-card').forEach(c => c.classList.remove('sel'));
    card.classList.add('sel');

    document.getElementById('ibEmoji').textContent = state.emoji;
    document.getElementById('ibType').textContent = typeNames[state.type];

    setTimeout(() => go(3), 320);
  });
});

document.getElementById('btnBack3').addEventListener('click', () => go(2));
document.getElementById('btnDone3').addEventListener('click', () => go(4));

document.getElementById('btnBack4').addEventListener('click', () => go(3));
document.getElementById('btnSkip4').addEventListener('click', () => runScan());
document.getElementById('btnNext4').addEventListener('click', () => {
  state.email = document.getElementById('emailInput').value.trim();
  state.phone = document.getElementById('phoneInput').value.trim();
  runScan();
});

document.getElementById('btnBack6').addEventListener('click', () => go(4));
document.getElementById('btnConfirm').addEventListener('click', () => doConfirm());

document.getElementById('idle').addEventListener('click', () => resetKiosk());

document.addEventListener('click', resetIdle);
document.addEventListener('touchstart', resetIdle);
resetIdle();
