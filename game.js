// Dragon Math - enhanced version
const startBtn = document.getElementById('startBtn');
const howBtn = document.getElementById('howBtn');
const howBack = document.getElementById('howBack');
const difficultySel = document.getElementById('difficulty');
const menu = document.getElementById('menu');
const game = document.getElementById('game');
const end = document.getElementById('end');
const how = document.getElementById('how');
const questionText = document.getElementById('questionText');
const choicesDiv = document.getElementById('choices');
const feedback = document.getElementById('feedback');
const nextBtn = document.getElementById('nextBtn');
const quitBtn = document.getElementById('quitBtn');
const retryBtn = document.getElementById('retryBtn');
const backMenuBtn = document.getElementById('backMenuBtn');
const pointsSpan = document.getElementById('points');
const finalScore = document.getElementById('finalScore');
const bestStreakEl = document.getElementById('bestStreak');
const streakCountEl = document.getElementById('streakCount');
const levelBanner = document.getElementById('levelBanner');
const powerupsDiv = document.getElementById('powerups');
const effects = document.getElementById('effects');

let points = 0;
let currentAnswer = null;
let totalQuestions = 15;
let asked = 0;
let difficulty = 2;
let streak = 0;
let bestStreak = 0;
let inBonus = false;
let bonusNext = Math.floor(Math.random()*(4))+3;
let powerups = {hint:1, remove2:1};

let audioCtx = null;
function initAudio(){ if(audioCtx) return; audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
function beep(freq, time=0.12, type='sine', gain=0.12){
  try{
    initAudio();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.value = gain;
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + time);
  }catch(e){}
}

startBtn.addEventListener('click', () => {
  difficulty = parseInt(difficultySel.value);
  points = 0; asked = 0; streak = 0; bestStreak = 0; inBonus=false;
  pointsSpan.textContent = points; streakCountEl.textContent = streak;
  menu.classList.add('hidden'); game.classList.remove('hidden'); end.classList.add('hidden'); how.classList.add('hidden');
  powerups = {hint:1, remove2:1}; powerupsDiv.innerHTML=''; bonusNext = Math.floor(Math.random()*(4))+3;
  showPowerups(); nextQuestion();
});

howBtn.addEventListener('click', ()=>{ menu.classList.add('hidden'); how.classList.remove('hidden');});
howBack.addEventListener('click', ()=>{ how.classList.add('hidden'); menu.classList.remove('hidden');});

quitBtn.addEventListener('click', ()=> endGame());
nextBtn.addEventListener('click', ()=> nextQuestion());
retryBtn.addEventListener('click', ()=> startBtn.click());
backMenuBtn.addEventListener('click', ()=>{ menu.classList.remove('hidden'); game.classList.add('hidden'); end.classList.add('hidden'); });

function randInt(a,b){ return Math.floor(Math.random()*(b-a+1))+a; }

function generateEquation(d){
  let a,b,c,x;
  if(d===1){ a = randInt(1,5); x = randInt(-5,10); b = randInt(-5,10); c = a*x + b; }
  else if(d===2){ a = randInt(1,9); x = randInt(-10,15); b = randInt(-10,15); c = a*x + b; }
  else { a = randInt(-9,9); if(a===0) a = randInt(1,9); x = randInt(-15,25); b = randInt(-20,20); c = a*x + b; }
  return {a,b,c,x};
}

function buildQuestionObj(d){
  const eq = generateEquation(d);
  const text = `${eq.a}x ${eq.b>=0?'+':'-'} ${Math.abs(eq.b)} = ${eq.c}`;
  const correct = eq.x;
  let choices = new Set(); choices.add(correct);
  while(choices.size < 4){
    const offset = randInt(-8,8); if(offset===0) continue; choices.add(correct + offset);
  }
  const arr = Array.from(choices);
  for(let i=arr.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; }
  return {text,correct,choices:arr};
}

function clearChoices(){ choicesDiv.innerHTML=''; feedback.textContent=''; nextBtn.classList.add('hidden'); effects.innerHTML=''; }

function showPowerups(){
  powerupsDiv.innerHTML = '';
  if(powerups.hint>0){
    const b = document.createElement('button'); b.className='powerup'; b.textContent='Pista ('+powerups.hint+')';
    b.onclick = ()=> useHint(b); powerupsDiv.appendChild(b);
  }
  if(powerups.remove2>0){
    const b = document.createElement('button'); b.className='powerup'; b.textContent='Eliminar 2 ('+powerups.remove2+')';
    b.onclick = ()=> useRemove2(b); powerupsDiv.appendChild(b);
  }
}

function useHint(btn){
  if(powerups.hint<=0) return;
  powerups.hint--; btn.classList.add('used'); showPowerups();
  const sign = currentAnswer >= 0 ? '≥' : '≤';
  feedback.textContent = `Pista: x ${sign} ${Math.abs(currentAnswer)-Math.min(3,Math.abs(currentAnswer))}`;
  beep(600,0.12,'sine',0.08);
}

