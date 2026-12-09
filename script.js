(() => {
  'use strict';

  /* ---------------- 1. STARFIELD BACKGROUND ---------------- */
  const starCanvas = document.getElementById('starfield');
  const starCtx = starCanvas.getContext('2d');
  let stars = [];

  function resizeStarfield() {
    starCanvas.width = window.innerWidth;
    starCanvas.height = window.innerHeight;
    const count = Math.min(110, Math.floor((window.innerWidth * window.innerHeight) / 14000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * starCanvas.width,
      y: Math.random() * starCanvas.height,
      r: Math.random() * 1.45 + 0.35,
      alpha: Math.random() * 0.65 + 0.15,
      speed: Math.random() * 0.015 + 0.004,
      phase: Math.random() * Math.PI * 2,
      tint: Math.random() > 0.72 ? '232, 153, 141' : '243, 213, 181',
    }));
  }

  function animateStars(time) {
    starCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);
    for (const s of stars) {
      const twinkle = 0.45 + 0.55 * Math.sin(time * 0.0012 * (s.speed * 100) + s.phase);
      starCtx.beginPath();
      starCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      starCtx.fillStyle = `rgba(${s.tint}, ${(s.alpha * twinkle).toFixed(3)})`;
      starCtx.fill();
    }
    requestAnimationFrame(animateStars);
  }

  resizeStarfield();
  window.addEventListener('resize', resizeStarfield);
  requestAnimationFrame(animateStars);

  /* ---------------- 2. CONFETTI BURST ENGINE ---------------- */
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');
  let confettiPieces = [];
  let confettiRunning = false;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();
  window.addEventListener('resize', resizeConfetti);

  function launchConfetti(originX = window.innerWidth / 2, originY = window.innerHeight * 0.45, amount = 110) {
    const palette = ['#f3d5b5', '#e8998d', '#ffbd59', '#fff4ea', '#e2556b'];
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = Math.random() * 9 + 3;
      confettiPieces.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 4,
        w: Math.random() * 8 + 4,
        h: Math.random() * 5 + 3,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * 360,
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
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces = confettiPieces.filter((p) => p.life > 0);
    for (const p of confettiPieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.19;
      p.vx *= 0.99;
      p.rotation += p.vr;
      p.life -= p.decay;

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, p.life);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate((p.rotation * Math.PI) / 180);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      confettiCtx.restore();
    }

    if (confettiPieces.length > 0) {
      requestAnimationFrame(stepConfetti);
    } else {
      confettiRunning = false;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* ---------------- 3. OPENING ENVELOPE CURTAIN ---------------- */
  const introOverlay = document.getElementById('intro-overlay');
  const openGiftBtn = document.getElementById('open-gift-btn');

  openGiftBtn.addEventListener('click', () => {
    introOverlay.classList.add('is-opened');
    launchConfetti(window.innerWidth / 2, window.innerHeight * 0.48, 120);
    setTimeout(() => {
      introOverlay.setAttribute('aria-hidden', 'true');
    }, 850);
  });

  /* ---------------- 4. SCROLL REVEAL ---------------- */
  const revealItems = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  revealItems.forEach((el) => observer.observe(el));

  /* ---------------- 5. VOICE NOTE PLAYER ---------------- */
  const audio = document.getElementById('birthday-audio');
  const playerCard = document.querySelector('.voice-player-card');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const iconPlay = playPauseBtn.querySelector('.icon-play');
  const iconPause = playPauseBtn.querySelector('.icon-pause');
  const audioSeek = document.getElementById('audio-seek');
  const currentTimeEl = document.getElementById('current-time');
  const totalTimeEl = document.getElementById('total-time');
  const waveformBarsWrap = document.getElementById('waveform-bars');
  const heroPlayCta = document.getElementById('hero-play-cta');

  // Mini player elements
  const miniPlayer = document.getElementById('mini-player');
  const miniPlayBtn = document.getElementById('mini-play-btn');
  const miniIconPlay = miniPlayBtn.querySelector('.mini-icon-play');
  const miniIconPause = miniPlayBtn.querySelector('.mini-icon-pause');
  const miniTime = document.getElementById('mini-time');

  // Generate decorative waveform bars
  const BAR_COUNT = 44;
  const barHeights = Array.from({ length: BAR_COUNT }, (_, i) => {
    const wave = Math.sin(i * 0.45) * 0.35 + Math.cos(i * 0.9) * 0.25 + 0.55;
    return Math.max(20, Math.min(96, Math.round(wave * 85)));
  });

  waveformBarsWrap.innerHTML = '';
  const waveBars = barHeights.map((h) => {
    const bar = document.createElement('span');
    bar.className = 'wave-bar';
    bar.style.height = `${h}%`;
    waveformBarsWrap.appendChild(bar);
    return bar;
  });

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function updatePlayIcons(isPlaying) {
    playerCard.classList.toggle('is-playing', isPlaying);
    iconPlay.classList.toggle('hidden', isPlaying);
    iconPause.classList.toggle('hidden', !isPlaying);
    miniIconPlay.classList.toggle('hidden', isPlaying);
    miniIconPause.classList.toggle('hidden', !isPlaying);
    playPauseBtn.setAttribute('aria-label', isPlaying ? 'Pause voice note' : 'Play voice note');
  }

  function toggleAudio() {
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }

  playPauseBtn.addEventListener('click', toggleAudio);
  miniPlayBtn.addEventListener('click', toggleAudio);

  heroPlayCta.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('voice-note').scrollIntoView({ behavior: 'smooth' });
    if (audio.paused) {
      audio.play().catch(() => {});
    }
  });

  audio.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(audio.duration)) {
      totalTimeEl.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener('play', () => {
    updatePlayIcons(true);
    miniPlayer.classList.remove('hidden');
  });

  audio.addEventListener('pause', () => {
    updatePlayIcons(false);
  });

  audio.addEventListener('ended', () => {
    updatePlayIcons(false);
    audioSeek.value = 0;
    waveBars.forEach((b) => b.classList.remove('is-played', 'is-active'));
  });

  audio.addEventListener('timeupdate', () => {
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 97;
    const progress = (audio.currentTime / duration) * 100;
    audioSeek.value = progress;

    const currentStr = formatTime(audio.currentTime);
    const totalStr = formatTime(duration);
    currentTimeEl.textContent = currentStr;
    totalTimeEl.textContent = totalStr;
    miniTime.textContent = `${currentStr} / ${totalStr}`;

    const activeIndex = Math.floor((progress / 100) * waveBars.length);
    waveBars.forEach((bar, idx) => {
      bar.classList.toggle('is-played', idx <= activeIndex);
      bar.classList.toggle('is-active', idx === activeIndex);
    });
  });

  audioSeek.addEventListener('input', () => {
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 97;
    audio.currentTime = (Number(audioSeek.value) / 100) * duration;
  });

  // Expandable voice note highlights
  const toggleHighlightsBtn = document.getElementById('toggle-highlights-btn');
  const voiceHighlights = document.getElementById('voice-highlights');

  toggleHighlightsBtn.addEventListener('click', () => {
    const isExpanded = toggleHighlightsBtn.getAttribute('aria-expanded') === 'true';
    toggleHighlightsBtn.setAttribute('aria-expanded', String(!isExpanded));
    voiceHighlights.classList.toggle('hidden', isExpanded);
  });

  /* ---------------- 6. LOVE NOTES JAR ---------------- */
  const loveNotes = [
    '"You are the best thing that has ever happened to me."',
    '"I hope this year brings you millions of reasons to smile — and one of them should be me."',
    '"I love your protective side, and I love how deeply you care ♥️"',
    '"I love how effortlessly even your voice can make my day."',
    '"Wishing every single thing you have been working on works out beautifully for you."',
    '"Sending you a million hugs, kisses, aur bahut bahut bahut saara pyaar 🫂♥️"',
    '"I love you simply because you\'re you, and I wouldn\'t want you to be anyone else."',
  ];

  const loveNoteDisplay = document.getElementById('love-note-display');
  const nextNoteBtn = document.getElementById('next-note-btn');
  let noteIndex = 0;

  nextNoteBtn.addEventListener('click', () => {
    noteIndex = (noteIndex + 1) % loveNotes.length;
    loveNoteDisplay.style.opacity = '0';
    setTimeout(() => {
      loveNoteDisplay.textContent = loveNotes[noteIndex];
      loveNoteDisplay.style.opacity = '1';
    }, 180);
  });

  /* ---------------- 7. PHOTO LIGHTBOX ---------------- */
  const photoCards = Array.from(document.querySelectorAll('.photo-card'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  let currentPhotoIndex = 0;

  const galleryItems = photoCards.map((card) => ({
    src: card.querySelector('img').getAttribute('src'),
    alt: card.querySelector('img').getAttribute('alt'),
    caption: card.querySelector('.photo-caption').textContent.trim(),
  }));

  function showLightbox(index) {
    currentPhotoIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentPhotoIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCaption.textContent = item.caption;
    lightboxCounter.textContent = `${currentPhotoIndex + 1} / ${galleryItems.length}`;
    lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.add('hidden');
    document.body.style.overflow = '';
  }

  photoCards.forEach((card, idx) => {
    card.addEventListener('click', () => showLightbox(idx));
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => showLightbox(currentPhotoIndex - 1));
  lightboxNext.addEventListener('click', () => showLightbox(currentPhotoIndex + 1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showLightbox(currentPhotoIndex - 1);
    if (e.key === 'ArrowRight') showLightbox(currentPhotoIndex + 1);
  });

  // Mobile swipe support inside lightbox
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 45) {
      showLightbox(diff > 0 ? currentPhotoIndex - 1 : currentPhotoIndex + 1);
    }
  }, { passive: true });

  /* ---------------- 8. BLOW OUT CANDLES INTERACTION ---------------- */
  const cakeIllustration = document.getElementById('cake-illustration');
  const blowCandlesBtn = document.getElementById('blow-candles-btn');
  const wishRevealed = document.getElementById('wish-revealed');
  let candlesBlown = false;

  blowCandlesBtn.addEventListener('click', () => {
    if (!candlesBlown) {
      candlesBlown = true;
      cakeIllustration.classList.add('is-blown');
      wishRevealed.classList.remove('hidden');
      blowCandlesBtn.querySelector('span').textContent = 'Relight Candles 🕯️';
      const rect = cakeIllustration.getBoundingClientRect();
      launchConfetti(rect.left + rect.width / 2, rect.top + 20, 140);
    } else {
      candlesBlown = false;
      cakeIllustration.classList.remove('is-blown');
      wishRevealed.classList.add('hidden');
      blowCandlesBtn.querySelector('span').textContent = 'Make a Wish & Blow Candles ✨';
    }
  });
})();
