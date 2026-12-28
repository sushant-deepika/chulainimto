/**
 * ============================================================================
 * HINDU & NEWARI DIGITAL WEDDING INVITATION — APPLICATION LOGIC (6-PAGE FLOW)
 * ============================================================================
 */
(function () {
  "use strict";

  const baseCfg = window.WEDDING_CONFIG;
  if (!baseCfg) return;
  let cfg = baseCfg; // setLanguage() swaps this for the English version

  const $ = (id) => document.getElementById(id);

  function toNepaliDigits(num) {
    const digits = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];
    return String(num).replace(/\d/g, (d) => digits[Number(d)]);
  }

  // --------------------------------------------------------------------------
  // 0. LANGUAGE (नेपाली / English) — wording in lang.js, details in config.js "en"
  // --------------------------------------------------------------------------
  const LANG_STORAGE_KEY = "wedding_invite_lang";
  const NE_TO_EN = window.WEDDING_STRINGS_EN || {};
  const EN_TO_NE = Object.fromEntries(Object.entries(NE_TO_EN).map(([ne, en]) => [en, ne]));
  const languageListeners = []; // each redraws one part of the page after a switch
  let lang = "ne";

  // Takes the Nepali text and returns it in the current language, filling {placeholders}.
  function T(ne, vars = {}) {
    const text = (lang === "en" && NE_TO_EN[ne]) || ne;
    return text.replace(/\{(\w+)\}/g, (all, key) => (key in vars ? vars[key] : all));
  }

  const localDigits = (num) => (lang === "en" ? String(num) : toNepaliDigits(num));
  const coupleNames = () => `${cfg.couple.groomFirstName} ${T("र")} ${cfg.couple.brideFirstName}`;

  // Copy of the Nepali settings with the English values laid over them.
  function mergeConfig(base, over) {
    const merged = { ...base };
    Object.entries(over || {}).forEach(([key, value]) => {
      merged[key] = value && typeof value === "object" ? mergeConfig(base[key], value) : value;
    });
    return merged;
  }

  // Swaps fixed page wording found in lang.js; text written by guests is left alone.
  function translatePage() {
    const map = lang === "en" ? NE_TO_EN : EN_TO_NE;
    const swap = (text) => {
      const found = map[text.trim().replace(/\s+/g, " ")];
      return found ? text.replace(text.trim(), () => found) : text;
    };
    const guestText = "#memory-gallery, #lightbox-caption, #lightbox-author, script";
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement.closest(guestText)) continue;
      const next = swap(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    }
    ["aria-label", "placeholder", "alt", "title"].forEach((attr) => {
      document.querySelectorAll(`[${attr}]`).forEach((el) => {
        if (!el.closest(guestText)) el.setAttribute(attr, swap(el.getAttribute(attr)));
      });
    });
  }

  function setLanguage(next) {
    lang = next === "en" ? "en" : "ne";
    cfg = lang === "en" ? mergeConfig(baseCfg, baseCfg.en) : baseCfg;
    document.documentElement.lang = lang;
    translatePage();
    hydrateContent();
    updateTimers();
    languageListeners.forEach((redraw) => redraw());
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
    });
  }

  function initLanguageSwitch() {
    const nepaliTitle = document.title;
    languageListeners.push(() => {
      document.title = (lang === "en" && cfg.pageTitle) || nepaliTitle;
    });
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        setLanguage(btn.dataset.lang);
        try { localStorage.setItem(LANG_STORAGE_KEY, lang); } catch (_) {}
      });
    });
    let saved = "ne";
    try { saved = localStorage.getItem(LANG_STORAGE_KEY) || "ne"; } catch (_) {}
    setLanguage(saved);
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Older phones (before iOS 16 / Chrome 99) have no roundRect, which the card needs.
  if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
      const [tl, tr, br, bl] = Array.isArray(radii) ? radii : [radii, radii, radii, radii];
      this.moveTo(x + tl, y);
      this.lineTo(x + w - tr, y);
      this.arcTo(x + w, y, x + w, y + tr, tr);
      this.lineTo(x + w, y + h - br);
      this.arcTo(x + w, y + h, x + w - br, y + h, br);
      this.lineTo(x + bl, y + h);
      this.arcTo(x, y + h, x, y + h - bl, bl);
      this.lineTo(x, y + tl);
      this.arcTo(x, y, x + tl, y, tl);
      this.closePath();
    };
  }

  // --------------------------------------------------------------------------
  // 1. HYDRATE CONTENT FROM config.js
  // --------------------------------------------------------------------------
  function hydrateContent() {
    const doorNames = $("door-couple-names");
    if (doorNames) {
      doorNames.textContent = coupleNames();
    }

    // Page 1: Hero & Families
    $("hero-auspicious").textContent = cfg.couple.auspiciousHeader;
    $("hero-ceremony-title").textContent = cfg.couple.ceremonyTitleDevanagari;
    $("hero-groom-name").textContent = cfg.couple.groomFirstName;
    $("hero-bride-name").textContent = cfg.couple.brideFirstName;
    $("hero-verse").textContent = cfg.couple.invitationVerse;
    $("hero-portrait-img").src = cfg.couple.portraitImage;

    $("groom-family-heading").textContent = cfg.families.groom.heading;
    $("groom-family-name").textContent = cfg.families.groom.familyName;
    $("groom-grandparents").textContent = cfg.families.groom.grandparents || "";
    $("groom-grandparents").classList.toggle("hidden", !cfg.families.groom.grandparents);
    const familyLine = (fam) => (fam.parents ? `${fam.parents} (${fam.residence})` : fam.residence);
    $("groom-parents").textContent = familyLine(cfg.families.groom);

    $("bride-family-heading").textContent = cfg.families.bride.heading;
    $("bride-family-name").textContent = cfg.families.bride.familyName;
    $("bride-grandparents").textContent = cfg.families.bride.grandparents || "";
    $("bride-grandparents").classList.toggle("hidden", !cfg.families.bride.grandparents);
    $("bride-parents").textContent = familyLine(cfg.families.bride);

    // Page 3: Party Date & Venue Location
    const f = cfg.feastDay;
    $("fday-badge").textContent = f.badge;
    // "६ माघ २०८३" -> day, month and year on the date tile
    const setDateTile = (numEl, monthEl, yearEl, text) => {
      [numEl.textContent, monthEl.textContent, yearEl.textContent] = text.split(" ");
    };
    setDateTile($("fday-num"), $("fday-month"), $("fday-year"), f.bikramSambat);
    $("fday-day").textContent = f.dayOfWeek;
    $("fday-greg").textContent = f.gregorianDate;
    $("fday-time").textContent = f.time;

    $("feast-venue-name").textContent = cfg.feastVenue.name;
    $("feast-venue-sub").textContent = cfg.feastVenue.subVenue;
    $("feast-venue-address").textContent = cfg.feastVenue.address;
    $("feast-venue-landmarks").textContent = cfg.feastVenue.landmarks || "";
    $("feast-venue-landmarks").classList.toggle("hidden", !cfg.feastVenue.landmarks);
    $("feast-venue-maps-link").href = cfg.feastVenue.googleMapsUrl;
    $("feast-map-fallback-label").textContent = `${cfg.feastVenue.name} • ${f.bikramSambat}`;

    // Page 2: Countdown Quote
    $("quote-sanskrit").textContent = cfg.countdown.sanskritQuote;
    $("quote-translation").textContent = `"${cfg.countdown.translation}"`;

    // Page 5: Memory Wall
    $("memory-heading").textContent = cfg.memoryWall.heading;
    $("memory-subtitle").textContent = cfg.memoryWall.subtitle;

    // Page 6: Closing Card
    $("closing-blessing-img").src = cfg.couple.blessingImage;
    $("closing-names").textContent = coupleNames();
    $("closing-monogram").textContent = cfg.couple.monogram;
    $("closing-fday-np").textContent = `${f.bikramSambat} • ${f.dayOfWeek.split("•")[0].trim()}`;
    $("closing-fday-en").textContent = `${f.gregorianDate} • ${f.time} • ${cfg.feastVenue.name}`;
  }

  // --------------------------------------------------------------------------
  // 2. AUDIO ENGINE (MP3 + Web Audio API Synthesizer + Background Auto-Pause)
  // --------------------------------------------------------------------------
  const AudioEngine = {
    isPlaying: false,
    wasPlayingBeforeHide: false,
    mode: "none",
    ctx: null,
    synthTimer: null,
    masterGain: null,
    mp3El: $("bg-audio"),

    async start() {
      if (this.isPlaying) return;
      const mp3Available = await this.tryMp3();
      if (mp3Available) {
        this.mode = "mp3";
        this.isPlaying = true;
      } else {
        // Set state first: the melody loop in startSynth() stops itself unless it is playing.
        this.mode = "synth";
        this.isPlaying = true;
        this.startSynth();
      }
      this.updateUI();
    },

    tryMp3() {
      return new Promise((resolve) => {
        if (!cfg.audio || !cfg.audio.src) {
          resolve(false);
          return;
        }
        if (!this.mp3El.getAttribute("src")) {
          this.mp3El.setAttribute("src", cfg.audio.src);
          this.mp3El.load();
        }
        this.mp3El.volume = 0.65;
        const playPromise = this.mp3El.play();
        if (playPromise !== undefined) {
          playPromise.then(() => resolve(true)).catch(() => resolve(false));
        } else {
          resolve(false);
        }
      });
    },

    startSynth() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      this.masterGain.gain.exponentialRampToValueAtTime(0.18, this.ctx.currentTime + 1.4);
      this.masterGain.connect(this.ctx.destination);

      const droneFreqs = [146.83, 220.0, 293.66];
      this.droneOscs = droneFreqs.map((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.value = freq;
        gain.gain.value = idx === 0 ? 0.16 : 0.08;
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start();
        return osc;
      });

      const melody = [
        { f: 587.33, d: 0.9 },
        { f: 659.25, d: 0.7 },
        { f: 739.99, d: 1.1 },
        { f: 880.0, d: 1.2 },
        { f: 739.99, d: 0.8 },
        { f: 659.25, d: 1.0 },
        { f: 587.33, d: 1.6 },
        { f: 0, d: 0.9 },
      ];
      let step = 0;

      const playNote = () => {
        if (!this.isPlaying || this.mode !== "synth" || !this.ctx) return;
        const note = melody[step % melody.length];
        step += 1;

        if (note.f > 0) {
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(note.f, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.24, now + 0.18);
          gain.gain.exponentialRampToValueAtTime(0.001, now + note.d);
          osc.connect(gain);
          gain.connect(this.masterGain);
          osc.start(now);
          osc.stop(now + note.d + 0.05);
        }

        this.synthTimer = setTimeout(playNote, note.d * 1000);
      };

      playNote();
    },

    stop() {
      this.isPlaying = false;
      if (this.mode === "mp3") {
        this.mp3El.pause();
      }
      if (this.synthTimer) {
        clearTimeout(this.synthTimer);
        this.synthTimer = null;
      }
      if (this.droneOscs) {
        this.droneOscs.forEach((osc) => {
          try { osc.stop(); } catch (_) {}
        });
        this.droneOscs = null;
      }
      if (this.masterGain && this.ctx) {
        try { this.masterGain.disconnect(); } catch (_) {}
        this.masterGain = null;
      }
      this.updateUI();
    },

    toggle() {
      this.wasPlayingBeforeHide = false;
      if (this.isPlaying) {
        this.stop();
      } else {
        this.start();
      }
    },

    pauseForBackground() {
      if (!this.isPlaying) return;
      this.wasPlayingBeforeHide = true;
      this.stop();
    },

    resumeFromBackground() {
      if (!this.wasPlayingBeforeHide || this.isPlaying) return;
      this.wasPlayingBeforeHide = false;
      this.start();
    },

    updateUI() {
      const btn = $("audio-toggle-btn");
      const label = $("audio-label");
      if (this.isPlaying) {
        btn.classList.add("is-playing");
        label.textContent = T("संगीत");
      } else {
        btn.classList.remove("is-playing");
        label.textContent = T("बन्द");
      }
    },
  };

  // --------------------------------------------------------------------------
  // 3. 3D HINGED OPENING DOORS & BLUR-TO-FOCUS REVEAL
  // --------------------------------------------------------------------------
  function fitDoorStage() {
    const overlay = $("doors-overlay");
    const stage = $("door-stage");
    if (!overlay || !stage) return;

    const cw = overlay.clientWidth || 430;
    const ch = overlay.clientHeight || 880;
    const targetRatio = 768 / 1376;

    let sw, sh;
    if (cw / ch > targetRatio) {
      sw = cw;
      sh = cw / targetRatio;
    } else {
      sh = ch;
      sw = ch * targetRatio;
    }
    stage.style.width = `${Math.ceil(sw)}px`;
    stage.style.height = `${Math.ceil(sh)}px`;
  }

  function initDoors() {
    const overlay = $("doors-overlay");
    const snapContainer = $("snap-container");
    const openBtn = $("open-doors-btn");
    const replayBtn = $("replay-doors-btn");
    const audioBtn = $("audio-toggle-btn");
    const dotsNav = $("progress-dots");

    fitDoorStage();
    window.addEventListener("resize", fitDoorStage);

    openBtn.addEventListener("click", () => {
      overlay.classList.add("is-open");
      snapContainer.classList.remove("is-blurred");
      audioBtn.classList.remove("hidden");
      dotsNav.classList.remove("hidden");
      AudioEngine.start();
    });

    replayBtn.addEventListener("click", () => {
      window.scrollToSection(0);
      setTimeout(() => {
        fitDoorStage();
        snapContainer.classList.add("is-blurred");
        overlay.classList.remove("is-open");
      }, 300);
    });

    audioBtn.addEventListener("click", () => AudioEngine.toggle());

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        AudioEngine.pauseForBackground();
      } else {
        AudioEngine.resumeFromBackground();
      }
    });

    window.addEventListener("pagehide", () => AudioEngine.stop());
    window.addEventListener("beforeunload", () => AudioEngine.stop());
    window.addEventListener("blur", () => {
      if (document.hidden) {
        AudioEngine.pauseForBackground();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 4. SCROLL-SNAP NAVIGATION & INTERSECTION OBSERVER
  // --------------------------------------------------------------------------
  let feastMapInstance = null;

  function initScrollAndObservers() {
    const container = $("snap-container");
    const sections = Array.from(document.querySelectorAll(".snap-section"));
    const dotsNav = $("progress-dots");

    dotsNav.innerHTML = sections
      .map(
        (_, i) =>
          `<button type="button" class="progress-dot ${i === 0 ? "active" : ""}" aria-label="खण्ड ${i + 1}" data-target="${i}"></button>`
      )
      .join("");

    const dots = Array.from(dotsNav.querySelectorAll(".progress-dot"));
    languageListeners.push(() => {
      dots.forEach((dot, i) => dot.setAttribute("aria-label", `${T("खण्ड")} ${localDigits(i + 1)}`));
    });

    window.scrollToSection = (index) => {
      if (sections[index]) {
        sections[index].scrollIntoView({ behavior: "smooth" });
      }
    };

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        window.scrollToSection(Number(dot.dataset.target));
      });
    });

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.dataset.section);
            dots.forEach((d, i) => d.classList.toggle("active", i === idx));
            entry.target.querySelectorAll(".reveal-up").forEach((el) => {
              el.classList.add("is-visible");
            });
            if (entry.target.id === "sec-party" && feastMapInstance) {
              setTimeout(() => feastMapInstance.invalidateSize(), 120);
            }
          }
        });
      },
      { root: container, threshold: 0.45 }
    );

    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  // --------------------------------------------------------------------------
  // 5. PARTY PALACE LOCATION MAP (PAGE 3)
  // --------------------------------------------------------------------------
  function initFeastVenueMap() {
    const mapEl = $("feast-venue-map");
    const fallbackEl = $("feast-venue-map-fallback");
    const venueObj = cfg.feastVenue;
    if (!mapEl || !venueObj || !venueObj.coordinates) return;
    const { lat, lng } = venueObj.coordinates;

    if (typeof window.L === "undefined") {
      if (fallbackEl) fallbackEl.classList.remove("hidden");
      return;
    }

    try {
      const map = window.L.map(mapEl, {
        center: [lat, lng],
        zoom: 15,
        zoomControl: false,
        scrollWheelZoom: false,
        // On touch screens a one-finger swipe must scroll the page, not the map.
        dragging: !window.matchMedia("(pointer: coarse)").matches,
      });
      map.attributionControl.setPrefix(false);

      const tiles = window.L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          maxZoom: 18,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
        }
      );

      let tileErrorCount = 0;
      tiles.on("tileerror", () => {
        tileErrorCount += 1;
        if (tileErrorCount >= 2 && fallbackEl) {
          fallbackEl.classList.remove("hidden");
        }
      });

      tiles.addTo(map);

      const sdLogoPin = window.L.divIcon({
        className: "",
        html: `
          <div style="position:relative;width:52px;height:64px;filter:drop-shadow(0 6px 12px rgba(43,10,10,0.52));">
            <span class="map-pin-beacon"></span>
            <svg viewBox="0 0 52 62" width="52" height="62" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="pinGold" x1="6" y1="4" x2="46" y2="52" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#FFF0B5" />
                  <stop offset="50%" stop-color="#D4AF37" />
                  <stop offset="100%" stop-color="#8A6312" />
                </linearGradient>
                <linearGradient id="pinCrimson" x1="12" y1="4" x2="40" y2="56" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#A61717" />
                  <stop offset="55%" stop-color="#8B0000" />
                  <stop offset="100%" stop-color="#520000" />
                </linearGradient>
              </defs>
              <path d="M26 2 C13 2 3 12 3 24.5 C3 38.5 26 59 26 59 C26 59 49 38.5 49 24.5 C49 12 39 2 26 2 Z" fill="url(#pinCrimson)" stroke="url(#pinGold)" stroke-width="2.4" />
              <circle cx="26" cy="24" r="18" fill="#FFFDF8" stroke="url(#pinGold)" stroke-width="1.6" />
              <circle cx="26" cy="24" r="16.2" fill="none" stroke="rgba(139,0,0,0.18)" stroke-width="0.7" />
            </svg>
            <img
              src="assets/sdlogo.png"
              alt="S &amp; D Venue Pin"
              style="position:absolute;left:10px;top:8px;width:32px;height:32px;object-fit:contain;pointer-events:none;"
            />
          </div>`,
        iconSize: [52, 64],
        iconAnchor: [26, 60],
      });

      window.L.marker([lat, lng], { icon: sdLogoPin })
        .addTo(map)
        .bindPopup(() => `<strong>${escapeHTML(cfg.feastVenue.name)}</strong><br>${escapeHTML(cfg.feastVenue.address)}`);

      feastMapInstance = map;
      setTimeout(() => map.invalidateSize(), 150);
      window.addEventListener("resize", () => map.invalidateSize());
    } catch (_) {
      if (fallbackEl) fallbackEl.classList.remove("hidden");
    }
  }

  // --------------------------------------------------------------------------
  // 6. ADD TO CALENDAR (.ICS DOWNLOAD ON PAGE 4)
  // --------------------------------------------------------------------------
  function initCalendarDownload() {
    const btn = $("add-calendar-btn");
    if (!btn) return;

    const fmt = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => `\\${c}`);
    const MINUTE = 60 * 1000;
    const DAY = 24 * 60 * MINUTE;

    // Fixed UIDs let calendar apps recognise an entry that was saved before.
    const entry = ({ uid, start, end, title, location, description, isReminder }) => [
      "BEGIN:VEVENT",
      `UID:${uid}@newari-invite`,
      `DTSTAMP:${fmt(Date.now())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${esc(title)}`,
      ...(location ? [`LOCATION:${esc(location)}`] : []),
      `DESCRIPTION:${esc(description)}`,
      ...(isReminder
        ? [
            "TRANSP:TRANSPARENT",
            "BEGIN:VALARM",
            "ACTION:DISPLAY",
            `DESCRIPTION:${esc(title)}`,
            "TRIGGER:PT0S",
            "END:VALARM",
          ]
        : []),
      "END:VEVENT",
    ];

    // The event plus one short entry per reminder. Calendar apps often drop or limit
    // several alerts on one event, but separate entries always show up.
    const eventWithReminders = ({ key, day, title, location, description }) => {
      const start = new Date(day.isoStart).getTime();
      const end = day.isoEnd ? new Date(day.isoEnd).getTime() : start + 120 * MINUTE;
      const when = `${day.bikramSambat}, ${day.dayOfWeek} • ${day.time}`;
      const reminders = [
        ["2d", start - 2 * DAY, T("२ दिन बाँकी")],
        ["1d", start - DAY, T("१ दिन बाँकी")],
        ["leave", start - (day.leaveReminderMinutes || 60) * MINUTE, T("निस्कने समय भयो")],
      ].filter(([, at]) => at > Date.now());

      return [
        ...entry({ uid: key, start, end, title, location, description }),
        ...reminders.flatMap(([id, at, label]) =>
          entry({
            uid: `${key}-${id}`,
            start: at,
            end: at + 15 * MINUTE,
            title: `${label}: ${title}`,
            location,
            description: when,
            isReminder: true,
          })
        ),
      ];
    };

    btn.addEventListener("click", () => {
      const names = `${cfg.couple.groomFirstNameEn} & ${cfg.couple.brideFirstNameEn}`;
      const j = cfg.jantiDay;
      const v = cfg.feastVenue;

      const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Hindu Newari Wedding Invitation//NE",
        ...(j && j.isoStart
          ? eventWithReminders({
              key: "sushant-deepika-janti",
              day: j,
              title: `${T("शुभ जन्ती")} — ${names}`,
              location: j.place,
              description: `${j.bikramSambat}, ${j.dayOfWeek} • ${j.time}`,
            })
          : []),
        ...eventWithReminders({
          key: "sushant-deepika-party",
          day: cfg.feastDay,
          title: `${T("शुभ विवाह प्रीति भोज")} — ${names}`,
          location: `${v.name}, ${v.address}`,
          description: `${cfg.couple.invitationVerse} Directions: ${v.googleMapsUrl}`,
        }),
        "END:VCALENDAR",
      ].join("\r\n") + "\r\n";

      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${cfg.couple.groomFirstNameEn}-${cfg.couple.brideFirstNameEn}-${j ? "Janti-Party" : "Party"}.ics`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      // Give slower phones time to open the file before it is released.
      setTimeout(() => URL.revokeObjectURL(url), 60 * 1000);
    });
  }

  // --------------------------------------------------------------------------
  // 7. LIVE COUNTDOWN (PAGE 2 — COUNTING DOWN TO cfg.feastDay.isoStart)
  // --------------------------------------------------------------------------
  function updateTimers() {
    const now = Date.now();
    const feastTarget = new Date(cfg.feastDay.isoStart).getTime();
    const diff = feastTarget - now;

    if (diff <= 0) {
      $("cd-days").textContent = localDigits("00");
      $("cd-hours").textContent = localDigits("00");
      $("cd-mins").textContent = localDigits("00");
      $("cd-secs").textContent = localDigits("00");
      $("countdown-status").textContent = T("शुभ विवाह प्रीति भोजको हार्दिक स्वागतम्!");
    } else {
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);

      $("cd-days").textContent = localDigits(String(d).padStart(2, "0"));
      $("cd-hours").textContent = localDigits(String(h).padStart(2, "0"));
      $("cd-mins").textContent = localDigits(String(m).padStart(2, "0"));
      $("cd-secs").textContent = localDigits(String(s).padStart(2, "0"));
      $("countdown-status").textContent = T("{event} ({date}) सम्म बाँकी समय", { event: T("प्रीति भोज"), date: cfg.feastDay.bikramSambat });
    }

    $("feast-countdown-pill").textContent = `${cfg.feastVenue.name} • ${cfg.feastDay.time}`;
  }

  // --------------------------------------------------------------------------
  // 8. CONFETTI BURST (CRIMSON & GOLD)
  // --------------------------------------------------------------------------
  function launchConfetti() {
    const canvas = $("confetti-canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const colors = ["#8B0000", "#B22222", "#C59B27", "#D4AF37", "#FFE699"];
    const particles = Array.from({ length: 65 }, () => ({
      x: canvas.width / 2,
      y: canvas.height * 0.45,
      vx: (Math.random() - 0.5) * 9,
      vy: (Math.random() - 0.85) * 10,
      size: Math.random() * 5 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25,
      life: 1,
    }));

    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      particles.forEach((p) => {
        if (p.life <= 0) return;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.rot += p.vRot;
        p.life -= 0.013;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });

      if (alive) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    requestAnimationFrame(frame);
  }

  // --------------------------------------------------------------------------
  // 9. SHARE A MEMORY & MESSAGE WALL (PAGE 5 — GOOGLE DRIVE SYNC)
  // --------------------------------------------------------------------------
  const MEMORY_STORAGE_KEY = "newari_wedding_memories_v1";

  // 2048px on the longest side keeps uploads near 1 MB while still printing well.
  function compressImageFile(file, maxSide = 2048, quality = 0.85) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL("image/jpeg", quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function loadMemories() {
    try {
      return JSON.parse(localStorage.getItem(MEMORY_STORAGE_KEY) || "[]");
    } catch (_) {
      return [];
    }
  }

  function saveMemories(list) {
    try {
      localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (_) {
      return false;
    }
  }

  function initMemoryWall() {
    const form = $("memory-form");
    const fileInput = $("memory-photo-input");
    const thumb = $("memory-preview-thumb");
    const fileLabel = $("memory-file-label");
    const photoClearBtn = $("memory-photo-clear");
    const gallery = $("memory-gallery");
    const countEl = $("memory-count");
    const submitBtn = $("memory-submit-btn");
    const tabShare = $("memory-tab-share");
    const tabGallery = $("memory-tab-gallery");
    const panelShare = $("memory-panel-share");
    const panelGallery = $("memory-panel-gallery");
    const jumpGalleryBtn = $("memory-jump-gallery");
    const jumpShareBtn = $("memory-jump-share");
    const toastEl = $("memory-toast");

    let pendingImageDataUrl = "";
    let photoJob = 0; // increases with each photo choice, so late results are ignored
    let isPhotoLoading = false;
    let isSending = false;
    let failedEntry = null; // last entry that failed to send; its id is reused on retry
    let cloudMemories = [];
    const hasCloudSync = Boolean(cfg.memoryWall.uploadWebhookUrl && cfg.memoryWall.uploadWebhookUrl.startsWith("http"));

    function setActiveTab(tab) {
      const isShare = tab === "share";
      tabShare.classList.toggle("is-active", isShare);
      tabGallery.classList.toggle("is-active", !isShare);
      tabShare.setAttribute("aria-selected", String(isShare));
      tabGallery.setAttribute("aria-selected", String(!isShare));

      panelShare.classList.toggle("hidden", !isShare);
      panelShare.classList.toggle("flex", isShare);
      panelGallery.classList.toggle("hidden", isShare);
      panelGallery.classList.toggle("flex", !isShare);
    }

    // No sending while a photo is still being prepared, or while already sending.
    function updateFormLock() {
      submitBtn.disabled = isPhotoLoading || isSending;
      fileInput.disabled = isSending;
    }

    function clearSelectedPhoto() {
      photoJob += 1;
      isPhotoLoading = false;
      updateFormLock();
      pendingImageDataUrl = "";
      fileInput.value = "";
      thumb.src = "";
      thumb.classList.add("hidden");
      if (photoClearBtn) photoClearBtn.classList.add("hidden");
      fileLabel.textContent = T("फोटो छान्नुहोस्");
    }

    tabShare.addEventListener("click", () => setActiveTab("share"));
    tabGallery.addEventListener("click", () => setActiveTab("gallery"));
    if (jumpGalleryBtn) jumpGalleryBtn.addEventListener("click", () => setActiveTab("gallery"));
    if (jumpShareBtn) jumpShareBtn.addEventListener("click", () => setActiveTab("share"));
    if (photoClearBtn) photoClearBtn.addEventListener("click", clearSelectedPhoto);

    function getMergedMemories() {
      const localList = loadMemories();
      if (!cloudMemories.length) return localList;
      const seen = new Set(cloudMemories.map((m) => String(m.id)));
      return [...cloudMemories, ...localList.filter((m) => !seen.has(String(m.id)))];
    }

    async function fetchCloudMemories() {
      if (!hasCloudSync) return;
      try {
        const res = await fetch(cfg.memoryWall.uploadWebhookUrl);
        if (!res.ok) return;
        const data = await res.json();
        if (data && data.ok && Array.isArray(data.memories)) {
          cloudMemories = data.memories.map((m) => ({ ...m, isCloud: true }));
          renderGallery();
        }
      } catch (_) {}
    }

    function renderGallery() {
      const memories = getMergedMemories();
      countEl.textContent = localDigits(memories.length);

      if (memories.length === 0) {
        gallery.innerHTML = `
          <div class="memory-empty-card col-span-2 flex flex-col items-center justify-center rounded-2xl border border-goldBright/60 bg-ivoryLight px-5 py-8 text-center shadow-lg">
            <span class="flex h-11 w-11 items-center justify-center rounded-full border border-gold/60 bg-crimson/10 text-lg text-crimson">✦</span>
            <p class="font-newari-title mt-2.5 text-base text-crimson">${T("सजाइएका सम्झना र सन्देशहरू")}</p>
            <p class="font-devanagari mt-1 max-w-[240px] text-[11px] leading-relaxed text-charcoal/80">
              ${T("{names} का लागि पहिलो सम्झना फोटो वा शुभकामना सन्देश यहाँ राख्नुहोस्!", { names: coupleNames() })}
            </p>
            <button type="button" id="empty-share-cta" class="font-devanagari mt-3 rounded-full border border-goldBright bg-crimson px-5 py-2 text-[11px] font-semibold text-ivoryLight shadow transition hover:bg-crimsonBright">
              ${T("पहिलो सम्झना पठाउनुहोस्")}
            </button>
          </div>`;
        const emptyCta = $("empty-share-cta");
        if (emptyCta) emptyCta.addEventListener("click", () => setActiveTab("share"));
        return;
      }

      gallery.innerHTML = memories
        .map((m) => {
          // Cloud entries come from a public webhook: escape every field placed in markup.
          const safeId = escapeHTML(m.id);
          const safeImage = escapeHTML(m.image || "");
          const delBtn = m.isCloud
            ? ""
            : `<button
                type="button"
                data-del-id="${safeId}"
                title="${T("हटाउनुहोस्")}"
                class="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/65 text-[10px] text-white opacity-85 hover:bg-crimson"
              >×</button>`;

          if (m.image) {
            return `
            <div class="polaroid-card group relative overflow-hidden rounded-2xl border border-gold/70 bg-ivoryLight p-2 shadow-md">
              <div data-open-id="${safeId}" class="relative h-28 w-full cursor-pointer overflow-hidden rounded-xl bg-ivory">
                <img src="${safeImage}" alt="${escapeHTML(m.caption || m.author)}" class="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                <span class="font-devanagari absolute left-1.5 top-1.5 rounded-full bg-crimson/90 px-2 py-0.5 text-[8.5px] font-bold text-ivoryLight">${escapeHTML(T(m.memoryWith))}</span>
                ${delBtn}
              </div>
              ${m.caption ? `<p class="font-devanagari mt-1.5 truncate text-[10.5px] font-bold text-charcoal">${escapeHTML(m.caption)}</p>` : ""}
              <p class="font-devanagari mt-0.5 truncate text-[9.5px] font-semibold text-crimson">— ${escapeHTML(m.author)}</p>
            </div>`;
          }

          return `
          <div data-open-id="${safeId}" class="polaroid-card relative flex min-h-[126px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-gold/75 bg-gradient-to-b from-ivoryLight to-ivory p-3 shadow-md">
            <div>
              <div class="flex items-center justify-between gap-1">
                <span class="font-devanagari rounded-full bg-crimson/90 px-2 py-0.5 text-[8.5px] font-bold text-ivoryLight">${escapeHTML(T(m.memoryWith))}</span>
                <span class="font-display text-lg leading-none text-gold">“</span>
              </div>
              <p class="font-devanagari mt-2 line-clamp-3 text-[11px] leading-snug text-charcoal">${escapeHTML(m.caption)}</p>
            </div>
            <p class="font-devanagari mt-2 truncate border-t border-gold/30 pt-1.5 text-[9.5px] font-semibold text-crimson">— ${escapeHTML(m.author)}</p>
            ${delBtn}
          </div>`;
        })
        .join("");

      gallery.querySelectorAll("[data-open-id]").forEach((card) => {
        card.addEventListener("click", (ev) => {
          if (ev.target.closest("[data-del-id]")) return;
          const item = getMergedMemories().find((m) => String(m.id) === String(card.dataset.openId));
          if (!item) return;
          const lbImg = $("lightbox-img");
          if (item.image) {
            lbImg.src = item.image;
            lbImg.classList.remove("hidden");
          } else {
            lbImg.src = "";
            lbImg.classList.add("hidden");
          }
          $("lightbox-tag").textContent = T(item.memoryWith);
          $("lightbox-caption").textContent = item.caption || "";
          $("lightbox-author").textContent = `— ${item.author}`;
          $("memory-lightbox").classList.remove("hidden");
        });
      });

      gallery.querySelectorAll("[data-del-id]").forEach((btn) => {
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const id = btn.dataset.delId;
          const next = loadMemories().filter((item) => String(item.id) !== String(id));
          saveMemories(next);
          renderGallery();
        });
      });
    }

    const lightboxClose = $("lightbox-close");
    if (lightboxClose) {
      lightboxClose.addEventListener("click", () => $("memory-lightbox").classList.add("hidden"));
      $("memory-lightbox").addEventListener("click", (ev) => {
        if (ev.target.id === "memory-lightbox") $("memory-lightbox").classList.add("hidden");
      });
    }

    fileInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      clearSelectedPhoto();
      const job = photoJob;
      isPhotoLoading = true;
      updateFormLock();
      fileLabel.textContent = T("तस्बिर तयार हुँदैछ...");
      try {
        const dataUrl = await compressImageFile(file);
        if (job !== photoJob) return;
        pendingImageDataUrl = dataUrl;
        thumb.src = pendingImageDataUrl;
        thumb.classList.remove("hidden");
        if (photoClearBtn) photoClearBtn.classList.remove("hidden");
        fileLabel.textContent = file.name.slice(0, 22);
      } catch (_) {
        if (job === photoJob) fileLabel.textContent = T("फोटो लोड भएन — अर्को छान्नुहोस्");
      } finally {
        if (job === photoJob) {
          isPhotoLoading = false;
          updateFormLock();
        }
      }
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isPhotoLoading || isSending) return;
      const authorInput = $("memory-author");
      const errorEl = $("memory-error");
      const author = authorInput.value.trim();
      const caption = $("memory-caption").value.trim();
      const memoryWith = document.querySelector('input[name="memoryWith"]:checked')?.value || "दुवैजनासँग";

      if (errorEl) errorEl.classList.add("hidden");
      authorInput.classList.remove("border-crimson", "ring-1", "ring-crimson");

      if (!author) {
        if (errorEl) {
          errorEl.textContent = T("कृपया पहिले तपाईंको शुभ नाम लेख्नुहोस्!");
          errorEl.classList.remove("hidden");
        }
        authorInput.classList.add("border-crimson", "ring-1", "ring-crimson");
        authorInput.focus();
        return;
      }

      if (!pendingImageDataUrl && !caption) {
        if (errorEl) {
          errorEl.textContent = T("कृपया फोटो वा शुभकामना सन्देश लेख्नुहोस्!");
          errorEl.classList.remove("hidden");
        }
        $("memory-caption").focus();
        return;
      }

      const entry = {
        id: `m${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        author,
        caption,
        memoryWith,
        image: pendingImageDataUrl || "",
        createdAt: new Date().toISOString(),
      };
      // An unchanged retry keeps its id, so the script can skip an entry it already saved.
      if (
        failedEntry &&
        ["author", "caption", "memoryWith", "image"].every((key) => failedEntry[key] === entry[key])
      ) {
        entry.id = failedEntry.id;
      }

      const showSubmitError = (msg) => {
        isSending = false;
        updateFormLock();
        submitBtn.textContent = T("सम्झना / सन्देश पठाउनुहोस्");
        if (errorEl) {
          errorEl.textContent = msg;
          errorEl.classList.remove("hidden");
        }
      };

      isSending = true;
      updateFormLock();
      submitBtn.textContent = T("पठाउँदैछ...");

      let uploadedToDrive = false;
      let awaitingApproval = false;
      if (hasCloudSync) {
        try {
          const res = await fetch(cfg.memoryWall.uploadWebhookUrl, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(entry),
          });
          if (res.ok) {
            const result = await res.json();
            if (result && result.ok) {
              entry.isCloud = true;
              awaitingApproval = result.pending === true;
              // Until approval the Drive photo is private, so keep showing the local copy.
              if (result.imageUrl && !awaitingApproval) entry.image = result.imageUrl;
              // The sender sees their own entry now; others see it once approved.
              cloudMemories.unshift(entry);
              uploadedToDrive = true;
            }
          }
        } catch (_) {
          uploadedToDrive = false;
        }

        // Cloud is configured but the upload failed: keep the guest's entry in the
        // form and ask them to retry, rather than saving it only on this phone
        // where the couple would never see it.
        if (!uploadedToDrive) {
          failedEntry = entry;
          showSubmitError(T("माफ गर्नुहोस्, सम्झना पठाउन सकिएन। इन्टरनेट जाँच गरी फेरि थिच्नुहोस्।"));
          return;
        }
      } else {
        const list = loadMemories();
        list.unshift(entry);
        if (!saveMemories(list.slice(0, 18))) {
          showSubmitError(T("यो फोनमा ठाउँ पुगेन — सानो फोटो छान्नुहोस् वा सन्देश मात्र पठाउनुहोस्।"));
          return;
        }
      }

      failedEntry = null;
      isSending = false;
      form.reset();
      clearSelectedPhoto();
      submitBtn.textContent = T("सम्झना / सन्देश पठाउनुहोस्");

      renderGallery();
      setActiveTab("gallery");
      if (toastEl) {
        if (awaitingApproval) {
          toastEl.textContent = T("✓ धन्यवाद! परिवारले स्वीकृत गरेपछि तपाईंको सम्झना सबैले देख्नेछन्।");
        } else if (uploadedToDrive) {
          toastEl.textContent = T("✓ धन्यवाद! तपाईंको सम्झना सुरक्षित रूपमा पठाइयो।");
        } else {
          toastEl.textContent = T("✓ धन्यवाद! तपाईंको सम्झना यहाँ सजाइयो।");
        }
        toastEl.classList.remove("hidden");
        setTimeout(() => toastEl.classList.add("hidden"), 4500);
      }
      launchConfetti();
    });

    renderGallery();
    languageListeners.push(renderGallery);
    fetchCloudMemories();
  }

  // --------------------------------------------------------------------------
  // 10. PERSONALIZED JPEG INVITATION GENERATOR & MOBILE SAVE MODAL (PAGE 4)
  // --------------------------------------------------------------------------
  function initPersonalizedDownload() {
    const canvas = $("invite-card-canvas");
    const ctx = canvas.getContext("2d");
    const input = $("recipient-name-input");
    const downloadBtn = $("download-jpeg-btn");
    const statusEl = $("download-status");
    const typeGroup = $("recipient-type");
    const typeSelect = $("recipient-type-select");
    const selectedType = () => typeSelect.value;

    // "राजेश तुलाधर" + male -> "श्री राजेश तुलाधर". A title the guest typed is not doubled.
    const TITLES = { male: "श्री {name}", married: "श्रीमती {name}", unmarried: "सुश्री {name}", couple: "श्रीमान्/श्रीमती {name}" };
    const TYPED_TITLE = /^(?:(?:श्रीमती|श्रीमान्|सुश्री|श्री|shrimati|shreemati|srimati|shriman|sriman|sushree|sushri|shree|shri|mrs|miss|mr|ms)\.?(?:\s*[\/&]\s*|\s+(?:(?:तथा|र|and)\s+)?))+/i;
    const SAYS_FAMILY = /परिवार|family/i;
    function recipientLine(rawName) {
      const typed = rawName.trim();
      const type = selectedType();
      if (!typed || !type) return typed;
      const name = typed.replace(TYPED_TITLE, "");
      return T(TITLES[type], { name });
    }

    const portraitImg = new Image();
    let portraitLoaded = false;
    portraitImg.onload = () => {
      portraitLoaded = true;
      drawCard(input.value);
    };
    portraitImg.src = cfg.couple.portraitImage;

    function drawHairlineDivider(centerX, y, halfWidth) {
      const grad = ctx.createLinearGradient(centerX - halfWidth, y, centerX + halfWidth, y);
      grad.addColorStop(0, "rgba(197, 155, 39, 0)");
      grad.addColorStop(0.5, "rgba(197, 155, 39, 0.95)");
      grad.addColorStop(1, "rgba(197, 155, 39, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(centerX - halfWidth, y);
      ctx.lineTo(centerX + halfWidth, y);
      ctx.stroke();
    }

    // Draws centred text, stepping the size down until it fits the given width.
    function fitText(text, x, y, maxWidth, size, font) {
      let px = size;
      const [weight, family] = font;
      do {
        ctx.font = `${weight} ${px}px ${family}`;
        px -= 2;
      } while (ctx.measureText(text).width > maxWidth && px >= size * 0.55);
      ctx.fillText(text, x, y, maxWidth);
    }

    function archPath(cx, top, w, h) {
      const r = w / 2;
      ctx.beginPath();
      ctx.moveTo(cx - r, top + h);
      ctx.lineTo(cx - r, top + r);
      ctx.arc(cx, top + r, r, Math.PI, 0, false);
      ctx.lineTo(cx + r, top + h);
    }

    // Ivory lower panel whose top edge rises to a temple-arch point in the middle.
    function panelPath(W, inset) {
      const L = 62 + inset, R = W - 62 - inset, B = 1450 - inset;
      const side = 846 + inset, peak = 742 + inset * 1.3;
      ctx.beginPath();
      ctx.moveTo(L, side);
      ctx.bezierCurveTo(L + 230, side, W / 2 - 130, side - 26, W / 2, peak);
      ctx.bezierCurveTo(W / 2 + 130, side - 26, R - 230, side, R, side);
      ctx.lineTo(R, B - 24);
      ctx.quadraticCurveTo(R, B, R - 24, B);
      ctx.lineTo(L + 24, B);
      ctx.quadraticCurveTo(L, B, L, B - 24);
      ctx.closePath();
    }

    function drawPetalRing(cx, cy, count, inner, outer, halfWidth) {
      for (let k = 0; k < count; k += 1) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((k * Math.PI * 2) / count);
        ctx.beginPath();
        ctx.moveTo(0, -inner);
        ctx.quadraticCurveTo(-halfWidth, -(inner + outer) / 2, 0, -outer);
        ctx.quadraticCurveTo(halfWidth, -(inner + outer) / 2, 0, -inner);
        ctx.stroke();
        ctx.restore();
      }
    }

    function drawLine(x1, y1, x2, y2) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    function drawCard(rawRecipient) {
      const W = canvas.width;  // 1080
      const H = canvas.height; // 1512
      const mid = W / 2;
      const dc = cfg.downloadCard;
      const f = cfg.feastDay;
      const v = cfg.feastVenue;
      const typedName = recipientLine(rawRecipient || "");
      const isCouple = selectedType() === "couple"; // couple cards carry no family wording
      const suffix = isCouple ? "" : dc.recipientSuffix || "";
      const recipient = !typedName
        ? dc.defaultRecipient || T("आदरणीय अतिथि तथा परिवारजन")
        : suffix && !SAYS_FAMILY.test(typedName)
          ? `${typedName} ${suffix}`
          : typedName;

      const CRIMSON = "#8B0000";
      const GOLD = "#C59B27";
      const FOIL = "#E9C66B";
      const INK = "#2B1818";
      const BROWN = "#74551C";
      const TITLE = "'Martel', 'Noto Serif Devanagari', serif";
      const NAMES = "'Laila', 'Noto Serif Devanagari', serif";
      const BODY = "'Noto Serif Devanagari', serif";

      ctx.textAlign = "center";

      // Crimson ground with a gold lotus mandala behind the photo
      const ground = ctx.createRadialGradient(mid, 500, 80, mid, 640, 1050);
      ground.addColorStop(0, "#9C1212");
      ground.addColorStop(0.55, "#6F0606");
      ground.addColorStop(1, "#430202");
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      // Keep the mandala inside the border and clear of the heading
      ctx.beginPath();
      ctx.rect(38, 204, W - 76, H - 242);
      ctx.clip();
      ctx.strokeStyle = "rgba(233, 198, 107, 0.34)";
      ctx.lineWidth = 2;
      drawPetalRing(mid, 520, 28, 300, 420, 46);
      ctx.strokeStyle = "rgba(233, 198, 107, 0.2)";
      drawPetalRing(mid, 520, 28, 420, 560, 62);
      ctx.restore();

      // Double gold border
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 4;
      ctx.strokeRect(26, 26, W - 52, H - 52);
      ctx.strokeStyle = "rgba(233, 198, 107, 0.6)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(38, 38, W - 76, H - 76);

      // Heading
      ctx.fillStyle = FOIL;
      fitText(cfg.couple.auspiciousHeader, mid, 100, 600, 27, ["600", BODY]);
      ctx.fillStyle = "#FFF3CC";
      fitText((isCouple && dc.coupleTitle) || cfg.couple.ceremonyTitleDevanagari, mid, 168, W - 200, 52, ["800", TITLE]);

      // Couple photo in a gold arch
      const archW = 540;
      const archTop = 216;
      const archH = 640;
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = 36;
      ctx.shadowOffsetY = 10;
      archPath(mid, archTop, archW, archH);
      ctx.fillStyle = "#F3E9D8";
      ctx.fill();
      ctx.restore();
      if (portraitLoaded) {
        ctx.save();
        archPath(mid, archTop, archW, archH);
        ctx.clip();
        const scale = Math.max(archW / portraitImg.width, archH / portraitImg.height);
        const dw = portraitImg.width * scale;
        ctx.drawImage(portraitImg, mid - dw / 2, archTop, dw, portraitImg.height * scale);
        ctx.restore();
      }
      ctx.strokeStyle = FOIL;
      ctx.lineWidth = 7;
      archPath(mid, archTop, archW, archH);
      ctx.stroke();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 2;
      archPath(mid, archTop - 14, archW + 28, archH);
      ctx.stroke();

      // Ivory panel
      ctx.save();
      ctx.shadowColor = "rgba(30, 0, 0, 0.45)";
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = -4;
      panelPath(W, 0);
      ctx.fillStyle = "#FFFBF2";
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 4;
      panelPath(W, 0);
      ctx.stroke();
      ctx.strokeStyle = "rgba(139, 0, 0, 0.4)";
      ctx.lineWidth = 1.5;
      panelPath(W, 12);
      ctx.stroke();

      // Lotus on the point of the panel
      ctx.fillStyle = GOLD;
      [-0.95, -0.5, 0, 0.5, 0.95].forEach((angle) => {
        ctx.save();
        ctx.translate(mid, 812);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-9, -16, 0, -32);
        ctx.quadraticCurveTo(9, -16, 0, 0);
        ctx.fill();
        ctx.restore();
      });

      // Names
      const nameGrad = ctx.createLinearGradient(240, 840, 840, 910);
      nameGrad.addColorStop(0, "#6D0000");
      nameGrad.addColorStop(0.5, "#A61717");
      nameGrad.addColorStop(1, "#6D0000");
      ctx.fillStyle = nameGrad;
      fitText(`${cfg.couple.groomFirstName}  ${T("र")}  ${cfg.couple.brideFirstName}`, mid, 918, W - 260, 80, ["700", NAMES]);

      // Guest name on a gold rule, like a handwritten line
      ctx.fillStyle = BROWN;
      fitText((!isCouple && dc.headerLabel) || T("सादर निमन्त्रणा"), mid, 974, 700, 25, ["600", BODY]);
      ctx.fillStyle = INK;
      fitText(recipient, mid, 1031, W - 260, 50, ["700", BODY]);
      drawHairlineDivider(mid, 1054, 380);

      const words = (text) => text.split("•")[0].trim();

      if (cfg.jantiDay) {
        // Two events side by side
        const j = cfg.jantiDay;
        const drawEvent = (cx, ev) => {
          const colW = 410;
          ctx.fillStyle = CRIMSON;
          fitText(ev.label, cx, 1108, colW, 32, ["800", TITLE]);
          ctx.fillStyle = INK;
          fitText(ev.date, cx, 1168, colW, 48, ["800", TITLE]);
          ctx.fillStyle = BROWN;
          fitText(ev.day, cx, 1206, colW, 23, ["600", BODY]);
          ctx.fillStyle = CRIMSON;
          if (ev.time) fitText(ev.time, cx, 1248, colW, 28, ["700", BODY]);
          ctx.fillStyle = INK;
          if (ev.place) fitText(ev.place, cx, 1294, colW, 28, ["700", BODY]);
          ctx.fillStyle = BROWN;
          if (ev.sub) fitText(ev.sub, cx, 1328, colW, 23, ["500", BODY]);
        };
        const comma = (j.place || "").indexOf(",");
        drawEvent(306, {
          label: j.badge,
          date: j.bikramSambat,
          day: `${words(j.dayOfWeek)} • ${j.gregorianDate}`,
          time: j.time,
          place: comma > 0 ? j.place.slice(0, comma).trim() : j.place,
          sub: comma > 0 ? j.place.slice(comma + 1).trim() : "",
        });
        drawEvent(W - 306, {
          label: T("प्रीति भोज"),
          date: f.bikramSambat,
          day: `${words(f.dayOfWeek)} • ${f.gregorianDate}`,
          time: f.time,
          place: v.name,
          sub: v.address,
        });
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 2;
        drawLine(mid, 1084, mid, 1326);
      } else {
        // One event: weekday | large date | time
        const [dayNum, month, year] = f.bikramSambat.split(" ");
        ctx.fillStyle = CRIMSON;
        fitText(month, mid, 1100, 220, 32, ["700", BODY]);
        fitText(dayNum, mid, 1190, 220, 98, ["800", TITLE]);
        fitText(year, mid, 1248, 220, 30, ["700", BODY]);

        const timeWords = f.time.split(" ");
        const timeTail = timeWords.length > 2 ? timeWords.pop() : "";
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 2;
        [[264, words(f.dayOfWeek), f.gregorianDate], [W - 264, timeWords.join(" "), timeTail]].forEach(([cx, top, sub]) => {
          drawLine(cx - 140, 1118, cx + 140, 1118);
          drawLine(cx - 140, 1218, cx + 140, 1218);
          ctx.fillStyle = INK;
          fitText(top, cx, sub ? 1164 : 1180, 280, 36, ["700", BODY]);
          ctx.fillStyle = BROWN;
          if (sub) fitText(sub, cx, 1200, 280, 25, ["600", BODY]);
        });

        ctx.fillStyle = CRIMSON;
        fitText(v.name, mid, 1304, W - 260, 44, ["800", TITLE]);
        ctx.fillStyle = INK;
        fitText(v.address, mid, 1340, W - 260, 26, ["600", BODY]);
      }

      // Closing lines
      ctx.fillStyle = INK;
      fitText((!isCouple && dc.attendanceLine) || T("तपाईंको गरिमामय उपस्थितिको हार्दिक अपेक्षा गर्दछौं"), mid, 1386, W - 220, 24, ["600", BODY]);
      ctx.fillStyle = BROWN;
      fitText(dc.footerNote, mid, 1422, W - 220, 22, ["600", BODY]);
    }

    input.addEventListener("input", () => drawCard(input.value));
    typeGroup.addEventListener("change", () => {
      typeGroup.classList.remove("is-missing");
      $("recipient-suffix-hint").classList.toggle("hidden", selectedType() === "couple");
      statusEl.classList.add("hidden");
      drawCard(input.value);
    });
    languageListeners.push(() => {
      statusEl.classList.add("hidden");
      drawCard(input.value);
    });

    const cardModal = $("card-save-modal");
    const cardModalImg = $("card-modal-img");
    const cardModalClose = $("card-modal-close");
    const cardModalShare = $("card-modal-share");
    const cardModalDl = $("card-modal-dl");
    let currentBlobUrl = "";
    let currentFile = null;

    if (cardModalClose) {
      cardModalClose.addEventListener("click", () => cardModal.classList.add("hidden"));
      cardModal.addEventListener("click", (ev) => {
        if (ev.target.id === "card-save-modal") cardModal.classList.add("hidden");
      });
    }

    if (cardModalShare) {
      cardModalShare.addEventListener("click", async () => {
        if (!currentFile || !navigator.share) return;
        try {
          await navigator.share({
            files: [currentFile],
            title: `${cfg.couple.groomFirstNameEn} & ${cfg.couple.brideFirstNameEn} — Chulainimto`,
          });
        } catch (_) {}
      });
    }

    downloadBtn.addEventListener("click", () => {
      const rawName = input.value.trim();
      if (!selectedType()) {
        typeGroup.classList.add("is-missing");
        typeSelect.focus();
        statusEl.textContent = T("कृपया पहिले कसका लागि निमन्त्रणा हो छान्नुहोस्!");
        statusEl.classList.remove("hidden");
        return;
      }
      if (!rawName) {
        input.focus();
        statusEl.textContent = T("कृपया पहिले निमन्त्रित परिवारको नाम लेख्नुहोस्!");
        statusEl.classList.remove("hidden");
        return;
      }

      const slug = rawName.trim().replace(/\s+/g, "-").replace(/[\\/:*?"<>|]/g, "") || "Guest";
      const fileName = `${cfg.downloadCard.filePrefix}-${slug}.jpg`;

      try {
        drawCard(rawName);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              statusEl.textContent = T("कार्ड तयार गर्न सकिएन — कृपया पुनः प्रयास गर्नुहोस्।");
              statusEl.classList.remove("hidden");
              return;
            }

            if (currentBlobUrl) {
              URL.revokeObjectURL(currentBlobUrl);
            }
            currentBlobUrl = URL.createObjectURL(blob);
            currentFile = new File([blob], fileName, { type: "image/jpeg" });

            cardModalImg.src = currentBlobUrl;
            cardModalDl.href = currentBlobUrl;
            cardModalDl.download = fileName;

            const canNativeShare =
              typeof navigator.canShare === "function" &&
              navigator.canShare({ files: [currentFile] });
            if (canNativeShare) {
              cardModalShare.classList.remove("hidden");
            } else {
              cardModalShare.classList.add("hidden");
            }

            cardModal.classList.remove("hidden");

            const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
              (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
            if (!isIOS) {
              const a = document.createElement("a");
              a.href = currentBlobUrl;
              a.download = fileName;
              document.body.appendChild(a);
              a.click();
              a.remove();
            }

            statusEl.textContent = T(
              selectedType() === "couple"
                ? '"{name}" को नामसहित निमन्त्रणा कार्ड तयार भयो!'
                : '"{name}" परिवारको चुलैनिम्तो कार्ड तयार भयो!',
              { name: rawName }
            );
            statusEl.classList.remove("hidden");
            launchConfetti();
          },
          "image/jpeg",
          0.95
        );
      } catch (err) {
        statusEl.textContent = T("कार्ड डाउनलोड हुन सकेन — कृपया पुनः प्रयास गर्नुहोस्।");
        statusEl.classList.remove("hidden");
      }
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => drawCard(input.value));
      // Fonts load in the background; redraw the card whenever more of them arrive.
      if (document.fonts.addEventListener) {
        document.fonts.addEventListener("loadingdone", () => drawCard(input.value));
      }
    } else {
      drawCard(input.value);
    }
  }

  // --------------------------------------------------------------------------
  // 11. COPY PARTY ADDRESS & AMBIENT FALLING ROSE PETALS
  // --------------------------------------------------------------------------
  function initCopyAddress() {
    const btn = $("copy-feast-address-btn");
    if (!btn || !cfg.feastVenue) return;
    btn.addEventListener("click", async () => {
      const fullAddr = `${cfg.feastVenue.name}, ${cfg.feastVenue.address}`;
      try {
        await navigator.clipboard.writeText(fullAddr);
        btn.textContent = T("कपी भयो ✓");
      } catch (_) {
        btn.textContent = cfg.feastVenue.address;
      }
      setTimeout(() => {
        btn.textContent = T("ठेगाना कपी");
      }, 2200);
    });
  }

  function initAmbientPetals() {
    const canvas = $("ambient-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    function resize() {
      canvas.width = canvas.offsetWidth || 430;
      canvas.height = canvas.offsetHeight || 880;
    }
    resize();
    window.addEventListener("resize", resize);

    const petalPalette = [
      { base: "#9E1324", tip: "#C92A3E" },
      { base: "#B22222", tip: "#DF4E5A" },
      { base: "#8B0000", tip: "#B92B38" },
      { base: "#D4881C", tip: "#F2BC4B" },
    ];

    const petals = Array.from({ length: 11 }, (_, i) => {
      const palette = petalPalette[i % petalPalette.length];
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 4.5 + 5.5,
        vy: Math.random() * 0.48 + 0.28,
        vx: Math.random() * 0.26 - 0.13,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.018,
        swayPhase: Math.random() * Math.PI * 2,
        flutterPhase: Math.random() * Math.PI * 2,
        isBlossom: i % 5 === 0,
        colorBase: palette.base,
        colorTip: palette.tip,
        alpha: Math.random() * 0.24 + 0.22,
      };
    });

    function drawRosePetal(p) {
      const s = p.size;
      const grad = ctx.createLinearGradient(0, -s, 0, s);
      grad.addColorStop(0, p.colorTip);
      grad.addColorStop(1, p.colorBase);
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 0.95, s * 0.35, -s * 0.9, -s * 0.7, -s * 0.18, -s * 0.85);
      ctx.quadraticCurveTo(0, -s * 0.62, s * 0.18, -s * 0.85);
      ctx.bezierCurveTo(s * 0.9, -s * 0.7, s * 0.95, s * 0.35, 0, s);
      ctx.closePath();
      ctx.fill();
    }

    function drawMiniBlossom(p) {
      const s = p.size * 0.52;
      ctx.fillStyle = p.colorTip;
      for (let k = 0; k < 5; k += 1) {
        ctx.save();
        ctx.rotate((k * Math.PI * 2) / 5);
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.85, s * 0.45, s * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = "#FFE699";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      petals.forEach((p) => {
        p.y += p.vy;
        p.swayPhase += 0.016;
        p.flutterPhase += 0.028;
        p.rot += p.vRot;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.32;

        if (p.y > canvas.height + 16) {
          p.y = -16;
          p.x = Math.random() * canvas.width;
        }
        if (p.x > canvas.width + 16) p.x = -16;
        if (p.x < -16) p.x = canvas.width + 16;

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.55 + 0.45 * Math.cos(p.flutterPhase));
        if (p.isBlossom) {
          drawMiniBlossom(p);
        } else {
          drawRosePetal(p);
        }
        ctx.restore();
      });
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  // --------------------------------------------------------------------------
  // BOOTSTRAP
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    initDoors();
    initScrollAndObservers();
    initFeastVenueMap();
    initCopyAddress();
    initCalendarDownload();
    setInterval(updateTimers, 1000);
    initMemoryWall();
    initPersonalizedDownload();
    initLanguageSwitch();
    initAmbientPetals();
  });
})();
