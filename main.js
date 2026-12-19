const header = document.querySelector("[data-header]");
const menu = document.getElementById("mobile-menu");
const menuToggle = document.querySelector("[data-menu-toggle]");
const menuClose = document.querySelector("[data-menu-close]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------- Cinematic preloader ---------- */

const preloader = document.querySelector("[data-preloader]");

if (preloader) {
  const preloaderFill = preloader.querySelector("[data-preloader-fill]");
  const preloaderArc = preloader.querySelector("[data-preloader-arc]");
  const preloaderLogo = preloader.querySelector(".preloader-logo");
  const minDuration = reduceMotion ? 200 : 2800;
  const maxDuration = 4800;
  const exitDelay = reduceMotion ? 0 : 520;
  const exitFade = reduceMotion ? 0 : 720;
  const minimumBudget = Math.max(0, maxDuration - exitDelay - exitFade);
  let progress = 0;
  let pageLoaded = false;
  let sourcesSettled = false;
  let completionQueued = false;

  const elapsed = () => performance.now();

  const setProgress = (value) => {
    progress = Math.max(progress, Math.min(1, value));
    if (preloaderFill) preloaderFill.style.width = `${progress * 100}%`;
    if (preloaderArc) preloaderArc.style.strokeDashoffset = `${100 - progress * 100}`;
  };

  const revealPage = () => {
    preloader.classList.add("is-hidden");
    document.documentElement.classList.remove("is-loading");
    window.setTimeout(() => preloader.remove(), exitFade + 60);
  };

  const complete = () => {
    if (completionQueued) return;
    completionQueued = true;

    const wait = Math.max(0, minDuration - elapsed());
    window.setTimeout(() => {
      preloader.classList.add("is-complete");
      setProgress(1);
      window.setTimeout(revealPage, exitDelay);
    }, wait);
  };

  const maybeComplete = () => {
    if (!pageLoaded || !sourcesSettled) return;
    setProgress(0.88);
    complete();
  };

  const logoSettled = preloaderLogo && typeof preloaderLogo.decode === "function"
    ? preloaderLogo.decode().then(() => setProgress(0.32)).catch(() => {})
    : Promise.resolve();

  const fontsSettled = document.fonts && document.fonts.ready
    ? document.fonts.ready.then(() => setProgress(0.62)).catch(() => {})
    : Promise.resolve();

  let settledSignals = 0;
  const settleSource = () => {
    settledSignals += 1;
    if (settledSignals < 2) return;
    sourcesSettled = true;
    maybeComplete();
  };

  logoSettled.then(settleSource, settleSource);
  fontsSettled.then(settleSource, settleSource);

  if (document.readyState === "complete") {
    pageLoaded = true;
    maybeComplete();
  } else {
    window.addEventListener("load", () => {
      pageLoaded = true;
      maybeComplete();
    }, { once: true });
  }

  // Phase 03 begins on a gentle rhythm; readiness still controls the exit.
  window.setTimeout(
    () => preloader.classList.add("is-final"),
    Math.max(0, (reduceMotion ? 0 : 1900) - elapsed())
  );

  // Hard cap: the whole intro never exceeds five seconds.
  window.setTimeout(() => {
    pageLoaded = true;
    sourcesSettled = true;
    maybeComplete();
  }, Math.max(0, minimumBudget - elapsed()));

  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    preloader.classList.add("is-hidden");
    document.documentElement.classList.remove("is-loading");
  });
}

/* ---------- Scroll progress ---------- */

const progressBar = document.createElement("div");
progressBar.className = "scroll-progress";
progressBar.setAttribute("aria-hidden", "true");
document.body.append(progressBar);

function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  progressBar.style.transform = `scaleX(${ratio})`;
}

updateProgress();
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);

function updateHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
}

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

if (menu && menuToggle) {
  const openMenu = () => {
    menu.showModal();
    menuToggle.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("menu-open");
  };

  const closeMenu = () => {
    if (menu.open) menu.close();
  };

  menuToggle.addEventListener("click", openMenu);
  menuClose.addEventListener("click", closeMenu);

  menu.addEventListener("click", (event) => {
    if (event.target === menu) closeMenu();
  });

  menu.addEventListener("close", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("menu-open");
    menuToggle.focus();
  });

  menu.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;

    const focusable = menu.querySelectorAll("a[href], button:not([disabled])");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });
}

