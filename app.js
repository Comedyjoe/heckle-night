'use strict';

const jokes = [
  { setup: 'I started a band called 1023 Megabytes…', punchline: 'We still haven\'t gotten a gig.' },
  { setup: 'I told my suitcase there would be no vacation this year…', punchline: 'Now I\'m dealing with emotional baggage.' },
  { setup: 'My therapist says I have a preoccupation with vengeance…', punchline: 'We\'ll see about that.' }
];

const responses = {
  tomato: ['A tomato? Finally, a fruit that understands my material.', 'Nice throw! Usually the tomatoes are the only ones getting roasted.', 'I asked for fresh material, not fresh produce.'],
  sock: ['A sock! Great, the room is finally giving me the boot.', 'Is that your lucky sock? Because it just changed my luck.', 'I love a clean heckle. That one is... less clean.'],
  chicken: ['A rubber chicken! My agent said the act needed more poultry.', 'Finally, someone who thinks my jokes are fowl too.', 'That chicken has better timing than my drummer.'],
  laugh: ['Thank you! I can hear my confidence putting its shoes back on.', 'One laugh! Everybody, stay calm. This could be a trend.', 'You laughed! I knew this room had at least one working smoke detector.']
};
const reactionFaces = { tomato: '😵‍💫', sock: '🤧', chicken: '😳', laugh: '😄' };
const throwEmojis = { tomato: '🍅', sock: '🧦', chicken: '🐔' };
const reactionLines = {
  tomato: 'The tomato has entered the chat.',
  sock: 'A sock flies! The front row is reconsidering its choices.',
  chicken: 'The chicken takes flight. Poultry in motion!',
  laugh: 'A laugh! The comic has gained one (1) confidence.'
};

let score = 50;
let setIndex = 0;
let actedThisSet = false;
let soundEnabled = false;
let toastTimer;
let audioContext;

const $ = (selector) => document.querySelector(selector);
const stage = $('#stage');
const comic = $('#comic');
const comicWrap = $('#comic-wrap');

function setScore(next) {
  score = Math.max(0, Math.min(100, next));
  $('#score').textContent = String(score);
  $('#score-fill').style.width = `${score}%`;
  $('#score-meter').setAttribute('aria-valuenow', String(score));
  $('#score-mood').textContent = score >= 70 ? '😂' : score >= 40 ? '😐' : '🥶';
}

function playTone(kind) {
  if (!soundEnabled) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = kind === 'laugh' ? 660 : 190;
    gain.gain.setValueAtTime(0.06, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.18);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.18);
  } catch (error) {
    console.warn('Sound effects are unavailable in this browser.', error);
    soundEnabled = false;
    $('#sound-toggle').setAttribute('aria-pressed', 'false');
    $('#sound-label').textContent = 'SOUND OFF';
    $('#sound-icon').textContent = '♪';
  }
}

function announce(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 1700);
}

function animateComic(kind) {
  comic.textContent = reactionFaces[kind];
  comicWrap.classList.remove('hit', 'laughing');
  void comicWrap.offsetWidth;
  comicWrap.classList.add(kind === 'laugh' ? 'laughing' : 'hit');
  window.setTimeout(() => {
    comicWrap.classList.remove('hit', 'laughing');
    comic.textContent = '😎';
  }, 850);
}

function throwProp(kind) {
  const prop = document.createElement('span');
  prop.className = 'projectile';
  prop.textContent = throwEmojis[kind];
  prop.setAttribute('aria-hidden', 'true');
  prop.style.setProperty('--drift', `${Math.round(Math.random() * 110 - 55)}px`);
  stage.append(prop);
  window.setTimeout(() => prop.remove(), 850);
}

function react(kind) {
  if (actedThisSet) {
    announce('One reaction per joke! The comic needs a moment.');
    return;
  }
  actedThisSet = true;
  const isLaugh = kind === 'laugh';
  const lines = responses[kind];
  const comeback = lines[Math.floor(Math.random() * lines.length)];
  $('#comic-bubble').textContent = comeback;
  $('#stage-caption').innerHTML = `<span class="caption-star">✦</span> ${reactionLines[kind]}`;
  $('#panel-note').textContent = isLaugh ? 'That laugh just paid the rent. Almost.' : 'The comic is attempting a recovery...';
  if (isLaugh) {
    setScore(score + 13);
    animateComic('laugh');
  } else {
    setScore(score - 8);
    animateComic(kind);
    throwProp(kind);
  }
  playTone(kind);
  $('#next-button').disabled = false;
  announce(isLaugh ? 'A rare laugh! The comic lives to tell another joke.' : 'Plush projectile away! The comic has a comeback.');
}

function showJoke(index) {
  const joke = jokes[index];
  $('#joke-text').textContent = joke.setup;
  $('#joke-punchline').textContent = joke.punchline;
  $('#set-number').textContent = `0${index + 1}`;
  $('#comic-bubble').textContent = index === 0 ? 'Tough room. I can work with tough.' : 'New joke. New chance. No pressure.';
  $('#stage-caption').innerHTML = '<span class="caption-star">✦</span> The crowd is watching. Make your move.';
  $('#panel-note').textContent = 'Pick a reaction. The comic can take it.';
  $('#next-button').disabled = true;
  comic.textContent = '😎';
  actedThisSet = false;
  for (let i = 1; i <= jokes.length; i++) {
    const dot = $(`#dot-${i}`);
    dot.classList.toggle('active', i === index + 1);
    dot.classList.toggle('done', i < index + 1);
  }
}

function nextJoke() {
  if (!actedThisSet) return;
  if (setIndex < jokes.length - 1) {
    setIndex += 1;
    showJoke(setIndex);
  } else {
    $('#comic-bubble').textContent = score >= 65 ? 'You made this room almost pleasant. Weird.' : 'I thought we had something. Guess not.';
    $('#stage-caption').innerHTML = '<span class="caption-star">✦</span> That is the set! The comic bows (carefully).';
    $('#panel-note').textContent = `Set complete! Final room score: ${score}/100.`;
    $('#next-button').disabled = true;
    $('#next-button').innerHTML = 'Set complete <span aria-hidden="true">✦</span>';
    announce(`Show's over! Final room score: ${score}/100.`);
  }
}

function resetGame() {
  score = 50;
  setIndex = 0;
  $('#next-button').innerHTML = 'Next joke <span aria-hidden="true">→</span>';
  setScore(score);
  showJoke(setIndex);
  announce('Fresh set! Try to keep the room together.');
}

document.querySelectorAll('.throw-button').forEach((button) => {
  button.addEventListener('click', () => react(button.dataset.item));
});
$('#laugh-button').addEventListener('click', () => react('laugh'));
$('#next-button').addEventListener('click', nextJoke);
$('#reset-button').addEventListener('click', resetGame);
$('#sound-toggle').addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  $('#sound-toggle').setAttribute('aria-pressed', String(soundEnabled));
  $('#sound-label').textContent = soundEnabled ? 'SOUND ON' : 'SOUND OFF';
  $('#sound-icon').textContent = soundEnabled ? '♫' : '♪';
  if (soundEnabled) playTone('laugh');
});

document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.matches('button, a, input, textarea, select')) return;
  const keyActions = { '1': 'tomato', '2': 'sock', '3': 'chicken', l: 'laugh', L: 'laugh' };
  if (keyActions[event.key]) react(keyActions[event.key]);
  if (event.key.toLowerCase() === 'n' && !$('#next-button').disabled) nextJoke();
});
