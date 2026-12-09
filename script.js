(() => {
  'use strict';

  /* ---------------- 1. SOFT BABY-PINK SPARKLES & PETALS ---------------- */
  const sparkleCanvas = document.getElementById('sparkle-canvas');
  const sCtx = sparkleCanvas.getContext('2d');
  let particles = [];

  function resizeSparkles() {
    sparkleCanvas.width = window.innerWidth;
    sparkleCanvas.height = window.innerHeight;
    const count = Math.min(55, Math.floor((window.innerWidth * window.innerHeight) / 18000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * sparkleCanvas.width,
      y: Math.random() * sparkleCanvas.height,
      r: Math.random() * 2.8 + 1.1,
      vy: Math.random() * 0.25 + 0.08,
      vx: (Math.random() - 0.5) * 0.18,
      alpha: Math.random() * 0.55 + 0.2,
      phase: Math.random() * Math.PI * 2,
      isHeart: Math.random() > 0.72,
    }));
  }

  function drawSparkles(t) {
    sCtx.clearRect(0, 0, sparkleCanvas.width, sparkleCanvas.height);
    for (const p of particles) {
      p.y -= p.vy;
      p.x += p.vx + Math.sin(t * 0.001 + p.phase) * 0.12;
      if (p.y < -12) {
        p.y = sparkleCanvas.height + 12;
        p.x = Math.random() * sparkleCanvas.width;
      }
      const pulse = 0.55 + 0.45 * Math.sin(t * 0.002 + p.phase);
      sCtx.globalAlpha = p.alpha * pulse;
      if (p.isHeart) {
        sCtx.fillStyle = '#f25c8e';
        sCtx.font = `${Math.round(p.r * 5.2)}px serif`;
        sCtx.fillText('♥', p.x, p.y);
      } else {
        sCtx.beginPath();
        sCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        sCtx.fillStyle = '#ffffff';
        sCtx.fill();
      }
    }
    sCtx.globalAlpha = 1;
    requestAnimationFrame(drawSparkles);
  }

  resizeSparkles();
  window.addEventListener('resize', resizeSparkles);
  requestAnimationFrame(drawSparkles);

  /* ---------------- 2. CONFETTI BURST ENGINE ---------------- */
  const confettiCanvas = document.getElementById('confetti-canvas');
  const cCtx = confettiCanvas.getContext('2d');
  let confetti = [];
  let confettiRunning = false;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();
  window.addEventListener('resize', resizeConfetti);

  function launchConfetti(x = window.innerWidth / 2, y = window.innerHeight * 0.45, amount = 110) {
    const palette = ['#ff6b98', '#ff9abb', '#ffffff', '#ffd1e0', '#f25c8e', '#ffe082'];
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 8.5 + 3;
      confetti.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        w: Math.random() * 8 + 4,
        h: Math.random() * 5 + 3,
        color: palette[Math.floor(Math.random() * palette.length)],
        rot: Math.random() * 360,
        vr: (Math.random() - 0.5) * 10,
        life: 1,
        decay: Math.random() * 0.009 + 0.006,
      });
    }
    if (!confettiRunning) {
      confettiRunning = true;
      requestAnimationFrame(stepConfetti);
    }
  }

  function stepConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confetti = confetti.filter((p) => p.life > 0);
    for (const p of confetti) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.19;
      p.vx *= 0.99;
      p.rot += p.vr;
      p.life -= p.decay;

      cCtx.save();
      cCtx.globalAlpha = Math.max(0, p.life);
      cCtx.translate(p.x, p.y);
      cCtx.rotate((p.rot * Math.PI) / 180);
      cCtx.fillStyle = p.color;
      cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cCtx.restore();
    }
    if (confetti.length > 0) {
      requestAnimationFrame(stepConfetti);
    } else {
      confettiRunning = false;
      cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* ---------------- 3. STAGE NAVIGATION (ZERO SCROLL) ---------------- */
  const stages = Array.from(document.querySelectorAll('.stage'));
  const stepPills = Array.from(document.querySelectorAll('.step-pill'));
  let activeStage = 0;

  function goToStage(num) {
    activeStage = num;
    stages.forEach((s) => {
      s.classList.toggle('is-active', Number(s.dataset.stage) === num);
    });
    stepPills.forEach((pill) => {
      pill.classList.toggle('is-active', Number(pill.dataset.go) === num);
    });
  }

  document.querySelectorAll('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      goToStage(Number(btn.dataset.go));
    });
  });

  document.getElementById('start-journey-btn').addEventListener('click', () => {
    launchConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 95);
    goToStage(1);
  });

  /* ---------------- 4. STAGE 1: CAKE & CANDLES ---------------- */
  const cakeBox = document.getElementById('cake-box');
  const blowBtn = document.getElementById('blow-btn');
  const toPhotosBtn = document.getElementById('to-photos-btn');
  const cakeWishMsg = document.getElementById('cake-wish-msg');
  const cakeHint = document.getElementById('cake-hint');
  let candlesBlown = false;

  blowBtn.addEventListener('click', () => {
    if (!candlesBlown) {
      candlesBlown = true;
      cakeBox.classList.add('is-blown');
      cakeWishMsg.classList.remove('hidden');
      toPhotosBtn.classList.remove('hidden');
      blowBtn.querySelector('span').textContent = 'Relight Candles 🕯️';
      cakeHint.textContent = 'Wish locked in for 10 December ✨';
      const rect = cakeBox.getBoundingClientRect();
      launchConfetti(rect.left + rect.width / 2, rect.top + 20, 140);
    } else {
      candlesBlown = false;
      cakeBox.classList.remove('is-blown');
      cakeWishMsg.classList.add('hidden');
      blowBtn.querySelector('span').textContent = 'Blow Out Candles ✨';
      cakeHint.textContent = 'Close your eyes, make a birthday wish, and blow out the candles.';
    }
  });

  toPhotosBtn.addEventListener('click', () => goToStage(2));

  /* ---------------- 5. STAGE 2: IMAGES STORY DECK ---------------- */
  const photos = [
    { src: 'assets/photos/photo-1.jpg', caption: 'Riding into every adventure with you' },
    { src: 'assets/photos/photo-2.jpg', caption: 'My warmest place, even in the mountains' },
    { src: 'assets/photos/photo-3.jpg', caption: 'Just being goofy together is my favorite thing' },
    { src: 'assets/photos/photo-4.jpg', caption: 'Looking at you like you\'re my whole world' },
    { src: 'assets/photos/photo-5.jpg', caption: 'Traditions, blessings & your hands making a heart' },
    { src: 'assets/photos/photo-6.jpg', caption: 'Night drives & endless main-character energy' },
    { src: 'assets/photos/photo-7.jpg', caption: 'Always looking up to you — literally & always' },
    { src: 'assets/photos/photo-8.jpg', caption: 'Your protective arm around me = home' },
    { src: 'assets/photos/photo-9.jpg', caption: 'Under a sky full of stars, you\'re still my favorite view ♥' },
  ];

  const deckImg = document.getElementById('deck-img');
  const deckCaption = document.getElementById('deck-caption');
  const photoCounter = document.getElementById('photo-counter');
  const polaroidFrame = document.getElementById('polaroid-frame');
  const photoDotsWrap = document.getElementById('photo-dots');
  let photoIdx = 0;

  const photoDots = photos.map((_, i) => {
    const d = document.createElement('span');
    d.className = `dot-ind${i === 0 ? ' is-active' : ''}`;
    photoDotsWrap.appendChild(d);
    return d;
  });

  function renderPhoto(idx) {
    photoIdx = (idx + photos.length) % photos.length;
    polaroidFrame.classList.add('is-swapping');
    setTimeout(() => {
      const item = photos[photoIdx];
      deckImg.src = item.src;
      deckImg.alt = item.caption;
      deckCaption.textContent = item.caption;
      photoCounter.textContent = `${photoIdx + 1} / ${photos.length}`;
      photoDots.forEach((d, i) => d.classList.toggle('is-active', i === photoIdx));
      polaroidFrame.classList.remove('is-swapping');
    }, 170);
  }

  // Init first photo caption
  deckCaption.textContent = photos[0].caption;

  document.getElementById('photo-prev').addEventListener('click', () => renderPhoto(photoIdx - 1));
  document.getElementById('photo-next').addEventListener('click', () => renderPhoto(photoIdx + 1));

  // Touch swipe on photo deck
  const photoDeck = document.getElementById('photo-deck');
  let pTouchX = 0;
  photoDeck.addEventListener('touchstart', (e) => {
    pTouchX = e.changedTouches[0].screenX;
  }, { passive: true });
  photoDeck.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - pTouchX;
    if (Math.abs(diff) > 38) {
      renderPhoto(diff > 0 ? photoIdx - 1 : photoIdx + 1);
    }
  }, { passive: true });

  /* ---------------- 6. STAGE 3: VOICE NOTE PLAYER ---------------- */
  const audio = document.getElementById('birthday-audio');
  const voiceBox = document.getElementById('voice-box');
  const playBtn = document.getElementById('play-btn');
  const iconPlay = playBtn.querySelector('.icon-play');
  const iconPause = playBtn.querySelector('.icon-pause');
  const audioSeek = document.getElementById('audio-seek');
  const seekFill = document.getElementById('seek-fill');
  const currentTimeEl = document.getElementById('current-time');
  const totalTimeEl = document.getElementById('total-time');
  const waveformBarsWrap = document.getElementById('waveform-bars');
  const topAudioPill = document.getElementById('top-audio-pill');
  const topAudioLabel = document.getElementById('top-audio-label');

  const BAR_COUNT = 34;
  const barHeights = Array.from({ length: BAR_COUNT }, (_, i) => {
    const w = Math.sin(i * 0.48) * 0.35 + Math.cos(i * 0.92) * 0.25 + 0.55;
    return Math.max(24, Math.min(92, Math.round(w * 82)));
  });

  waveformBarsWrap.innerHTML = '';
  const waveBars = barHeights.map((h) => {
    const b = document.createElement('span');
    b.className = 'wave-bar';
    b.style.height = `${h}%`;
    waveformBarsWrap.appendChild(b);
    return b;
  });

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function setPlayUI(playing) {
    voiceBox.classList.toggle('is-playing', playing);
    iconPlay.classList.toggle('hidden', playing);
    iconPause.classList.toggle('hidden', !playing);
    topAudioLabel.textContent = playing ? 'Pause' : 'Play';
  }

  function toggleAudio() {
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }

  playBtn.addEventListener('click', toggleAudio);
  topAudioPill.addEventListener('click', toggleAudio);

  waveformBarsWrap.addEventListener('click', (e) => {
    const rect = waveformBarsWrap.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 97;
    audio.currentTime = ratio * dur;
    if (audio.paused) audio.play().catch(() => {});
  });

  let eqFrame = null;
  function stepEqualizer(now) {
    if (audio.paused) {
      waveBars.forEach((b) => { b.style.transform = 'scaleY(1)'; });
      eqFrame = null;
      return;
    }
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 97;
    const activeIdx = Math.floor((audio.currentTime / dur) * waveBars.length);
    waveBars.forEach((b, idx) => {
      if (idx <= activeIdx + 2 && idx >= activeIdx - 3) {
        const bounce = 1 + 0.28 * Math.abs(Math.sin(now * 0.008 + idx * 0.7));
        b.style.transform = `scaleY(${bounce.toFixed(2)})`;
      } else {
        b.style.transform = 'scaleY(1)';
      }
    });
    eqFrame = requestAnimationFrame(stepEqualizer);
  }

  audio.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(audio.duration)) totalTimeEl.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('play', () => {
    setPlayUI(true);
    topAudioPill.classList.remove('hidden');
    if (!eqFrame) eqFrame = requestAnimationFrame(stepEqualizer);
  });

  audio.addEventListener('pause', () => setPlayUI(false));

  audio.addEventListener('ended', () => {
    setPlayUI(false);
    audioSeek.value = 0;
    seekFill.style.width = '0%';
    waveBars.forEach((b) => {
      b.classList.remove('is-played');
      b.style.transform = 'scaleY(1)';
    });
  });

  audio.addEventListener('timeupdate', () => {
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 97;
    const pct = (audio.currentTime / dur) * 100;
    audioSeek.value = pct;
    seekFill.style.width = `${pct}%`;
    currentTimeEl.textContent = formatTime(audio.currentTime);
    totalTimeEl.textContent = formatTime(dur);

    const activeIdx = Math.floor((pct / 100) * waveBars.length);
    waveBars.forEach((b, idx) => b.classList.toggle('is-played', idx <= activeIdx));
  });

  audioSeek.addEventListener('input', () => {
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 97;
    const pct = Number(audioSeek.value);
    audio.currentTime = (pct / 100) * dur;
    seekFill.style.width = `${pct}%`;
  });

  // Highlights Modal
  const highlightsModal = document.getElementById('highlights-modal');
  document.getElementById('open-highlights-btn').addEventListener('click', () => {
    highlightsModal.classList.remove('hidden');
  });
  document.getElementById('close-highlights-btn').addEventListener('click', () => {
    highlightsModal.classList.add('hidden');
  });
  highlightsModal.addEventListener('click', (e) => {
    if (e.target === highlightsModal) highlightsModal.classList.add('hidden');
  });

  /* ---------------- 7. STAGE 4: TEXT CARDS STACK ---------------- */
  const textCards = [
    {
      emoji: '✨',
      label: 'Reason #1',
      body: 'I love you simply because you\'re you, and I wouldn\'t want you to be anyone else.',
      sign: 'Always my favorite ♥',
    },
    {
      emoji: '♥️',
      label: 'Reason #2',
      body: 'I love your protective side, and I love how deeply you care ♥️',
      sign: 'My safest place 🫂',
    },
    {
      emoji: '🎙️',
      label: 'Reason #3',
      body: 'I love how effortlessly even your voice can make my entire day.',
      sign: 'Every single time ♥',
    },
    {
      emoji: '🫂',
      label: 'Reason #4',
      body: 'I love you for all the things you areeeeee 🫂♥️',
      sign: 'Everything you are ♥',
    },
    {
      emoji: '🌸',
      label: 'My Wish For Your Year',
      body: 'I hope this year brings you millions of reasons to smile — and one of them will always be me. May everything you\'ve been working on work out beautifully.',
      sign: 'Rooting for you always ✨',
    },
    {
      emoji: '🎀',
      label: '10 December · Happy Birthday',
      body: 'Happy Birthday, Mangalam! Sending you a million hugs, kisses, aur bahut bahut bahut saara pyaar.',
      sign: 'Forever Yours ♥🫂',
    },
  ];

  const cardPanel = document.getElementById('love-card-panel');
  const cardEmoji = document.getElementById('card-emoji');
  const cardLabel = document.getElementById('card-label');
  const cardBody = document.getElementById('card-body');
  const cardSign = document.getElementById('card-sign');
  const textCounter = document.getElementById('text-counter');
  const textDotsWrap = document.getElementById('text-dots');
  let cardIdx = 0;

  const textDots = textCards.map((_, i) => {
    const d = document.createElement('span');
    d.className = `dot-ind${i === 0 ? ' is-active' : ''}`;
    textDotsWrap.appendChild(d);
    return d;
  });

  function renderTextCard(idx) {
    cardIdx = (idx + textCards.length) % textCards.length;
    cardPanel.classList.add('is-flipping');
    setTimeout(() => {
      const c = textCards[cardIdx];
      cardEmoji.textContent = c.emoji;
      cardLabel.textContent = c.label;
      cardBody.textContent = c.body;
      cardSign.textContent = c.sign;
      textCounter.textContent = `${cardIdx + 1} / ${textCards.length}`;
      textDots.forEach((d, i) => d.classList.toggle('is-active', i === cardIdx));
      cardPanel.classList.remove('is-flipping');
      if (cardIdx === textCards.length - 1) {
        launchConfetti(window.innerWidth / 2, window.innerHeight * 0.4, 70);
      }
    }, 180);
  }

  // Initialize first text card
  cardEmoji.textContent = textCards[0].emoji;
  cardLabel.textContent = textCards[0].label;
  cardBody.textContent = textCards[0].body;
  cardSign.textContent = textCards[0].sign;

  document.getElementById('card-prev').addEventListener('click', () => renderTextCard(cardIdx - 1));
  document.getElementById('card-next').addEventListener('click', () => renderTextCard(cardIdx + 1));

  // Swipe support on text card stack
  const textDeck = document.getElementById('text-deck');
  let tTouchX = 0;
  textDeck.addEventListener('touchstart', (e) => {
    tTouchX = e.changedTouches[0].screenX;
  }, { passive: true });
  textDeck.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - tTouchX;
    if (Math.abs(diff) > 38) {
      renderTextCard(diff > 0 ? cardIdx - 1 : cardIdx + 1);
    }
  }, { passive: true });

  // Celebrate again button
  document.getElementById('celebrate-again-btn').addEventListener('click', () => {
    launchConfetti(window.innerWidth * 0.35, window.innerHeight * 0.45, 75);
    launchConfetti(window.innerWidth * 0.65, window.innerHeight * 0.45, 75);
  });

  // Keyboard arrows for active deck
  document.addEventListener('keydown', (e) => {
    if (activeStage === 2) {
      if (e.key === 'ArrowLeft') renderPhoto(photoIdx - 1);
      if (e.key === 'ArrowRight') renderPhoto(photoIdx + 1);
    } else if (activeStage === 4) {
      if (e.key === 'ArrowLeft') renderTextCard(cardIdx - 1);
      if (e.key === 'ArrowRight') renderTextCard(cardIdx + 1);
    }
  });
})();