/* ---------- Active navigation ---------- */

const navLinks = Array.from(document.querySelectorAll('.desktop-nav a[href^="#"]'));
const navSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if (navSections.length && "IntersectionObserver" in window) {
  const setActive = (id) => {
    navLinks.forEach((link) => {
      const active = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
  );

  navSections.forEach((section) => navObserver.observe(section));
}

/* ---------- Reveal on scroll ---------- */

const revealItems = document.querySelectorAll("[data-reveal]");

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-in"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );

  revealItems.forEach((item) => observer.observe(item));
}

/* ---------- Brand story / sticky scroll sequence ---------- */

const brandFilm = document.querySelector("[data-brand-film]");

if (brandFilm) {
  const filmBand = brandFilm.closest(".brand-film");
  const filmSource = brandFilm.querySelector("source");
  const portraitFilm = window.matchMedia("(max-aspect-ratio: 1/1)");
  const storySection = filmBand.closest("[data-brand-story]");
  const storyStage = storySection
    ? storySection.querySelector(".brand-story-stage")
    : null;
  const scenes = storySection
    ? Array.from(storySection.querySelectorAll("[data-scene]"))
    : [];
  const sceneCount = storySection
    ? storySection.querySelector("[data-scene-count]")
    : null;
  const sceneTotal = storySection
    ? storySection.querySelector("[data-scene-total]")
    : null;

  let currentScene = -1;
  let tween = null;
  let tweenToken = 0;
  let currentStop = null;
  let prevScrollY = window.scrollY;
  let locked = false;
  let lastInputAt = -Infinity;
  let lockTimer = 0;
  let touch = null;
  let navActive = false;
  let navTimer = 0;
  const QUIET = 400;

  const setScene = (index) => {
    if (index === currentScene) return;
    currentScene = index;
    scenes.forEach((scene, i) => scene.classList.toggle("is-current", i === index));
    if (sceneCount) sceneCount.textContent = String(index + 1).padStart(2, "0");
  };

  const storyMetrics = () => {
    const rect = storySection.getBoundingClientRect();
    const stage = storyStage ? storyStage.offsetHeight : window.innerHeight;
    const span = rect.height - stage;
    const top = rect.top + window.scrollY;
    return { top, span, stage, end: top + span };
  };

  // one scroll gesture = one scene: one stop per scene start; the last
  // scene's stop doubles as the end of the sticky frame (releases the story)
  const storyStops = () => {
    const metrics = storyMetrics();
    const stops = scenes
      .slice(0, -1)
      .map((_, i) => metrics.top + (metrics.span * i) / scenes.length);
    stops.push(metrics.end);
    return { stops, metrics };
  };

  const inStory = () => {
    if (!storySection || !scenes.length) return false;
    const { top, end } = storyMetrics();
    return window.scrollY >= top - 1 && window.scrollY <= end + 1;
  };

  const nearestStop = (stops, y = window.scrollY) =>
    stops.reduce(
      (best, value, i) =>
        Math.abs(value - y) < Math.abs(stops[best] - y) ? i : best,
      0
    );

  const updateStory = () => {
    if (!storySection || !scenes.length) return;
    const { top, span } = storyMetrics();
    const progress = span > 0 ? Math.min(1, Math.max(0, (window.scrollY - top) / span)) : 0;
    // epsilon keeps pixel-snapped stop positions from flooring down a scene
    const sceneIndex = Math.floor(progress * scenes.length + 0.002);
    setScene(Math.min(scenes.length - 1, sceneIndex));
  };

  const rootStyle = document.documentElement.style;

  const jumpTo = (position) => {
    // "instant" overrides the stylesheet's smooth scroll for snap/restore jumps
    window.scrollTo({ top: position, left: 0, behavior: "instant" });
    prevScrollY = window.scrollY;
  };

  const tryRelease = () => {
    if (tween || touch) return;
    if (performance.now() - lastInputAt < QUIET) {
      clearTimeout(lockTimer);
      lockTimer = setTimeout(tryRelease, QUIET);
      return;
    }
    locked = false;
  };

  // keep one physical gesture to one scene: stay locked through the tween
  // and until the input goes quiet, so momentum / fast bursts stay swallowed
  const armLock = () => {
    locked = true;
    lastInputAt = performance.now();
    clearTimeout(lockTimer);
    lockTimer = setTimeout(tryRelease, QUIET);
  };

  const cancelTween = () => {
    if (!tween) return;
    tweenToken += 1;
    tween = null;
    rootStyle.scrollBehavior = "";
  };

  const tweenTo = (destination) => {
    if (reduceMotion || Math.abs(destination - window.scrollY) < 1) {
      jumpTo(destination);
      return;
    }
    const start = window.scrollY;
    const distance = destination - start;
    const duration = 650;
    const started = performance.now();
    const token = ++tweenToken;
    tween = true;
    rootStyle.scrollBehavior = "auto";

    const step = (now) => {
      if (token !== tweenToken) return;
      const t = Math.min(1, (now - started) / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, start + distance * eased);
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        window.scrollTo(0, destination);
        rootStyle.scrollBehavior = "";
        tween = null;
        prevScrollY = window.scrollY;
        updateStory();
        if (currentStop !== null) {
          setScene(Math.min(scenes.length - 1, currentStop));
        }
        tryRelease();
      }
    };
    requestAnimationFrame(step);
  };

  const dialogOpen = () =>
    document.querySelector("dialog[open]") !== null;

  // give the page back to native scrolling once a gesture leaves the story
  const exitStory = () => {
    currentStop = null;
    locked = false;
    lastInputAt = -Infinity;
    clearTimeout(lockTimer);
  };

  const commitExternalStep = (index, stops) => {
    currentStop = index;
    jumpTo(stops[index]);
    armLock();
    updateStory();
    setScene(Math.min(scenes.length - 1, index));
  };

  const endNav = () => {
    navActive = false;
    if (reduceMotion || !storySection) return;
    if (!inStory()) {
      currentStop = null;
      prevScrollY = window.scrollY;
      updateStory();
      return;
    }
    const { stops } = storyStops();
    const index = nearestStop(stops);
    currentStop = index;
    if (Math.abs(window.scrollY - stops[index]) > 2) jumpTo(stops[index]);
    updateStory();
    setScene(Math.min(scenes.length - 1, index));
  };

  // Native scrolls that are not our tween (scrollbar drag, script, resize,
  // browser restore) are treated as gestures too: one step, then hold the stop.
  const onStoryScroll = () => {
    if (!storySection || !scenes.length) return;
    if (reduceMotion) {
      updateStory();
      return;
    }
    const y = window.scrollY;

    if (navActive) {
      clearTimeout(navTimer);
      navTimer = setTimeout(endNav, 180);
      prevScrollY = y;
      updateStory();
      return;
    }

    if (tween) {
      prevScrollY = y;
      return;
    }

    const { stops, metrics } = storyStops();
    const { top, end } = metrics;
    const wasInside = prevScrollY >= top - 1 && prevScrollY <= end + 1;
    const isInside = y >= top - 1 && y <= end + 1;

    if (locked) {
      armLock();
      if (currentStop !== null) {
        const index = Math.min(currentStop, stops.length - 1);
        const target = stops[index];
        if (Math.abs(y - target) > 1) jumpTo(target);
        prevScrollY = window.scrollY;
        updateStory();
        setScene(Math.min(scenes.length - 1, index));
      }
      return;
    }

    if (!wasInside && !isInside) {
      currentStop = null;
      prevScrollY = y;
      updateStory();
      return;
    }

    if (!isInside) {
      const base = currentStop !== null ? currentStop : nearestStop(stops, prevScrollY);
      const direction = y > prevScrollY ? 1 : -1;
      const next = base + direction;
      if (next < 0 || next >= stops.length) {
        currentStop = null;
        prevScrollY = y;
        updateStory();
        return;
      }
      // dragged/moved past the boundary mid-story: hold at the next scene
      commitExternalStep(next, stops);
      return;
    }

    if (!wasInside) {
      const direction = y > prevScrollY ? 1 : -1;
      commitExternalStep(direction > 0 ? 0 : stops.length - 1, stops);
      return;
    }

    const atStop = stops.findIndex((stop) => Math.abs(y - stop) <= 2);
    if (atStop !== -1 && (currentStop === null || currentStop === atStop)) {
      currentStop = atStop;
      prevScrollY = y;
      updateStory();
      setScene(Math.min(scenes.length - 1, atStop));
      return;
    }

    const base = currentStop !== null ? currentStop : nearestStop(stops, prevScrollY);
    const direction = y > prevScrollY ? 1 : -1;
    const next = base + direction;
    if (next < 0 || next >= stops.length) {
      currentStop = null;
      prevScrollY = y;
      updateStory();
      return;
    }
    commitExternalStep(next, stops);
  };

  const onStoryResize = () => {
    if (reduceMotion) {
      updateStory();
      return;
    }
    if (navActive || tween) {
      updateStory();
      return;
    }
    if (currentStop !== null) {
      const { stops } = storyStops();
      const index = Math.min(currentStop, stops.length - 1);
      currentStop = index;
      jumpTo(stops[index]);
      updateStory();
      setScene(Math.min(scenes.length - 1, index));
      return;
    }
    if (!inStory()) currentStop = null;
    updateStory();
  };

  const onStoryWheel = (event) => {
    if (reduceMotion || navActive) return;
    if (event.ctrlKey || event.metaKey || dialogOpen()) return;
    if (Math.abs(event.deltaY) < 1 || !inStory()) return;

    const direction = event.deltaY > 0 ? 1 : -1;
    if (tween || locked) {
      event.preventDefault();
      armLock();
      return;
    }

    const { stops } = storyStops();
    if (currentStop === null) currentStop = nearestStop(stops);
    const next = currentStop + direction;
    if (next < 0 || next >= stops.length) {
      exitStory();
      return;
    }
    event.preventDefault();
    currentStop = next;
    armLock();
    tweenTo(stops[next]);
  };

  const onTouchStart = (event) => {
    touch = null;
    if (reduceMotion || navActive) return;
    if (event.touches.length !== 1 || dialogOpen() || !inStory()) return;
    touch = {
      y: event.touches[0].clientY,
      x: event.touches[0].clientX,
      done: false,
      pass: false,
    };
  };

  const onTouchMove = (event) => {
    if (reduceMotion || !touch) return;
    if (!inStory()) {
      touch = null;
      currentStop = null;
      locked = false;
      return;
    }
    if (touch.pass) return;
    if (tween || locked || touch.done) {
      event.preventDefault();
      armLock();
      return;
    }
    const point = event.touches[0];
    if (!point) return;
    const dy = touch.y - point.clientY;
    const dx = touch.x - point.clientX;
    if (Math.abs(dy) < 20 || Math.abs(dx) > Math.abs(dy)) {
      event.preventDefault();
      return;
    }
    const direction = dy > 0 ? 1 : -1;
    const { stops } = storyStops();
    if (currentStop === null) currentStop = nearestStop(stops);
    const next = currentStop + direction;
    if (next < 0 || next >= stops.length) {
      touch.pass = true;
      exitStory();
      return;
    }
    event.preventDefault();
    touch.done = true;
    currentStop = next;
    armLock();
    tweenTo(stops[next]);
  };

  const onTouchEnd = (event) => {
    if (event.touches && event.touches.length > 0) return;
    touch = null;
    lastInputAt = -Infinity;
    tryRelease();
  };

  const onStoryKeyDown = (event) => {
    if (reduceMotion || navActive || dialogOpen()) return;
    if (event.defaultPrevented || event.isComposing) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const key = event.key;
    const isHome = key === "Home";
    const isEnd = key === "End";
    let direction = 0;
    if (key === "ArrowDown" || key === "PageDown") direction = 1;
    else if (key === "ArrowUp" || key === "PageUp") direction = -1;
    else if (key === " " || key === "Spacebar") direction = event.shiftKey ? -1 : 1;
    else if (!isHome && !isEnd) return;

    if (!inStory()) return;
    const target = event.target;
    if (target && target.closest && target.closest("input, textarea, select, [contenteditable]")) return;

    if (isHome || isEnd) {
      if (event.repeat) {
        event.preventDefault();
        armLock();
        return;
      }
      if (tween || locked) {
        event.preventDefault();
        armLock();
        return;
      }
      const { stops } = storyStops();
      if (currentStop === null) currentStop = nearestStop(stops);
      const next = isHome ? 0 : stops.length - 1;
      event.preventDefault();
      if (next === currentStop && Math.abs(window.scrollY - stops[next]) <= 2) {
        armLock();
        return;
      }
      currentStop = next;
      armLock();
      jumpTo(stops[next]);
      updateStory();
      setScene(Math.min(scenes.length - 1, next));
      return;
    }

    if (tween || locked) {
      event.preventDefault();
      armLock();
      return;
    }

    const { stops } = storyStops();
    if (currentStop === null) currentStop = nearestStop(stops);
    const next = currentStop + direction;
    if (next < 0 || next >= stops.length) {
      exitStory();
      return;
    }
    event.preventDefault();
    if (event.repeat) {
      armLock();
      return;
    }
    currentStop = next;
    armLock();
    tweenTo(stops[next]);
  };

  const beginNav = (wait = 250) => {
    if (reduceMotion) return;
    cancelTween();
    navActive = true;
    currentStop = null;
    locked = false;
    lastInputAt = -Infinity;
    clearTimeout(lockTimer);
    clearTimeout(navTimer);
    navTimer = setTimeout(endNav, wait);
  };

  const onAnchorClick = (event) => {
    if (reduceMotion || event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = event.target;
    const link = target && target.closest ? target.closest('a[href^="#"]') : null;
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href || href.length < 2) return;
    const targetEl = document.getElementById(href.slice(1));
    if (!targetEl) return;
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const targetY = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - padding);
    beginNav(Math.abs(targetY - window.scrollY) <= 2 ? 250 : 1500);
  };

  const playFilm = () => {
    if (reduceMotion) return;
    brandFilm.play().catch(() => {});
  };

  const loadFilm = () => {
    if (filmSource.src) return;

    if (portraitFilm.matches) {
      filmSource.src = "assets/brand-film-vertical.mp4";
      brandFilm.poster = "assets/brand-film-vertical-poster.webp";
    } else {
      filmSource.src = "assets/brand-film.mp4";
    }

    brandFilm.load();
    playFilm();
  };

  if (sceneTotal) sceneTotal.textContent = String(scenes.length).padStart(2, "0");

  const initialHash = location.hash.length > 1;
  if (!reduceMotion && !initialHash && inStory()) {
    const { stops } = storyStops();
    const index = nearestStop(stops);
    currentStop = index;
    if (Math.abs(window.scrollY - stops[index]) > 2) jumpTo(stops[index]);
  }
  prevScrollY = window.scrollY;
  updateStory();

  window.addEventListener("scroll", onStoryScroll, { passive: true });
  window.addEventListener("resize", onStoryResize);
  window.addEventListener("wheel", onStoryWheel, { passive: false });
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("touchmove", onTouchMove, { passive: false });
  window.addEventListener("touchend", onTouchEnd, { passive: true });
  window.addEventListener("touchcancel", onTouchEnd, { passive: true });
  window.addEventListener("keydown", onStoryKeyDown);
  window.addEventListener("hashchange", () => beginNav(1500));
  window.addEventListener("popstate", () => beginNav(1500));
  document.addEventListener("click", onAnchorClick);
  if (initialHash) {
    const hashTarget = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (hashTarget) {
      const hashTargetY = () => {
        const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        return Math.max(0, hashTarget.getBoundingClientRect().top + window.scrollY - padding);
      };
      // hold story enforcement until the browser's own hash jump (or the
      // post-preloader fallback below) has landed on the target
      beginNav(Math.abs(hashTargetY() - window.scrollY) <= 2 ? 250 : 8000);
      const applyInitialHash = () => {
        if (Math.abs(hashTargetY() - window.scrollY) <= 2) return;
        beginNav(1000);
        hashTarget.scrollIntoView({ behavior: "instant", block: "start" });
      };
      if (document.documentElement.classList.contains("is-loading")) {
        // preloader locks scrolling while it is open; retry after it unlocks
        const unlockObserver = new MutationObserver(() => {
          if (!document.documentElement.classList.contains("is-loading")) {
            unlockObserver.disconnect();
            applyInitialHash();
          }
        });
        unlockObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["class"],
        });
      } else {
        applyInitialHash();
      }
    }
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", onStoryResize);
  }

  if ("IntersectionObserver" in window) {
    const filmObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            loadFilm();
            playFilm();
          } else if (!brandFilm.paused) {
            brandFilm.pause();
          }
        });
      },
      { threshold: 0.15 }
    );

    filmObserver.observe(brandFilm);
  } else {
    loadFilm();
  }

  brandFilm.addEventListener("click", () => {
    if (brandFilm.paused) {
      loadFilm();
      brandFilm.play().catch(() => {});
    } else {
      brandFilm.pause();
    }
  });
}