function useRemove2(btn){
  if(powerups.remove2<=0) return;
  powerups.remove2--; btn.classList.add('used'); showPowerups();
  const buttons = Array.from(choicesDiv.querySelectorAll('button')).filter(b=> !b.classList.contains('correct') && !b.disabled);
  let removed = 0;
  while(buttons.length && removed < 2){
    const idx = randInt(0,buttons.length-1); const b = buttons.splice(idx,1)[0];
    b.disabled = true; b.style.opacity = 0.35; removed++;
  }
  beep(450,0.12,'triangle',0.06);
}

function nextQuestion(){
  if(asked >= totalQuestions){ endGame(); return; }
  asked++;
  clearChoices();
  if(asked === bonusNext){
    inBonus = true;
    levelBanner.textContent = '¡¡Nivel Dragón (BONUS)!!';
    levelBanner.style.background = 'linear-gradient(90deg,#3b0d0d,#1b0707)';
    createEffect('fire');
    showBonusIntro();
    bonusNext = asked + randInt(4,6);
  } else {
    inBonus = false;
    levelBanner.textContent = 'Nivel Normal';
    levelBanner.style.background = '';
  }

  const q = buildQuestionObj(difficulty);
  currentAnswer = q.correct;
  questionText.textContent = `Pregunta ${asked}/${totalQuestions}: Resuelve para x — ${q.text}`;
  q.choices.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'choiceBtn';
    btn.textContent = opt;
    btn.addEventListener('click', () => chooseAnswer(opt, btn));
    choicesDiv.appendChild(btn);
  });
  showPowerups();
}

function showBonusIntro(){
  const e = document.createElement('div'); e.className='fire'; e.style.right='10px'; e.style.top='20%';
  effects.appendChild(e);
  beep(880,0.18,'sawtooth',0.14);
  setTimeout(()=>{ effects.innerHTML=''; },900);
}

function chooseAnswer(opt, btn){
  const buttons = choicesDiv.querySelectorAll('button');
  buttons.forEach(b=> b.disabled = true);

  if(opt === currentAnswer){
    btn.classList.add('correct');
    feedback.textContent = inBonus ? '¡Acertaste el Nivel Dragón!' : '¡Correcto!';
    streak++; streakCountEl.textContent = streak; if(streak > bestStreak) bestStreak = streak;
    let earned = 10;
    if(inBonus) earned += 50;
    if(streak >=3) earned *= 2;
    points += earned; pointsSpan.textContent = points;
    beep(900,0.12,'sine',0.12);
    createEffect('spark', btn);
  } else {
    btn.classList.add('wrong');
    feedback.textContent = `Incorrecto. La respuesta correcta era ${currentAnswer}`;
    streak = 0; streakCountEl.textContent = streak;
    points = Math.max(0, points - 8); pointsSpan.textContent = points;
    buttons.forEach(b=> { if(parseInt(b.textContent) === currentAnswer) b.classList.add('correct'); });
    beep(160,0.2,'sine',0.12);
    createEffect('smoke', btn);
  }
  nextBtn.classList.remove('hidden');
  inBonus = false;
}

function endGame(){
  game.classList.add('hidden'); end.classList.remove('hidden');
  finalScore.textContent = points; bestStreakEl.textContent = bestStreak;
  if(points > 0) beep(520,0.18,'sine',0.12);
}

function createEffect(type, targetBtn){
  const el = document.createElement('div'); el.className = 'fx ' + type;
  if(targetBtn){
    const rect = targetBtn.getBoundingClientRect();
    el.style.position = 'absolute';
    el.style.left = (rect.left + rect.width/2) + 'px';
    el.style.top = (rect.top + rect.height/2) + 'px';
    el.style.transform = 'translate(-50%,-50%)';
    document.body.appendChild(el);
    setTimeout(()=> el.remove(),900);
  } else {
    effects.appendChild(el);
    setTimeout(()=> el.remove(),900);
  }
}

(function addFxStyles(){
  const s = document.createElement('style'); s.innerHTML = `
  .fx{pointer-events:none;z-index:9999}
  .fx.spark{width:90px;height:90px;background:radial-gradient(circle, rgba(255,255,255,0.9), rgba(255,200,80,0.6), rgba(255,120,30,0));border-radius:50%;filter:blur(6px);animation:pop 0.8s ease-out;}
  .fx.smoke{width:120px;height:120px;background:radial-gradient(circle, rgba(120,120,120,0.8), rgba(60,60,60,0.2));filter:blur(8px);opacity:0.9;animation:rise 1.2s ease-out;}
  @keyframes pop{0%{transform:scale(0.4);opacity:0.0}40%{opacity:1;transform:scale(1.05)}100%{transform:scale(1.3);opacity:0}}
  @keyframes rise{0%{transform:translateY(0) scale(0.6);opacity:0.0}50%{opacity:0.8}100%{transform:translateY(-60px) scale(1.2);opacity:0}}
  `; document.head.appendChild(s);
})();
