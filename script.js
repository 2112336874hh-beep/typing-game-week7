// quotes
const quotes = [
  'When you have eliminated the impossible, whatever remains, however improbable, must be the truth.',
  'There is nothing more deceptive than an obvious fact.',
  'I never make exceptions. An exception disproves the rule.',
  'What one man can invent another can discover.',
  'Nothing clears up a case so much as stating it to another person.',
  'Education never ends, Watson. It is a series of lessons, with the greatest for the last.'
];

let words = [];
let wordIndex = 0;
let startTime = 0;
let playing = false;

// DOM
const quoteEl = document.getElementById('quote');
const msgEl = document.getElementById('message');
const inputEl = document.getElementById('typed-value');
const startBtn = document.getElementById('start');
const statusEl = document.getElementById('status');
const bestPill = document.getElementById('best');

// modal
const dlg = document.getElementById('resultDialog');
const resultText = document.getElementById('resultText');
const bestText = document.getElementById('bestText');
const restartBtn = document.getElementById('restart');

// storage
const KEY = 'typingBestV2';
function loadBest(){ let v=localStorage.getItem(KEY); return v?JSON.parse(v):null; }
function saveBest(d){ localStorage.setItem(KEY,JSON.stringify(d)); }
function updateBestPill(){
  const b = loadBest();
  bestPill.textContent = b ? `Best: ${b.seconds.toFixed(2)}s • ${Math.round(b.wpm)} WPM` : 'Best: -';
}
updateBestPill();

function setPlaying(on){
  playing = on;
  inputEl.disabled = !on;
  startBtn.disabled = on;
  statusEl.textContent = on ? 'Playing' : 'Ready';
  if(on) inputEl.focus();
}
function endGame(){
  setPlaying(false);
  inputEl.className = '';
}

// start game
startBtn.addEventListener('click', ()=>{
  const q = quotes[Math.floor(Math.random()*quotes.length)];
  words = q.split(' ');
  wordIndex = 0;

  quoteEl.innerHTML = words.map(w=>`<span>${w} </span>`).join('');
  quoteEl.childNodes[0].className='highlight';

  msgEl.textContent='';
  inputEl.value='';
  inputEl.className='';

  startTime = Date.now();
  setPlaying(true);
});

// input logic
inputEl.addEventListener('input', ()=>{
  if(!playing) return;

  const current = words[wordIndex];
  const typed = inputEl.value;

  // finished
  if(typed===current && wordIndex===words.length-1){
    const sec=(Date.now()-startTime)/1000;
    const wpm=words.length/(sec/60);

    msgEl.textContent=`✔ Finished in ${sec.toFixed(2)}s`;

    const best = loadBest();
    if(!best || sec<best.seconds || (sec===best.seconds && wpm>best.wpm)){
      saveBest({seconds:sec,wpm});
    }
    const nb = loadBest();

    resultText.textContent=`Time: ${sec.toFixed(2)}s • WPM: ${Math.round(wpm)}`;
    bestText.textContent=`Best: ${nb.seconds.toFixed(2)}s • ${Math.round(nb.wpm)} WPM`;
    updateBestPill();
    dlg.showModal();
    endGame();
    return;
  }

  // correct word -> next
  if(typed.endsWith(' ') && typed.trim()===current){
    inputEl.value='';
    wordIndex++;

    for(const n of quoteEl.childNodes) n.className='';
    if(quoteEl.childNodes[wordIndex]) quoteEl.childNodes[wordIndex].className='highlight';

    inputEl.classList.remove('error');
    inputEl.classList.add('ok','pulse');
    setTimeout(()=>inputEl.classList.remove('pulse'),180);
    return;
  }

  // typing check
  if(current.startsWith(typed)){
    inputEl.classList.remove('error');
    inputEl.classList.add('ok');
    msgEl.textContent='';
  } else{
    inputEl.classList.remove('ok');
    inputEl.classList.add('error');
    msgEl.textContent='오타! 다시 확인하세요';
  }
});

// modal restart
restartBtn.addEventListener('click',e=>{
  e.preventDefault();
  dlg.close();
  startBtn.click();
});