/* ---------- Product preview ---------- */

const previewData = {
  parka: {
    kicker: "Outerwear / 01",
    title: "Parka Jacket",
    desc: "Water-repellent parka jacket cut for the walk to the ground.",
    img: "assets/product-parka.webp",
    alt: "SKYBLUE black parka jacket photographed against a plain white background.",
    link: "https://www.tokopedia.com/skyblueco/skyblue-parka-jacket-outdor-waterrepellent-unisex-pria-wanita-1731637648199746758",
  },
  crewneck: {
    kicker: "Daily uniform / 02",
    title: "Metalpatch Crewneck",
    desc: "280 gsm baby terry crewneck with metalpatch detailing.",
    img: "assets/product-crewneck.webp",
    alt: "SKYBLUE navy crewneck sweatshirt photographed flat against a plain white background.",
    link: "https://www.tokopedia.com/skyblueco/skyblue-crewneck-polos-microlens-cvc-babyterry-unisex-pria-wanita-280gsm-dengan-saku-tangan-kiri-aksesori-microlens-rib-1736909933778076870-1736909984715867334",
  },
  hat: {
    kicker: "Off-pitch / 03",
    title: "Dusky Hat",
    desc: "Crinkle bucket hat with a 3D embroidered logo and adjustable fit.",
    img: "assets/product-hat.webp",
    alt: "Model wearing a SKYBLUE dusky bucket hat and black jacket against a plain white background.",
    link: "https://www.tokopedia.com/skyblueco/skyblue-dusky-hat-crinkle-unisex-with-3d-embroidery-logo-adjustable-sliding-topi-1732541041263805638",
  },
};

