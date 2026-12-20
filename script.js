/* ==========================================================================
   Interactive Digital Love Letter for Kashish
   Pure Vanilla JavaScript (HTML5 Canvas, IntersectionObserver, Web Audio API)
   ========================================================================== */

(() => {
  // DOM Elements
  const openingScreen = document.getElementById("opening");
  const openHeartBtn = document.getElementById("openHeartBtn");
  const mainLetter = document.getElementById("mainLetter");
  const sideNav = document.getElementById("sideNav");
  const navDots = Array.from(document.querySelectorAll(".nav-dot"));

  const loveMeaningBtn = document.getElementById("loveMeaningBtn");
  const loveRevealBox = document.getElementById("loveRevealBox");

  const surpriseBtn = document.getElementById("surpriseBtn");
  const surpriseBox = document.getElementById("surpriseBox");

  const sendLoveBackBtn = document.getElementById("sendLoveBackBtn");
  const backToTopBtn = document.getElementById("backToTopBtn");
  const hugThanksMsg = document.getElementById("hugThanksMsg");

  const musicToggle = document.getElementById("musicToggle");
  const musicLabel = document.getElementById("musicLabel");
  const cursorGlow = document.getElementById("cursorGlow");

  /* ------------------------------------------------------------------------
     1. Opening Screen -> Smooth Transition into Main Love Letter
     ------------------------------------------------------------------------ */
  openHeartBtn.addEventListener("click", () => {
    const rect = openHeartBtn.getBoundingClientRect();
    triggerHeartExplosion(rect.left + rect.width / 2, rect.top + rect.height / 2, 36);

    mainLetter.classList.remove("is-locked");
    openingScreen.classList.add("opened");
    sideNav.classList.add("visible");

    // Initialize scroll observers once main sections are visible
    setupScrollAnimations();

    window.setTimeout(() => {
      document.getElementById("apology").scrollIntoView({ behavior: "smooth" });
    }, 260);
  });

  /* ------------------------------------------------------------------------
     2. Scroll-Triggered Reveal Animations & Staggered Promises
     ------------------------------------------------------------------------ */
  function setupScrollAnimations() {
    const generalTargets = document.querySelectorAll(".reveal-on-scroll");
    const promiseItems = Array.from(document.querySelectorAll(".reveal-promise"));
    const sections = Array.from(document.querySelectorAll(".letter-section"));

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    generalTargets.forEach((el) => revealObserver.observe(el));

    // Stagger each promise one-by-one when the promises list enters view
    const promisesList = document.querySelector(".promises-list");
    if (promisesList) {
      const promiseObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              promiseItems.forEach((item, index) => {
                window.setTimeout(() => {
                  item.classList.add("is-visible");
                }, index * 170);
              });
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15 }
      );
      promiseObserver.observe(promisesList);
    }

    // Track active section for side navigation dots
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navDots.forEach((dot) => {
              dot.classList.toggle("active", dot.dataset.section === id);
            });
          }
        });
      },
      { threshold: 0.45 }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     3. Interactive Love Section ("Do You Know How Much You Mean To Me?")
     ------------------------------------------------------------------------ */
  loveMeaningBtn.addEventListener("click", () => {
    loveRevealBox.classList.add("revealed");
    const rect = loveMeaningBtn.getBoundingClientRect();
    triggerHeartExplosion(rect.left + rect.width / 2, rect.top + rect.height / 2, 48);
  });

  /* ------------------------------------------------------------------------
     4. Surprise Section ("A Little Surprise For You 🎁")
     ------------------------------------------------------------------------ */
  surpriseBtn.addEventListener("click", () => {
    const wasRevealed = surpriseBox.classList.contains("revealed");
    surpriseBox.classList.add("revealed");
    surpriseBtn.textContent = "Surprise Opened For Kashish ❤️";

    const rect = surpriseBtn.getBoundingClientRect();
    triggerHeartExplosion(rect.left + rect.width / 2, rect.top + rect.height / 2, 42);

    // Subtle multi-burst firework effect across the viewport
    if (!wasRevealed) {
      window.setTimeout(() => {
        triggerFireworkBurst(window.innerWidth * 0.28, window.innerHeight * 0.36);
      }, 220);
      window.setTimeout(() => {
        triggerFireworkBurst(window.innerWidth * 0.72, window.innerHeight * 0.34);
      }, 460);
    }
  });

  /* ------------------------------------------------------------------------
     5. Final Emotional Screen Actions
     ------------------------------------------------------------------------ */
  let hugsSent = 0;

  sendLoveBackBtn.addEventListener("click", () => {
    hugsSent += 1;
    hugThanksMsg.textContent =
      hugsSent === 1
        ? "Thank you, Kashish. I felt that hug right in my heart. I love you forever. ❤️"
        : `${hugsSent} hugs received from my favorite person, Kashish! You mean the world to me. 🫂❤️`;

    const rect = sendLoveBackBtn.getBoundingClientRect();
    triggerHeartExplosion(rect.left + rect.width / 2, rect.top + rect.height / 2, 52);
    triggerFireworkBurst(window.innerWidth * 0.5, window.innerHeight * 0.3);
  });

  backToTopBtn.addEventListener("click", () => {
    document.getElementById("apology").scrollIntoView({ behavior: "smooth" });
  });

  /* ------------------------------------------------------------------------
     6. Romantic Instrumental Music Toggle (Web Audio API - Muted by Default)
     ------------------------------------------------------------------------ */
  let audioCtx = null;
  let melodyTimer = null;
  let isMusicPlaying = false;

  // Gentle romantic Fmaj7 -> Dm7 -> Bbmaj7 -> C9 arpeggio sequence (Hz)
  const romanticProgression = [
    349.23, 440.0, 523.25, 659.25, 523.25, 440.0,
    293.66, 349.23, 440.0, 523.25, 440.0, 349.23,
    233.08, 293.66, 349.23, 440.0, 349.23, 293.66,
    261.63, 329.63, 392.0, 523.25, 392.0, 329.63
  ];
  let stepIndex = 0;

  function playGentleTone(frequency) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const harmonic = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, now);

    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(frequency * 2, now);

    const harmonicGain = audioCtx.createGain();
    harmonicGain.gain.setValueAtTime(0.15, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 1.85);
    harmonic.stop(now + 1.85);
  }

  function toggleMusic() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!isMusicPlaying) {
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === "suspended") audioCtx.resume();

      isMusicPlaying = true;
      musicToggle.setAttribute("aria-pressed", "true");
      musicLabel.textContent = "Music On ♪";

      playGentleTone(romanticProgression[stepIndex % romanticProgression.length]);
      stepIndex += 1;

      melodyTimer = window.setInterval(() => {
        playGentleTone(romanticProgression[stepIndex % romanticProgression.length]);
        stepIndex += 1;
      }, 680);
    } else {
      isMusicPlaying = false;
      window.clearInterval(melodyTimer);
      melodyTimer = null;
      musicToggle.setAttribute("aria-pressed", "false");
      musicLabel.textContent = "Play Music ♪";
    }
  }

  musicToggle.addEventListener("click", toggleMusic);

  /* ------------------------------------------------------------------------
     7. Desktop Animated Cursor Glow & Sparkle Trail
     ------------------------------------------------------------------------ */
  if (window.matchMedia("(pointer: fine)").matches && cursorGlow) {
    let lastTrailTime = 0;
    const trailIcons = ["❤️", "✨", "🌸", "💖"];

    window.addEventListener("mousemove", (event) => {
      cursorGlow.style.opacity = "1";
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;

      const now = performance.now();
      if (now - lastTrailTime > 75) {
        lastTrailTime = now;
        const sparkle = document.createElement("span");
        sparkle.className = "cursor-particle";
        sparkle.textContent = trailIcons[Math.floor(Math.random() * trailIcons.length)];
        sparkle.style.left = `${event.clientX + (Math.random() * 14 - 7)}px`;
        sparkle.style.top = `${event.clientY + (Math.random() * 14 - 7)}px`;
        document.body.appendChild(sparkle);
        window.setTimeout(() => sparkle.remove(), 900);
      }
    });

    document.addEventListener("mouseleave", () => {
      cursorGlow.style.opacity = "0";
    });
  }

  /* ------------------------------------------------------------------------
     8. Ambient Floating Hearts & Glowing Particles Canvas
     ------------------------------------------------------------------------ */
  const heartsCanvas = document.getElementById("heartsCanvas");
  const heartsCtx = heartsCanvas.getContext("2d");
  const confettiCanvas = document.getElementById("confettiCanvas");
  const confettiCtx = confettiCanvas.getContext("2d");

  const ambientParticles = [];
  const burstParticles = [];
  const palette = ["#ff5c93", "#ff85ab", "#e63973", "#d8b4fe", "#f472b6", "#fda4af"];

  function resizeCanvases() {
    heartsCanvas.width = window.innerWidth;
    heartsCanvas.height = window.innerHeight;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  function createAmbientItem(randomY = false) {
    const isHeart = Math.random() > 0.35;
    return {
      isHeart,
      x: Math.random() * heartsCanvas.width,
      y: randomY ? Math.random() * heartsCanvas.height : heartsCanvas.height + 30 + Math.random() * 80,
      size: isHeart ? 7 + Math.random() * 9 : 2 + Math.random() * 3.5,
      speedY: 0.35 + Math.random() * 0.75,
      drift: (Math.random() - 0.5) * 0.4,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.16 + Math.random() * 0.28,
      color: palette[Math.floor(Math.random() * palette.length)]
    };
  }

  function drawHeartShape(ctx, x, y, size, color, alpha, rotation = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    const topCurve = size * 0.3;
    ctx.moveTo(0, topCurve);
    ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurve);
    ctx.bezierCurveTo(-size / 2, (size + topCurve) / 2, 0, (size + topCurve) / 1.15, 0, size);
    ctx.bezierCurveTo(0, (size + topCurve) / 1.15, size / 2, (size + topCurve) / 2, size / 2, topCurve);
    ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurve);
    ctx.fill();
    ctx.restore();
  }

  function triggerHeartExplosion(originX, originY, count = 36) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 2.2 + Math.random() * 5.2;
      burstParticles.push({
        type: "heart",
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        size: 8 + Math.random() * 11,
        rotation: (Math.random() - 0.5) * 0.6,
        vr: (Math.random() - 0.5) * 0.06,
        alpha: 1,
        decay: 0.014 + Math.random() * 0.01,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function triggerFireworkBurst(originX, originY) {
    for (let i = 0; i < 44; i += 1) {
      const angle = (Math.PI * 2 * i) / 44;
      const speed = 1.8 + Math.random() * 4.6;
      burstParticles.push({
        type: i % 3 === 0 ? "heart" : "spark",
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        size: i % 3 === 0 ? 9 : 3.5,
        rotation: 0,
        vr: 0.04,
        alpha: 1,
        decay: 0.015 + Math.random() * 0.008,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function initParticles() {
    resizeCanvases();
    const total = window.innerWidth < 600 ? 18 : 30;
    for (let i = 0; i < total; i += 1) {
      ambientParticles.push(createAmbientItem(true));
    }
  }

  function renderFrame() {
    // 1. Ambient floating hearts & soft glowing particles
    heartsCtx.clearRect(0, 0, heartsCanvas.width, heartsCanvas.height);

    for (let i = 0; i < ambientParticles.length; i += 1) {
      const p = ambientParticles[i];
      p.y -= p.speedY;
      p.x += p.drift + Math.sin(p.y * 0.015 + p.phase) * 0.3;

      if (p.isHeart) {
        drawHeartShape(heartsCtx, p.x, p.y, p.size, p.color, p.alpha);
      } else {
        heartsCtx.save();
        heartsCtx.globalAlpha = p.alpha;
        heartsCtx.fillStyle = "#ffffff";
        heartsCtx.shadowBlur = 10;
        heartsCtx.shadowColor = p.color;
        heartsCtx.beginPath();
        heartsCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        heartsCtx.fill();
        heartsCtx.restore();
      }

      if (p.y < -30) {
        ambientParticles[i] = createAmbientItem(false);
      }
    }

    // 2. Heart explosions & fireworks
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
      const b = burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.075; // gentle gravity
      b.vx *= 0.985;
      b.rotation += b.vr;
      b.alpha -= b.decay;

      if (b.alpha <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }

      if (b.type === "heart") {
        drawHeartShape(confettiCtx, b.x, b.y, b.size, b.color, b.alpha, b.rotation);
      } else {
        confettiCtx.save();
        confettiCtx.globalAlpha = b.alpha;
        confettiCtx.fillStyle = b.color;
        confettiCtx.shadowBlur = 8;
        confettiCtx.shadowColor = b.color;
        confettiCtx.beginPath();
        confettiCtx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
        confettiCtx.fill();
        confettiCtx.restore();
      }
    }

    window.requestAnimationFrame(renderFrame);
  }

  window.addEventListener("resize", resizeCanvases);
  initParticles();
  renderFrame();
})();
