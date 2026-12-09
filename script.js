(() => {
  'use strict';

  /* ---------------- 1. STARFIELD & SPARKLES BACKGROUND ---------------- */
  const starCanvas = document.getElementById('starfield');
  const starCtx = starCanvas.getContext('2d');
  let stars = [];

  function resizeStarfield() {
    starCanvas.width = window.innerWidth;
    starCanvas.height = window.innerHeight;
    const count = Math.min(120, Math.floor((window.innerWidth * window.innerHeight) / 13000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * starCanvas.width,
      y: Math.random() * starCanvas.height,
      r: Math.random() * 1.6 + 0.35,
      alpha: Math.random() * 0.7 + 0.2,
      speed: Math.random() * 0.015 + 0.005,
      phase: Math.random() * Math.PI * 2,
      driftY: Math.random() * 0.14 + 0.03,
      tint: Math.random() > 0.65 ? '255, 107, 152' : Math.random() > 0.4 ? '255, 158, 125' : '255, 227, 194',
    }));
  }

  function animateStars(time) {
    starCtx.clearRect(0, 0, starCanvas.width, starCanvas.height);
    for (const s of stars) {
      s.y -= s.driftY;
      if (s.y < -4) {
        s.y = starCanvas.height + 4;
        s.x = Math.random() * starCanvas.width;
      }
      const twinkle = 0.4 + 0.6 * Math.sin(time * 0.0014 * (s.speed * 100) + s.phase);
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

  function launchConfetti(originX = window.innerWidth / 2, originY = window.innerHeight * 0.45, amount = 115) {
    const palette = ['#ffe3c2', '#ff6b98', '#ff9e7d', '#ffcc4d', '#fff4ea', '#e83e74'];
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = Math.random() * 9.5 + 3.2;
      confettiPieces.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 4.5,
        w: Math.random() * 8 + 4,
        h: Math.random() * 5 + 3,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 11,
        life: 1,
        decay: Math.random() * 0.0085 + 0.0055,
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

  /* ---------------- 3. FLOATING HEART BURST ON INTERACTION ---------------- */
  function spawnFloatingHearts(x, y, count = 4) {
    const glyphs = ['♥', '♥️', '✨', '🫂'];
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'floating-heart';
      el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      el.style.left = `${x + (Math.random() - 0.5) * 44}px`;
      el.style.top = `${y + (Math.random() - 0.5) * 20}px`;
      el.style.animationDelay = `${i * 0.06}s`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1250);
    }
  }

  /* ---------------- 4. OPENING ENVELOPE CURTAIN ---------------- */
  const introOverlay = document.getElementById('intro-overlay');
  const openGiftBtn = document.getElementById('open-gift-btn');

  openGiftBtn.addEventListener('click', () => {
    introOverlay.classList.add('is-opened');
    launchConfetti(window.innerWidth * 0.35, window.innerHeight * 0.45, 70);
    launchConfetti(window.innerWidth * 0.65, window.innerHeight * 0.45, 70);
    setTimeout(() => {
      introOverlay.setAttribute('aria-hidden', 'true');
    }, 850);
  });

  /* ---------------- 5. SCROLL REVEAL ---------------- */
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
    { threshold: 0.12 }
  );
  revealItems.forEach((el) => observer.observe(el));

  /* ---------------- 6. VOICE NOTE PLAYER + LIVE WAVEFORM ---------------- */
  const audio = document.getElementById('birthday-audio');
  const playerCard = document.querySelector('.voice-player-card');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const iconPlay = playPauseBtn.querySelector('.icon-play');
  const iconPause = playPauseBtn.querySelector('.icon-pause');
  const audioSeek = document.getElementById('audio-seek');
  const seekFill = document.getElementById('seek-fill');
  const currentTimeEl = document.getElementById('current-time');
  const totalTimeEl = document.getElementById('total-time');
  const waveformBarsWrap = document.getElementById('waveform-bars');
  const heroPlayCta = document.getElementById('hero-play-cta');

  const miniPlayer = document.getElementById('mini-player');
  const miniPlayBtn = document.getElementById('mini-play-btn');
  const miniIconPlay = miniPlayBtn.querySelector('.mini-icon-play');
  const miniIconPause = miniPlayBtn.querySelector('.mini-icon-pause');
  const miniTime = document.getElementById('mini-time');

  const BAR_COUNT = window.innerWidth < 480 ? 32 : 44;
  const baseHeights = Array.from({ length: BAR_COUNT }, (_, i) => {
    const wave = Math.sin(i * 0.48) * 0.35 + Math.cos(i * 0.92) * 0.25 + 0.55;
    return Math.max(22, Math.min(92, Math.round(wave * 82)));
  });

  waveformBarsWrap.innerHTML = '';
  const waveBars = baseHeights.map((h) => {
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

  // Tap directly on waveform bars to seek
  waveformBarsWrap.addEventListener('click', (e) => {
    const rect = waveformBarsWrap.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 97;
    audio.currentTime = ratio * duration;
    if (audio.paused) {
      audio.play().catch(() => {});
    }
  });

  let eqFrame = null;
  function animateEqualizer(now) {
    if (audio.paused) {
      waveBars.forEach((b) => {
        b.style.transform = 'scaleY(1)';
      });
      eqFrame = null;
      return;
    }
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 97;
    const activeIndex = Math.floor((audio.currentTime / duration) * waveBars.length);

    waveBars.forEach((bar, idx) => {
      if (idx <= activeIndex + 2 && idx >= activeIndex - 4) {
        const bounce = 1 + 0.28 * Math.abs(Math.sin(now * 0.008 + idx * 0.7));
        bar.style.transform = `scaleY(${bounce.toFixed(2)})`;
      } else {
        bar.style.transform = 'scaleY(1)';
      }
    });
    eqFrame = requestAnimationFrame(animateEqualizer);
  }

  audio.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(audio.duration)) {
      totalTimeEl.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener('play', () => {
    updatePlayIcons(true);
    miniPlayer.classList.remove('hidden');
    if (!eqFrame) eqFrame = requestAnimationFrame(animateEqualizer);
  });

  audio.addEventListener('pause', () => {
    updatePlayIcons(false);
  });

  audio.addEventListener('ended', () => {
    updatePlayIcons(false);
    audioSeek.value = 0;
    seekFill.style.width = '0%';
    waveBars.forEach((b) => {
      b.classList.remove('is-played');
      b.style.transform = 'scaleY(1)';
    });
  });

  audio.addEventListener('timeupdate', () => {
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 97;
    const progress = (audio.currentTime / duration) * 100;
    audioSeek.value = progress;
    seekFill.style.width = `${progress}%`;

    const currentStr = formatTime(audio.currentTime);
    const totalStr = formatTime(duration);
    currentTimeEl.textContent = currentStr;
    totalTimeEl.textContent = totalStr;
    miniTime.textContent = `${currentStr} / ${totalStr}`;

    const activeIndex = Math.floor((progress / 100) * waveBars.length);
    waveBars.forEach((bar, idx) => {
      bar.classList.toggle('is-played', idx <= activeIndex);
    });
  });

  audioSeek.addEventListener('input', () => {
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 97;
    const pct = Number(audioSeek.value);
    audio.currentTime = (pct / 100) * duration;
    seekFill.style.width = `${pct}%`;
  });

  // Expandable voice note highlights
  const toggleHighlightsBtn = document.getElementById('toggle-highlights-btn');
  const voiceHighlights = document.getElementById('voice-highlights');

  toggleHighlightsBtn.addEventListener('click', () => {
    const isExpanded = toggleHighlightsBtn.getAttribute('aria-expanded') === 'true';
    toggleHighlightsBtn.setAttribute('aria-expanded', String(!isExpanded));
    voiceHighlights.classList.toggle('hidden', isExpanded);
  });

  /* ---------------- 7. INTERACTIVE HEART TAPS & LOVE NOTES JAR ---------------- */
  document.querySelectorAll('.reason-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      const x = e.clientX || card.getBoundingClientRect().left + card.offsetWidth / 2;
      const y = e.clientY || card.getBoundingClientRect().top + card.offsetHeight / 2;
      spawnFloatingHearts(x, y, 5);
    });
  });

  const heroFrame = document.getElementById('hero-frame');
  if (heroFrame) {
    heroFrame.addEventListener('click', (e) => {
      const x = e.clientX || heroFrame.getBoundingClientRect().left + heroFrame.offsetWidth / 2;
      const y = e.clientY || heroFrame.getBoundingClientRect().top + heroFrame.offsetHeight / 2;
      spawnFloatingHearts(x, y, 6);
    });
  }

  const loveNotes = [
    '"Mangalam, you are the best thing that has ever happened to me."',
    '"I hope this year brings you millions of reasons to smile — and one of them should be me."',
    '"I love your protective side, and I love how deeply you care ♥️"',
    '"I love how effortlessly even your voice can make my day."',
    '"Wishing every single thing you have been working on works out beautifully for you."',
    '"Sending you a million hugs, kisses, aur bahut bahut bahut saara pyaar 🫂♥️"',
    '"I love you simply because you\'re you, Mangalam, and I wouldn\'t want you to be anyone else."',
  ];

  const loveNoteDisplay = document.getElementById('love-note-display');
  const nextNoteBtn = document.getElementById('next-note-btn');
  let noteIndex = 0;

  nextNoteBtn.addEventListener('click', (e) => {
    noteIndex = (noteIndex + 1) % loveNotes.length;
    const rect = nextNoteBtn.getBoundingClientRect();
    spawnFloatingHearts(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top, 4);
    loveNoteDisplay.style.opacity = '0';
    loveNoteDisplay.style.transform = 'translateY(4px)';
    setTimeout(() => {
      loveNoteDisplay.textContent = loveNotes[noteIndex];
      loveNoteDisplay.style.opacity = '1';
      loveNoteDisplay.style.transform = 'translateY(0)';
    }, 190);
  });

  /* ---------------- 8. PHOTO LIGHTBOX ---------------- */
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

  // Mobile swipe left/right/down inside lightbox
  let touchStartX = 0;
  let touchStartY = 0;
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    const diffX = e.changedTouches[0].screenX - touchStartX;
    const diffY = e.changedTouches[0].screenY - touchStartY;
    if (Math.abs(diffY) > 75 && Math.abs(diffY) > Math.abs(diffX)) {
      closeLightbox();
    } else if (Math.abs(diffX) > 42) {
      showLightbox(diffX > 0 ? currentPhotoIndex - 1 : currentPhotoIndex + 1);
    }
  }, { passive: true });

  /* ---------------- 9. BLOW OUT CANDLES INTERACTION ---------------- */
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
      launchConfetti(rect.left + rect.width / 2, rect.top + 20, 150);
    } else {
      candlesBlown = false;
      cakeIllustration.classList.remove('is-blown');
      wishRevealed.classList.add('hidden');
      blowCandlesBtn.querySelector('span').textContent = 'Make a Wish & Blow Candles ✨';
    }
  });
})();