const preview = document.getElementById("product-preview");

if (preview) {
  const previewImg = document.getElementById("preview-img");
  const previewKicker = document.getElementById("preview-kicker");
  const previewTitle = document.getElementById("preview-title");
  const previewDesc = document.getElementById("preview-desc");
  const previewLink = document.getElementById("preview-link");
  let previewTrigger = null;

  document.querySelectorAll("[data-preview]").forEach((button) => {
    button.addEventListener("click", () => {
      const data = previewData[button.dataset.preview];
      if (!data) return;

      previewImg.src = data.img;
      previewImg.alt = data.alt;
      previewKicker.textContent = data.kicker;
      previewTitle.textContent = data.title;
      previewDesc.textContent = data.desc;
      previewLink.href = data.link;
      previewTrigger = button;

      preview.showModal();
      document.documentElement.classList.add("modal-open");
    });
  });

  preview.querySelector("[data-preview-close]").addEventListener("click", () => preview.close());

  preview.addEventListener("click", (event) => {
    if (event.target === preview) preview.close();
  });

  preview.addEventListener("close", () => {
    document.documentElement.classList.remove("modal-open");
    if (previewTrigger) previewTrigger.focus();
  });
}

/* ---------- Lookbook lightbox ---------- */

const gallery = document.querySelector("[data-gallery]");
const viewer = document.getElementById("lookbook-viewer");

