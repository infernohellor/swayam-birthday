/* SWAYAM — Midnight Gold invitation
   Opening sequence (GSAP), ambient particles, confetti & sparkles, countdown,
   calendar export, personalised share links, optional generated music. */
(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const params = new URLSearchParams(location.search);
  if (params.has("still")) document.documentElement.classList.add("still"); // test hook: no CSS entrance

  const body = document.body;
  const intro = $("#intro");
  const invite = $("#invite");
  const card = $("#inviteCard");
  const openBtn = $("#openBtn");
  const seal = $("#seal");
  const replayBtn = $("#replayBtn");
  const flap = $("#envFlap");
  const envCard = $("#envCard");
  const envelope = $("#envelope");
  const nameWrap = $("#nameWrap");
  const reveals = $$("[data-reveal]", invite);
  const nameH1 = $(".name", invite);
  const beforeName = reveals.filter((el) => el.compareDocumentPosition(nameH1) & Node.DOCUMENT_POSITION_FOLLOWING);
  const afterName = reveals.filter((el) => !beforeName.includes(el));

  const GOLD = ["#f3d58a", "#c9a04e", "#e8d3a2", "#fff1c6", "#a8781f"];

  /* Event facts, exactly as given. The year is never shown; it is only used
     internally so the countdown and calendar file point at the coming 2nd December. */
  const EVENT = {
    title: "Swayam's Birthday Celebration",
    venue: "Al-Khair Building",
    blurb: "An evening of celebration, laughter and unforgettable memories. Hope to see you there!",
    month: 11, day: 2, startH: 16, endH: 19,
  };
  const eventWindow = (now = new Date()) => {
    const y = now.getFullYear();
    return {
      y,
      start: new Date(y, EVENT.month, EVENT.day, EVENT.startH, 0, 0),
      end: new Date(y, EVENT.month, EVENT.day, EVENT.endH, 0, 0),
    };
  };

  /* =======================================================
     Personalisation  (?to=Name)
     ======================================================= */
  const guest = (params.get("to") || "").replace(/\s+/g, " ").trim().slice(0, 40);
  if (guest) {
    const envTo = $("#envTo");
    envTo.textContent = `Specially for ${guest}`;
    envTo.hidden = false;
    const greeting = $("#greeting");
    greeting.textContent = `Dear ${guest},`;
    greeting.hidden = false;
    document.title = `${guest}, you're invited · Swayam's Birthday Celebration`;
  }

  /* =======================================================
     Laurel crest (generated leaves)
     ======================================================= */
  (() => {
    const g = $("#laurel");
    if (!g) return;
    const NS = "http://www.w3.org/2000/svg";
    const leaf = (a, r, tilt) => {
      const rad = (a * Math.PI) / 180;
      const cx = 60 + Math.cos(rad) * r, cy = 60 + Math.sin(rad) * r;
      const e = document.createElementNS(NS, "ellipse");
      e.setAttribute("cx", cx.toFixed(2)); e.setAttribute("cy", cy.toFixed(2));
      e.setAttribute("rx", "5.6"); e.setAttribute("ry", "2.1");
      e.setAttribute("transform", `rotate(${(a + 90 + tilt).toFixed(1)} ${cx.toFixed(2)} ${cy.toFixed(2)})`);
      g.appendChild(e);
    };
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const aL = 112 + t * 128;           // left branch: bottom → upper-left
      const aR = 68 - t * 128;            // right branch mirrors it
      const flip = i % 2 ? 1 : -1;
      leaf(aL, 41 + flip * 3.2, -flip * 28);
      leaf(aR, 41 + flip * 3.2, flip * 28);
    }
    const stem = document.createElementNS(NS, "path");
    stem.setAttribute("d", "M44.6 98 A41 41 0 0 1 39.5 24.5 M75.4 98 A41 41 0 0 0 80.5 24.5");
    stem.setAttribute("fill", "none"); stem.setAttribute("stroke", "url(#ornGold)"); stem.setAttribute("stroke-width", ".8");
    g.appendChild(stem);
  })();

  /* =======================================================
     Ambient particles: three depth layers with pointer parallax
     ======================================================= */
  const particles = (() => {
    const canvas = $("#particles");
    const ctx = canvas.getContext("2d");
    const state = { boost: 0, warm: 0, px: 0, py: 0 };
    let w = 0, h = 0, dots = [], raf = 0, running = false, last = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(110, Math.max(40, (w * h) / 13000)));
      while (dots.length < target) dots.push(make(true));
      dots.length = target;
    }
    function make(anywhere) {
      const z = Math.random() * 0.75 + 0.25;              // depth: 0.25 far … 1 near
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : h + 10,
        z,
        r: (Math.random() * 1.1 + 0.35) * (0.6 + z * 0.8),
        vy: (Math.random() * 0.16 + 0.05) * (0.5 + z),
        vx: (Math.random() - 0.5) * 0.08,
        tw: Math.random() * Math.PI * 2,
        ts: Math.random() * 0.02 + 0.006,
        hue: Math.random(),
      };
    }
    function draw(t) {
      const dt = Math.min(48, t - (last || t)) / 16.67; last = t;
      ctx.clearRect(0, 0, w, h);
      const speed = 1 + state.boost * 6;
      for (const d of dots) {
        d.y -= d.vy * speed * dt;
        d.x += d.vx * speed * dt;
        d.tw += d.ts * dt;
        if (d.y < -10 || d.x < -40 || d.x > w + 40) Object.assign(d, make(false));
        const tw = 0.5 + 0.5 * Math.sin(d.tw);
        const a = (0.2 + 0.6 * tw) * (0.55 + d.z * 0.45) * (0.8 + state.warm * 0.3);
        const r = d.r * (1 + state.boost * 0.6);
        const x = d.x + state.px * d.z * 28;
        const y = d.y + state.py * d.z * 20;
        const col = d.hue > 0.7 ? "255,241,198" : "226,186,104";
        ctx.beginPath();
        ctx.fillStyle = `rgba(${col},${a})`;
        ctx.shadowColor = "rgba(243,213,138,.8)";
        ctx.shadowBlur = r * 4;
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        // occasional four-point glint on the nearest, brightest specks
        if (d.z > 0.8 && tw > 0.93) {
          const L = (r * 7 * (tw - 0.93)) / 0.07;
          ctx.shadowBlur = 0;
          ctx.strokeStyle = `rgba(255,244,214,${a * 0.8})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(x - L, y); ctx.lineTo(x + L, y);
          ctx.moveTo(x, y - L); ctx.lineTo(x, y + L);
          ctx.stroke();
        }
      }
      if (running) raf = requestAnimationFrame(draw);
    }
    function start() { if (running || reduceMotion) return; running = true; last = 0; raf = requestAnimationFrame(draw); }
    function stop() { running = false; cancelAnimationFrame(raf); }

    resize();
    window.addEventListener("resize", () => { resize(); if (!running) draw(performance.now()); });
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    if (reduceMotion) draw(performance.now()); else start();
    return { state };
  })();

  /* =======================================================
     Sound: generated with Web Audio, off until the guest turns it on
     ======================================================= */
  const sound = (() => {
    const soundBtn = $("#soundBtn");
    let ctx = null, master = null, bus = null, on = false, loop = 0, step = 0;
    const N = (n) => 440 * Math.pow(2, (n - 69) / 12);       // MIDI → Hz
    // D major: D – Bm – G – A, a warm, unhurried progression
    const CHORDS = [[50, 57, 62, 66], [47, 54, 62, 66], [43, 50, 59, 62], [45, 52, 61, 64]];
    const MELODY = [74, 76, 78, 81, 83, 86, 88, 90];          // D-major pentatonic, upper octave

    function init() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0;
      const comp = ctx.createDynamicsCompressor();
      bus = ctx.createGain();
      // airy echo
      const delay = ctx.createDelay(1.5); delay.delayTime.value = 0.36;
      const fb = ctx.createGain(); fb.gain.value = 0.38;
      const tone = ctx.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 2600;
      bus.connect(master); bus.connect(delay);
      delay.connect(tone); tone.connect(fb); fb.connect(delay); tone.connect(master);
      master.connect(comp); comp.connect(ctx.destination);
      return true;
    }
    function bell(freq, t, vel = 0.12, len = 2.4) {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vel, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      [[1, "sine", 1], [2, "sine", 0.25], [3.01, "triangle", 0.08]].forEach(([m, type, amp]) => {
        const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq * m;
        const og = ctx.createGain(); og.gain.value = amp;
        o.connect(og); og.connect(g); o.start(t); o.stop(t + len + 0.05);
      });
      g.connect(bus);
    }
    function pad(notes, t, len) {
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900; lp.Q.value = 0.3;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.05, t + 1.4);
      g.gain.linearRampToValueAtTime(0.0001, t + len + 0.8);
      notes.forEach((n) => {
        [-5, 5].forEach((cents) => {
          const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = N(n); o.detune.value = cents;
          o.connect(lp); o.start(t); o.stop(t + len + 1);
        });
      });
      lp.connect(g); g.connect(bus);
    }
    function bar() {
      const t = ctx.currentTime + 0.05, len = 4;
      pad(CHORDS[step % CHORDS.length], t, len);
      const count = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        const n = MELODY[Math.floor(Math.random() * MELODY.length)];
        bell(N(n), t + 0.4 + i * (len / count) + Math.random() * 0.2, 0.05 + Math.random() * 0.04, 2.6);
      }
      step++;
    }
    function set(next) {
      on = next;
      if (on && !ctx && !init()) on = false;
      soundBtn.setAttribute("aria-pressed", String(on));
      soundBtn.setAttribute("aria-label", on ? "Turn music off" : "Turn music on");
      if (!ctx) return;
      master.gain.cancelScheduledValues(ctx.currentTime);
      clearInterval(loop);
      if (on) {
        ctx.resume();
        master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.6);
        bar(); loop = setInterval(bar, 4000);
      } else {
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
      }
    }
    soundBtn.addEventListener("click", () => set(!on));
    document.addEventListener("visibilitychange", () => {
      if (!ctx || !on) return;
      clearInterval(loop);
      if (document.hidden) ctx.suspend();
      else { ctx.resume(); loop = setInterval(bar, 4000); }
    });

    return {
      chime() { // rising arpeggio when the seal breaks
        if (!on) return;
        const t = ctx.currentTime + 0.02;
        [74, 78, 81, 86, 90, 93].forEach((n, i) => bell(N(n), t + i * 0.09, 0.11, 2.8));
      },
      tinkle() {
        if (!on) return;
        bell(N(MELODY[3 + Math.floor(Math.random() * 5)]), ctx.currentTime + 0.01, 0.05, 1.4);
      },
    };
  })();

  /* =======================================================
     Confetti & tap sparkles, gold only
     ======================================================= */
  const shoot = typeof window.confetti === "function"
    ? window.confetti.create(null, { resize: true, useWorker: true, disableForReducedMotion: true })
    : null;

  function celebrate() {
    if (!shoot) return;
    const common = { colors: GOLD, ticks: 260, gravity: 0.7, decay: 0.92, scalar: 0.8, shapes: ["square", "circle"] };
    shoot({ ...common, particleCount: 70, spread: 80, startVelocity: 42, origin: { x: 0.5, y: 0.55 } });
    setTimeout(() => {
      shoot({ ...common, particleCount: 40, angle: 60, spread: 55, startVelocity: 50, origin: { x: 0, y: 0.75 } });
      shoot({ ...common, particleCount: 40, angle: 120, spread: 55, startVelocity: 50, origin: { x: 1, y: 0.75 } });
    }, 180);
    setTimeout(() => {
      shoot({ ...common, particleCount: 36, spread: 170, startVelocity: 16, gravity: 0.3, scalar: 0.7, ticks: 420,
        shapes: ["star"], origin: { x: 0.5, y: 0.15 } });
    }, 650);
  }

  let lastSpark = 0;
  invite.addEventListener("pointerdown", (e) => {
    if (!shoot || e.target.closest("button, a, input, .cal__menu")) return;
    const now = performance.now();
    if (now - lastSpark < 140) return;
    lastSpark = now;
    shoot({
      particleCount: 14, spread: 360, startVelocity: 9, gravity: 0.35, decay: 0.9, ticks: 90,
      scalar: 0.55, shapes: ["star"], colors: GOLD,
      origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight },
    });
    sound.tinkle();
  });

  /* =======================================================
     States
     ======================================================= */
  function setInviteHidden() {
    gsap.set(card, { opacity: 0, y: 40, scale: 0.94, rotationX: 0, rotationY: 0 });
    gsap.set(reveals, { opacity: 0, y: 16 });
    gsap.set(nameWrap, { opacity: 0, clipPath: "inset(0 50% 0 50%)", letterSpacing: "0.3em", filter: "blur(8px)" });
    gsap.set(".frame--outer, .frame--inner", { opacity: 0, scale: 1.03 });
    gsap.set(".corner", { opacity: 0 });
  }
  function setIntroReady() {
    gsap.set(intro, { autoAlpha: 1 });
    gsap.set(flap, { rotationX: 0, zIndex: 4 });
    gsap.set(seal, { opacity: 1, scale: 1, rotation: 0, xPercent: -50, yPercent: -50, x: 0, y: 0 });
    gsap.set(envCard, { yPercent: 0, scale: 1 });
    gsap.set(envelope, { y: 0, opacity: 1, scale: 1 });
    gsap.set(["[data-intro]", "#envTo"], { clearProps: "opacity,transform" });
    gsap.set(".light--intro", { opacity: 1 });
    gsap.set(".light--reveal", { opacity: 0 });
    gsap.set(".rays", { opacity: 0.55, top: "46%" });
    gsap.set(".flash", { opacity: 0 });
    openBtn.disabled = false;
    seal.disabled = false;
  }

  function revealInvite(fast) {
    body.classList.add("is-open");
    body.classList.remove("is-intro");
    invite.setAttribute("aria-hidden", "false");
    intro.setAttribute("aria-hidden", "true");
    intro.inert = true;
    invite.inert = false;

    if (fast) {
      gsap.set([card, ...reveals, nameWrap, ".frame--outer", ".frame--inner", ".corner"], { clearProps: "all" });
      gsap.set([card, ...reveals, nameWrap, ".frame", ".corner"], { opacity: 1 });
      gsap.set(".light--reveal", { opacity: 1 });
      gsap.set(".light--intro", { opacity: 0 });
      gsap.set(".rays", { opacity: 0.8, top: "26%" });
      return gsap.timeline();
    }

    return gsap.timeline({ defaults: { ease: "expo.out" } })
      .to(card, { opacity: 1, y: 0, scale: 1, duration: 1.3 })
      .to(".frame--outer", { opacity: 1, scale: 1, duration: 1.2 }, 0.15)
      .to(".frame--inner", { opacity: 1, scale: 1, duration: 1.2 }, 0.28)
      .to(".corner", { opacity: 1, duration: 1, stagger: 0.08 }, 0.4)
      .to(".rays", { opacity: 0.8, top: "26%", duration: 2.4, ease: "power2.out" }, 0)
      .to(beforeName, { opacity: 1, y: 0, duration: 1, stagger: 0.12 }, 0.3)
      .to(nameWrap, {
        opacity: 1, clipPath: "inset(0 0% 0 0%)", letterSpacing: "0.1em", filter: "blur(0px)",
        duration: 1.6, ease: "expo.inOut",
      }, 0.7)
      .to(afterName, { opacity: 1, y: 0, duration: 1, stagger: 0.09 }, 1.5)
      .set(nameWrap, { clearProps: "filter,clipPath,letterSpacing" });
  }

  /* =======================================================
     Opening sequence
     ======================================================= */
  function openInvitation() {
    if (openBtn.disabled) return;
    openBtn.disabled = true;
    seal.disabled = true;

    if (reduceMotion) {
      gsap.to(intro, { autoAlpha: 0, duration: 0.4, onComplete: () => revealInvite(true) });
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });
    openInvitation.tl = tl;
    tl
      // 1. supporting text steps back
      .to([".intro__eyebrow", openBtn, ".intro__hint", "#envTo"], { opacity: 0, y: 10, duration: 0.45, ease: "power2.out" }, 0)
      // 2. wax seal: press, chime, lift away
      .to(seal, { scale: 0.9, duration: 0.16, ease: "power2.in" }, 0.05)
      .add(() => sound.chime(), 0.2)
      .to(seal, { scale: 1.12, duration: 0.22, ease: "back.out(3)" }, 0.21)
      .to(seal, { y: -18, rotation: -18, scale: 0.7, opacity: 0, duration: 0.5, ease: "power2.in" }, 0.45)
      // 3. flap opens in 3D and passes behind the card
      .to(flap, { rotationX: 180, duration: 0.8, ease: "power2.inOut" }, 0.62)
      .set(flap, { zIndex: 1 }, 1.0)
      // 4. lighting warms
      .to(".light--reveal", { opacity: 1, duration: 1.6, ease: "sine.inOut" }, 0.7)
      .to(".light--intro", { opacity: 0, duration: 1.6, ease: "sine.inOut" }, 0.9)
      .to(particles.state, { warm: 1, duration: 1.6 }, 0.7)
      // 5. card rises out while the envelope settles
      .to(envCard, { yPercent: -72, duration: 1.0, ease: "power3.out" }, 1.25)
      .to(envelope, { y: 46, duration: 1.0, ease: "power3.out" }, 1.25)
      .to(envCard, { scale: 1.08, duration: 0.5, ease: "power2.in" }, 2.05)
      // 6. bloom, confetti, reveal
      .to(".flash", { opacity: 0.9, duration: 0.35, ease: "power2.in" }, 2.15)
      .add(celebrate, 2.35)
      .to(particles.state, { boost: 1, duration: 0.3 }, 2.35)
      .set(intro, { autoAlpha: 0 }, 2.5)
      .add(() => { setInviteHidden(); revealInvite(false); }, 2.5)
      .to(".flash", { opacity: 0, duration: 1.1, ease: "power2.out" }, 2.5)
      .to(particles.state, { boost: 0, duration: 2.4, ease: "power2.out" }, 2.8);
  }

  function replay() {
    closeCal();
    body.classList.remove("is-open");
    body.classList.add("is-intro");
    invite.setAttribute("aria-hidden", "true");
    intro.setAttribute("aria-hidden", "false");
    intro.inert = false;
    invite.inert = true;
    window.scrollTo(0, 0);
    if (openInvitation.tl) openInvitation.tl.kill();
    gsap.killTweensOf([card, ...reveals, nameWrap, flap, seal, envCard, envelope, particles.state,
      ".flash", ".rays", ".light--intro", ".light--reveal", ".frame", ".corner", "[data-intro]", "#envTo"]);
    setInviteHidden();
    setIntroReady();
    gsap.set(particles.state, { warm: 0, boost: 0 });
    $$("[data-intro]").forEach((el) => { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; });
    openBtn.focus({ preventScroll: true });
  }

  /* =======================================================
     Countdown
     ======================================================= */
  (() => {
    const nums = { d: $('[data-unit="d"]'), h: $('[data-unit="h"]'), m: $('[data-unit="m"]'), s: $('[data-unit="s"]') };
    const grid = $("#cdGrid"), label = $("#cdLabel"), stateEl = $("#cdState");
    const pad = (n) => String(n).padStart(2, "0");
    const prev = {};

    function tick() {
      const now = new Date();
      const { start, end } = eventWindow(now);
      if (now >= start) {
        grid.hidden = true; label.hidden = true; stateEl.hidden = false;
        stateEl.textContent = now < end ? "The celebration is happening now!" : "Thank you for celebrating with Swayam";
        return;
      }
      const s = Math.floor((start - now) / 1000);
      const v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
      for (const k of Object.keys(v)) {
        const txt = pad(v[k]);
        if (prev[k] === txt) continue;
        nums[k].textContent = txt;
        if (prev[k] !== undefined && !reduceMotion && body.classList.contains("is-open")) {
          gsap.fromTo(nums[k], { yPercent: -35, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: "power3.out" });
        }
        prev[k] = txt;
      }
    }
    tick();
    setInterval(tick, 1000);
  })();

  /* =======================================================
     Add to calendar
     ======================================================= */
  const calBtn = $("#calBtn"), calMenu = $("#calMenu");
  function closeCal() { calMenu.hidden = true; calBtn.setAttribute("aria-expanded", "false"); }
  const calStamp = (y, h) =>
    `${y}${String(EVENT.month + 1).padStart(2, "0")}${String(EVENT.day).padStart(2, "0")}T${String(h).padStart(2, "0")}0000`;

  calBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = calMenu.hidden;
    calMenu.hidden = !open;
    calBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      const { y } = eventWindow();
      const q = new URLSearchParams({
        action: "TEMPLATE", text: EVENT.title,
        dates: `${calStamp(y, EVENT.startH)}/${calStamp(y, EVENT.endH)}`,
        location: EVENT.venue, details: EVENT.blurb,
      });
      $("#gcalLink").href = `https://calendar.google.com/calendar/render?${q}`;
      calMenu.querySelector("a, button").focus();
    }
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".cal")) closeCal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !calMenu.hidden) { closeCal(); calBtn.focus(); } });
  $("#gcalLink").addEventListener("click", () => setTimeout(closeCal, 50));

  $("#icsBtn").addEventListener("click", () => {
    const { y } = eventWindow();
    const esc = (s) => s.replace(/[\\;,]/g, (m) => "\\" + m);
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Swayam Birthday Invitation//EN", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:swayam-birthday-${y}@invitation`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${calStamp(y, EVENT.startH)}`,
      `DTEND:${calStamp(y, EVENT.endH)}`,
      `SUMMARY:${esc(EVENT.title)}`,
      `LOCATION:${esc(EVENT.venue)}`,
      `DESCRIPTION:${esc(EVENT.blurb)}`,
      "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", `DESCRIPTION:${esc(EVENT.title)}`, "END:VALARM",
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "swayam-birthday.ics" });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    closeCal();
    toast("Calendar file downloaded");
  });

  /* =======================================================
     Share sheet with personalised links
     ======================================================= */
  const sheet = $("#shareSheet"), guestInput = $("#guestName"), shareUrlEl = $("#shareUrl");
  const nativeBtn = $("#nativeShare");
  if (navigator.share) nativeBtn.hidden = false;

  function buildLink() {
    const base = location.href.split(/[?#]/)[0];
    const name = guestInput.value.replace(/\s+/g, " ").trim().slice(0, 40);
    return name ? `${base}?to=${encodeURIComponent(name)}` : base;
  }
  const refreshLink = () => { shareUrlEl.textContent = buildLink(); };

  $("#shareBtn").addEventListener("click", () => {
    closeCal();
    refreshLink();
    if (typeof sheet.showModal === "function") sheet.showModal(); else sheet.setAttribute("open", "");
    if (finePointer) guestInput.focus();
  });
  guestInput.addEventListener("input", refreshLink);
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); }); // backdrop click

  $("#copyLink").addEventListener("click", async () => {
    const link = buildLink();
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const ta = Object.assign(document.createElement("textarea"), { value: link });
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    toast("Link copied");
  });
  nativeBtn.addEventListener("click", async () => {
    const name = guestInput.value.replace(/\s+/g, " ").trim();
    try {
      await navigator.share({
        title: EVENT.title,
        text: `${name ? name + ", you're" : "You're"} invited to celebrate Swayam's birthday on 2nd December, 4:00 PM – 7:00 PM at ${EVENT.venue}.`,
        url: buildLink(),
      });
    } catch { /* dismissed */ }
  });

  let toastTimer = 0;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-on"), 2200);
  }

  /* =======================================================
     Parallax, tilt and glare
     ======================================================= */
  if (!reduceMotion) {
    if (finePointer) {
      const pxTo = gsap.quickTo(particles.state, "px", { duration: 1.4, ease: "power3.out" });
      const pyTo = gsap.quickTo(particles.state, "py", { duration: 1.4, ease: "power3.out" });
      const rx = gsap.quickTo(card, "rotationX", { duration: 1.2, ease: "power3.out" });
      const ry = gsap.quickTo(card, "rotationY", { duration: 1.2, ease: "power3.out" });
      const ex = gsap.quickTo(envelope, "rotationY", { duration: 1.2, ease: "power3.out" });
      const lx = gsap.quickTo(".light--reveal", "x", { duration: 1.6, ease: "power3.out" });
      const ly = gsap.quickTo(".light--reveal", "y", { duration: 1.6, ease: "power3.out" });
      gsap.set(invite, { perspective: 1400 });
      window.addEventListener("pointermove", (e) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        pxTo(-nx); pyTo(-ny);
        lx(nx * 40); ly(ny * 30);
        if (body.classList.contains("is-open")) {
          if (sheet.open) return;
          rx(-ny * 4); ry(nx * 5);
          const r = card.getBoundingClientRect();
          card.style.setProperty("--gx", `${((e.clientX - r.left) / r.width) * 100}%`);
          card.style.setProperty("--gy", `${((e.clientY - r.top) / r.height) * 100}%`);
        } else {
          ex(nx * 8);
        }
      });
    } else {
      // touch screens: the sheen drifts slowly on its own
      const glare = { x: 30, y: 0 };
      gsap.to(glare, {
        x: 70, y: 60, duration: 7, ease: "sine.inOut", yoyo: true, repeat: -1,
        onUpdate: () => { card.style.setProperty("--gx", `${glare.x}%`); card.style.setProperty("--gy", `${glare.y}%`); },
      });
    }
  }

  /* =======================================================
     Boot
     ======================================================= */
  setInviteHidden();
  setIntroReady();
  invite.inert = true;
  openBtn.addEventListener("click", openInvitation);
  seal.addEventListener("click", openInvitation);
  replayBtn.addEventListener("click", replay);

  if (params.has("t")) {           // test hook: freeze the opening at a given second
    openInvitation();
    if (openInvitation.tl) openInvitation.tl.seek(parseFloat(params.get("t")) || 0, false).pause();
  } else if (params.has("open")) {
    gsap.set(intro, { autoAlpha: 0 });
    revealInvite(true);
    // test hook: ?open&ui=share | ?open&ui=cal opens that panel
    if (params.get("ui") === "share") $("#shareBtn").click();
    if (params.get("ui") === "cal") calBtn.click();
  }
})();
