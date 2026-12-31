// To build photos into the page, put image paths or data URLs here.
const PHOTOS = [1, 2, 3, 4, 5, 6].map(n => `photos/${n}.jpg`);
const $ = id => document.getElementById(id);

/* fireworks */
const c = $('fx'), x = c.getContext('2d');
let parts = [];
const size = () => { c.width = innerWidth; c.height = innerHeight; };
size(); addEventListener('resize', size);
function burst(px = Math.random() * c.width, py = 60 + Math.random() * c.height * .4) {
  const hue = Math.random() * 360;
  for (let i = 0; i < 60; i++) {
    const a = Math.PI * 2 * i / 60, s = 1 + Math.random() * 3.5;
    parts.push({x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, hue});
  }
}
(function draw() {
  x.clearRect(0, 0, c.width, c.height);
  parts = parts.filter(p => p.life > 0);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vx *= .98; p.vy = p.vy * .98 + .035; p.life -= .014;
    x.fillStyle = `hsla(${p.hue},100%,70%,${Math.max(p.life, 0)})`;
    x.beginPath(); x.arc(p.x, p.y, 2.2, 0, 7); x.fill();
  }
  requestAnimationFrame(draw);
})();
const show = n => { for (let i = 0; i < n; i++) setTimeout(burst, i * 280); };
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  show(3);
  setInterval(() => { if (!document.hidden && scrollY < innerHeight) burst(); }, 1300);
}
$('boom').onclick = () => show(10);

/* countdown */
const target = Date.parse('2027-01-01T00:00:00+08:00'); // midnight, Philippine time
let celebrated = false;
function tick() {
  let s = Math.floor((target - Date.now()) / 1000);
  if (s <= 0) {
    $('count').innerHTML = "<p class='big'>2027 is here, and I'm still yours 🥂</p>";
    if (!celebrated) { celebrated = true; show(14); }
    return;
  }
  const v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
  $('count').innerHTML = ['days', 'hours', 'mins', 'secs'].map((l, i) => `<div><b>${v[i]}</b>${l}</div>`).join('');
}
tick(); setInterval(tick, 1000);

/* photos */
// The last frame is the landscape family photo.
const FAMILY = 'photos/family.jpg';
[...PHOTOS, FAMILY].forEach((src, i) => {
  const wide = i === PHOTOS.length;
  const l = document.createElement('label');
  l.className = wide ? 'pol wide' : 'pol';
  l.innerHTML = '<div class="ph">＋📷</div><span></span><input type="file" accept="image/*">';
  l.querySelector('span').textContent = wide ? "🎆 Happy New Year 2027 from our hearts to your family 🎆" : 'You & me ♡';
  const ph = l.querySelector('.ph');
  const set = u => { ph.style.backgroundImage = `url("${u}")`; ph.textContent = ''; };
  let saved = ''; try { saved = localStorage.getItem('photo' + i) || ''; } catch (e) {}
  if (saved) set(saved);
  else { const probe = new Image(); probe.onload = () => set(src); probe.src = src; }
  l.querySelector('input').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, (wide ? 1200 : 700) / Math.max(img.width, img.height)), cv = document.createElement('canvas');
      cv.width = img.width * k; cv.height = img.height * k;
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      const u = cv.toDataURL('image/jpeg', .8);
      set(u); try { localStorage.setItem('photo' + i, u); } catch (e) {}
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(f);
  };
  $(wide ? 'family' : 'gallery').append(l);
});

/* catch hearts */
let timers = [];
$('start').onclick = () => {
  timers.forEach(clearInterval);
  const arena = $('arena'); arena.innerHTML = '';
  let score = 0, left = 25;
  const status = () => $('score').textContent = `Hearts: ${score}/15 · ${left}s`;
  status();
  const end = won => {
    timers.forEach(clearInterval); arena.innerHTML = '';
    $('score').textContent = won ? 'You caught my heart! You already had it 💘' : `${score} hearts. Try again, my love!`;
    if (won) show(6);
  };
  timers = [
    setInterval(() => {
      const h = document.createElement('button');
      h.textContent = '💗'; h.setAttribute('aria-label', 'Catch heart');
      h.style.left = Math.random() * 82 + '%'; h.style.top = '-50px';
      arena.append(h);
      const a = h.animate([{top: '-50px'}, {top: '290px'}], 2600);
      a.onfinish = () => h.remove();
      h.onpointerdown = h.onclick = () => {
        if (!h.isConnected) return;
        h.remove(); score++; status();
        if (score >= 15) end(true);
      };
    }, 600),
    setInterval(() => { left--; status(); if (left <= 0) end(false); }, 1000)
  ];
};