if (gallery && viewer) {
  const items = Array.from(gallery.querySelectorAll("[data-full]"));
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCount = viewer.querySelector("[data-lightbox-count]");
  let current = 0;
  let lightboxTrigger = null;

  const showLook = (index) => {
    current = (index + items.length) % items.length;
    const item = items[current];
    lightboxImg.src = item.dataset.full;
    lightboxImg.alt = item.dataset.alt || "";
    lightboxCount.textContent = `${String(current + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
  };

  items.forEach((item, index) => {
    item.addEventListener("click", () => {
      lightboxTrigger = item;
      showLook(index);
      viewer.showModal();
      document.documentElement.classList.add("modal-open");
    });
  });

  viewer.querySelector("[data-lightbox-close]").addEventListener("click", () => viewer.close());
  viewer.querySelector("[data-lightbox-prev]").addEventListener("click", () => showLook(current - 1));
  viewer.querySelector("[data-lightbox-next]").addEventListener("click", () => showLook(current + 1));

  viewer.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showLook(current - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showLook(current + 1);
    }
  });

  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });

  viewer.addEventListener("close", () => {
    document.documentElement.classList.remove("modal-open");
    if (lightboxTrigger) lightboxTrigger.focus();
  });
}

/* ---------- Scroll parallax (opt-in via html[data-motion="parallax"]) ---------- */

const parallaxOn = document.documentElement.dataset.motion === "parallax";

if (parallaxOn && !reduceMotion) {
  const parallaxFrames = Array.from(document.querySelectorAll("[data-parallax]"))
    .map((frame) => {
      const image = frame.querySelector("img");
      if (!image) return null;
      const strength = Math.min(26, parseFloat(frame.dataset.parallax) || 20);
      return { frame, image, strength };
    })
    .filter(Boolean);

  if (parallaxFrames.length) {
    let ticking = false;
    let touchScale = window.matchMedia("(max-width: 720px)").matches ? 0.6 : 1;

    const updateParallax = () => {
      const vh = window.innerHeight;

      parallaxFrames.forEach(({ frame, image, strength }) => {
        const rect = frame.getBoundingClientRect();
        if (rect.bottom < -160 || rect.top > vh + 160) return;

        const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        const shift = Math.max(-strength, Math.min(strength, progress * strength * 2.4));

        // Keep enough overscan that the shifted image never exposes the frame edge.
        const overscan = (2 * strength + 8) / Math.max(rect.height, 1);
        image.style.setProperty("--parallax-scale", (1 + overscan).toFixed(4));
        image.style.setProperty("--parallax-y", `${(shift * touchScale).toFixed(1)}px`);
      });

      ticking = false;
    };

    const onParallaxScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateParallax);
    };

    window.addEventListener("scroll", onParallaxScroll, { passive: true });
    window.addEventListener("resize", () => {
      touchScale = window.matchMedia("(max-width: 720px)").matches ? 0.6 : 1;
      onParallaxScroll();
    });
    updateParallax();
  }
}

/* ---------- Selected pieces carousel ---------- */

const productCarousel = document.querySelector("[data-carousel]");

if (productCarousel) {
  const track = productCarousel.querySelector(".product-grid");
  const cards = track ? Array.from(track.children) : [];
  let shiftFrame = 0;

  // cards drift vertically with their horizontal distance from the carousel
  // centre, on top of the alternating CSS lift
  const applyShifts = () => {
    shiftFrame = 0;
    if (reduceMotion) return;
    const rect = productCarousel.getBoundingClientRect();
    const centre = rect.left + rect.width / 2;
    const amplitude = Math.max(8, Math.min(14, rect.width * 0.011));
    cards.forEach((card) => {
      const box = card.getBoundingClientRect();
      const distance = (box.left + box.width / 2 - centre) / (rect.width / 2);
      const shift = -Math.max(-1, Math.min(1, distance)) * amplitude;
      card.style.setProperty("--shift", `${shift.toFixed(2)}px`);
    });
  };

  const queueShifts = () => {
    if (shiftFrame) return;
    shiftFrame = requestAnimationFrame(applyShifts);
  };

  productCarousel.addEventListener("scroll", queueShifts, { passive: true });
  window.addEventListener("resize", queueShifts);
  applyShifts();

  productCarousel.addEventListener("dragstart", (event) => {
    event.preventDefault();
  });

  if (finePointer) {
    const dragThreshold = 4;
    let startX = 0;
    let startScroll = 0;
    let dragging = false;
    let moved = false;
    let suppressUntil = 0;

    productCarousel.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      dragging = true;
      moved = false;
      startX = event.clientX;
      startScroll = productCarousel.scrollLeft;
    });

    productCarousel.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const delta = event.clientX - startX;
      // capture only once a real drag starts, so plain clicks still reach the
      // card links instead of being retargeted to the carousel
      if (!moved && Math.abs(delta) > dragThreshold) {
        moved = true;
        productCarousel.classList.add("is-dragging");
        productCarousel.setPointerCapture(event.pointerId);
      }
      if (moved) productCarousel.scrollLeft = startScroll - delta;
    });

    const settle = () => {
      const box = productCarousel.getBoundingClientRect();
      const max = productCarousel.scrollWidth - productCarousel.clientWidth;
      const stops = cards
        .map((card) => card.getBoundingClientRect().left - box.left + productCarousel.scrollLeft)
        .concat(max);
      let target = productCarousel.scrollLeft;
      let nearest = Infinity;
      stops.forEach((stop) => {
        const distance = Math.abs(stop - productCarousel.scrollLeft);
        if (distance < nearest) {
          nearest = distance;
          target = stop;
        }
      });
      productCarousel.scrollTo({
        left: Math.max(0, Math.min(max, target)),
        behavior: reduceMotion ? "auto" : "smooth",
      });
    };

    const endDrag = (event) => {
      if (!dragging) return;
      dragging = false;
      productCarousel.classList.remove("is-dragging");
      if (productCarousel.hasPointerCapture(event.pointerId)) {
        productCarousel.releasePointerCapture(event.pointerId);
      }
      if (moved) {
        suppressUntil = performance.now() + 300;
        settle();
      }
    };

    productCarousel.addEventListener("pointerup", endDrag);
    productCarousel.addEventListener("pointercancel", endDrag);

    productCarousel.addEventListener(
      "click",
      (event) => {
        if (performance.now() > suppressUntil) return;
        suppressUntil = 0;
        event.preventDefault();
        event.stopPropagation();
      },
      true
    );
  }
}

/* ---------- Interactive tilt and magnetic controls ---------- */

if (!reduceMotion && finePointer) {
  const tiltTargets = document.querySelectorAll(".product-media");

  tiltTargets.forEach((target) => {
    target.setAttribute("data-tilt", "");
    const maxTilt = 2.6;

    target.addEventListener("pointermove", (event) => {
      const rect = target.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      target.style.setProperty("--tilt-x", `${(-y * maxTilt).toFixed(2)}deg`);
      target.style.setProperty("--tilt-y", `${(x * maxTilt).toFixed(2)}deg`);
      target.classList.add("is-tilting");
    });

    target.addEventListener("pointerleave", () => {
      target.classList.remove("is-tilting");
      target.style.setProperty("--tilt-x", "0deg");
      target.style.setProperty("--tilt-y", "0deg");
    });
  });

  document.querySelectorAll(".btn").forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      button.style.setProperty("--mx", `${(x * 6).toFixed(1)}px`);
      button.style.setProperty("--my", `${(y * 4).toFixed(1)}px`);
    });

    button.addEventListener("pointerleave", () => {
      button.style.setProperty("--mx", "0px");
      button.style.setProperty("--my", "0px");
    });
  });
}