/* memory */
function memory() {
  const icons = ['🌹', '💍', '🍫', '🧸', '🌙', '🎆'];
  const deck = [...icons, ...icons];
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [deck[i], deck[j]] = [deck[j], deck[i]]; }
  let open = [], done = 0;
  $('memory').innerHTML = ''; $('mmsg').textContent = 'Find all 6 pairs.';
  deck.forEach(icon => {
    const b = document.createElement('button');
    b.textContent = '💌';
    b.onclick = () => {
      if (open.length === 2 || b.textContent !== '💌') return;
      b.textContent = icon; open.push(b);
      if (open.length < 2) return;
      if (open[0].textContent === open[1].textContent) {
        open = [];
        if (++done === 6) { $('mmsg').textContent = 'Perfect match, just like us 💑'; show(6); }
      } else setTimeout(() => { open.forEach(o => o.textContent = '💌'); open = []; }, 800);
    };
    $('memory').append(b);
  });
}
$('shuffle').onclick = memory; memory();

/* promises */
const promises = ["I'll make time for you, even on busy days.", "I'll listen before I answer.", "I'll remind you how beautiful you are.", "We'll go on a date you choose. 🍕", "I'll be your calm on hard days.", "I'll say sorry when I'm wrong.", "I'll cheer for every dream you have.", "One long hug, whenever you ask. 🤗"];
let n = 0;
$('pick').onclick = () => { $('promise').textContent = promises[n++ % promises.length]; };

/* reasons */
['Your smile','Your kind heart','The way you care','Your laugh','How safe you feel to me','Simply because you are you'].forEach((t, i) => {
  const b = document.createElement('button');
  b.className = 'flip'; b.textContent = `Reason ${i + 1} · tap`;
  b.onclick = () => { b.classList.toggle('on'); b.textContent = b.classList.contains('on') ? t : `Reason ${i + 1} · tap`; burst(); };
  $('reasons').append(b);
});

/* open when */
[['You miss me', "Close your eyes. I'm thinking of you too, and the distance between two hearts that choose each other is very small."],
 ["You're sad", "You don't have to be strong with me. Tell me everything. I'm on your side."],
 ["You're happy", "Tell me! Your happy moments are my favourite news."],
 ["You can't sleep", "Rest now, mahal. I hope your dreams are soft. I'll be here tomorrow."],
 ['We argue', "I'd rather understand you than win. We're a team, always."]].forEach(([k, v]) => {
  const b = document.createElement('button');
  b.textContent = k; b.onclick = () => { $('note').textContent = v; };
  $('when').append(b);
});

/* bucket list */
['Watch fireworks together','Cook a meal together 🍲','Take a silly photo booth strip','Watch a sunset by the sea 🌅','Have a movie marathon','Celebrate our next New Year side by side'].forEach((t, i) => {
  const l = document.createElement('label'), box = document.createElement('input');
  box.type = 'checkbox';
  try { box.checked = localStorage.getItem('bucket' + i) === '1'; } catch (e) {}
  box.onchange = () => { try { localStorage.setItem('bucket' + i, box.checked ? '1' : ''); } catch (e) {} if (box.checked) show(3); };
  l.append(box, t); $('bucket').append(l);
});

/* lanterns */
$('release').onclick = () => {
  const d = document.createElement('div');
  d.className = 'lantern';
  d.textContent = $('wish').value.trim() || 'Us, forever';
  d.style.left = `calc(${Math.random()} * (100% - 110px))`;
  $('sky').append(d); $('wish').value = '';
  d.animate([{bottom: '-80px', opacity: 1}, {bottom: '310px', opacity: .3}], {duration: 7000, fill: 'forwards'}).onfinish = () => d.remove();
};

/* opening screen */
document.body.classList.add('locked'); scrollTo(0, 0);
$('open').onclick = () => {
  $('gate').classList.add('gone'); document.body.classList.remove('locked');
  show(10); playing || $('music').click();
};

/* original slow love waltz: soft chords, bass and melody */
let audio, playing = null;
function tone(freq, at, length, volume, type) {
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(.001, at);
  g.gain.linearRampToValueAtTime(volume, at + .06);
  g.gain.exponentialRampToValueAtTime(.001, at + length);
  o.connect(g).connect(audio.destination); o.start(at); o.stop(at + length);
}
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
// each bar: bass, two chord notes, then three melody beats (MIDI numbers)
// original tunes. each bar: bass, two chord notes, then the melody (MIDI numbers)
const songs = [
  { name: 'Always and Forever', beat: .65, bars: [
    [48,64,67, 76,74,72], [45,60,64, 72,71,69], [41,60,65, 69,72,77], [43,59,62, 76,74,71],
    [40,59,64, 71,72,76], [45,60,64, 81,79,76], [38,60,65, 77,76,74], [43,59,65, 74,71,72]] },
  { name: "I'm Sorry, Mahal", beat: .85, bars: [
    [45,60,64, 76,72,69], [41,57,60, 72,69,65], [48,64,67, 67,72,76], [43,59,62, 74,71,67],
    [45,60,64, 69,72,76], [38,57,62, 77,74,69], [43,59,65, 71,74,79], [48,64,67, 76,74,72]] },
  { name: 'Dancing into 2027', beat: .38, bars: [
    [43,59,62, 79,83,86], [40,55,59, 88,86,83], [48,55,64, 84,83,81], [38,57,62, 81,78,74],
    [43,59,62, 79,81,83], [48,64,67, 88,84,81], [38,60,66, 86,81,78], [43,59,62, 79,83,79]] }
];
let current = 0;
function stopSong() {
  if (!playing) return;
  clearInterval(playing); playing = null; audio.close(); audio = null;
  $('music').textContent = '🎵 Play music'; $('now').textContent = 'Pick a song.';
}
function playSong(i) {
  stopSong(); current = i;
  try { audio = new AudioContext(); } catch (e) { return; }
  audio.resume();
  const { name, beat, bars } = songs[i];
  let k = 0;
  const bar = () => {
    const [bass, c1, c2, ...melody] = bars[k++ % bars.length], t = audio.currentTime + .05;
    tone(hz(bass), t, beat * 3, .09, 'sine');
    [1, 2].forEach(n => { tone(hz(c1), t + n * beat, beat * 1.2, .025, 'triangle'); tone(hz(c2), t + n * beat, beat * 1.2, .025, 'triangle'); });
    melody.forEach((m, n) => tone(hz(m), t + n * beat, beat * 1.6, .07, 'sine'));
  };
  bar(); playing = setInterval(bar, beat * 3000);
  $('music').textContent = '🔇 Stop music'; $('now').textContent = `Now playing: ${name} ♫`;
}
$('music').onclick = () => playing ? stopSong() : playSong(current);
songs.forEach((song, i) => {
  const b = document.createElement('button');
  b.textContent = '▶ ' + song.name; b.onclick = () => playSong(i);
  $('songs').append(b);
});

/* scratch card */
const sc = $('scratch'), sx = sc.getContext('2d');
sx.fillStyle = '#c9a24d'; sx.fillRect(0, 0, 320, 160);
sx.fillStyle = '#3b2600'; sx.font = 'bold 22px sans-serif'; sx.textAlign = 'center'; sx.fillText('Scratch here ✨', 160, 88);
sx.globalCompositeOperation = 'destination-out';
let rubbing = false;
const rub = e => {
  if (!rubbing) return;
  const r = sc.getBoundingClientRect();
  sx.beginPath(); sx.arc((e.clientX - r.left) * 320 / r.width, (e.clientY - r.top) * 160 / r.height, 22, 0, 7); sx.fill();
};
sc.onpointerdown = e => { rubbing = true; sc.setPointerCapture(e.pointerId); rub(e); };
sc.onpointermove = rub;
sc.onpointerup = sc.onpointercancel = () => { rubbing = false; };
$('reveal').onclick = () => { sc.hidden = true; show(4); };

/* months */
[['Jan','Start the year choosing us'],['Feb','A Valentine just for you 🌹'],['Mar','Try something new together'],['Apr','A day with no phones, just talk'],['May','A picnic date 🧺'],['Jun','Dance in the rain'],['Jul','Movie night with your favourite snacks'],['Aug','Write each other letters'],['Sep','Ber months begin: early Christmas vibes 🎄'],['Oct','Matching outfits day'],['Nov','Say thank you for each other'],['Dec','Another New Year, still us']].forEach(([m, t]) => {
  const b = document.createElement('button');
  b.className = 'flip'; b.textContent = m;
  b.onclick = () => { b.classList.toggle('on'); b.textContent = b.classList.contains('on') ? t : m; };
  $('months').append(b);
});

/* bouquet and hug */
const flowers = ['🌹','🌷','🌸','🌻','🌺','💐'];
let picked = 0, hugs = 0;
$('flower').onclick = () => {
  if (picked === 12) { $('bouquet').textContent = ''; picked = 0; }
  $('bouquet').append(flowers[picked++ % flowers.length]);
};
$('hug').onclick = () => { $('hugs').textContent = `Hugging you tight 🤗 × ${++hugs}`; burst(); };

$('love').onclick = () => { $('answer').textContent = 'Then it will be my best year. I love you, always and forever ❤'; show(12); };
