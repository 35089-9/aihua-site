(() => {
  "use strict";

  const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];
  const curriculum = window.AIHUA_CURRICULUM || { tracks: [], lessons: [] };
  const lessons = curriculum.lessons || [];

  /* -----------------------------------------------------------------------
     Shared progress · localStorage only, no account required
     ----------------------------------------------------------------------- */
  const STORAGE_KEY = "aihua.progress.v2";
  let completed = loadCompleted();

  function loadCompleted() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(raw)) return new Set();
      const valid = new Set(lessons.map((lesson) => lesson.slug));
      return new Set(raw.filter((slug) => typeof slug === "string" && valid.has(slug)));
    } catch {
      return new Set();
    }
  }

  function saveCompleted() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
    } catch {
      // Private browsing can block storage; progress still works for this page view.
    }
  }

  function nextLesson() {
    return lessons.find((lesson) => !completed.has(lesson.slug)) || null;
  }

  function updateProgressUI() {
    const doneCount = completed.size;
    const total = lessons.length;
    const next = nextLesson();

    qsa("[data-progress-count]").forEach((el) => { el.textContent = String(doneCount); });
    qsa("[data-progress-total]").forEach((el) => { el.textContent = String(total); });
    qsa("[data-progress-fill]").forEach((el) => {
      el.style.width = total ? `${(doneCount / total) * 100}%` : "0%";
    });
    qsa("[data-progress-pill]").forEach((el) => {
      el.textContent = doneCount === total && total > 0 ? `${total} of ${total} · all done` : `${doneCount} of ${total} done`;
      el.classList.toggle("is-done", doneCount === total && total > 0);
    });
    qsa("[data-continue-link]").forEach((link) => {
      link.href = next ? next.url : (doneCount === total && total > 0 ? "courses.html" : "lesson-01-pcb-vs-pcba.html");
    });
    qsa("[data-continue-label]").forEach((el) => {
      el.textContent = doneCount === 0
        ? "Start Lesson 01"
        : next
          ? `Continue Lesson ${String(next.n).padStart(2, "0")}`
          : "Review course";
    });
    qsa("[data-lesson-card]").forEach((card) => {
      const done = completed.has(card.dataset.lessonCard);
      card.classList.toggle("is-done", done);
      const doneLabel = card.querySelector("[data-done-label]");
      if (doneLabel) doneLabel.hidden = !done;
    });
    qsa("[data-track-progress]").forEach((el) => {
      const track = el.dataset.trackProgress;
      const trackLessons = lessons.filter((lesson) => lesson.track === track);
      const done = trackLessons.filter((lesson) => completed.has(lesson.slug)).length;
      el.textContent = `${done} / ${trackLessons.length} done`;
    });
    qsa("[data-complete-lesson]").forEach((button) => {
      const done = completed.has(button.dataset.completeLesson);
      button.setAttribute("aria-pressed", String(done));
      button.textContent = done ? "Completed — click to undo" : "Mark as complete";
    });
    const note = document.querySelector("[data-complete-note]");
    const currentButton = document.querySelector("[data-complete-lesson]");
    if (note && currentButton) {
      note.textContent = completed.has(currentButton.dataset.completeLesson)
        ? "Saved in this browser. Move on when you're ready."
        : "Saved only in this browser. No account needed.";
    }
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-complete-lesson]");
    if (!button) return;
    const slug = button.dataset.completeLesson;
    if (completed.has(slug)) completed.delete(slug);
    else completed.add(slug);
    saveCompleted();
    updateProgressUI();
  });

  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    completed = loadCompleted();
    updateProgressUI();
  });

  /* -----------------------------------------------------------------------
     Quick-check quiz on lesson pages
     ----------------------------------------------------------------------- */
  qsa(".check-card").forEach((card) => {
    if (card.dataset.quizReady === "true") return;
    card.dataset.quizReady = "true";
    const options = qsa(".check-option", card);
    const feedback = card.querySelector(".check-feedback");
    const successText = card.querySelector(".quiz-success")?.textContent || "";
    const retryText = card.querySelector(".quiz-retry")?.textContent || "";
    options.forEach((option) => {
      option.addEventListener("click", () => {
        if (card.classList.contains("is-solved")) return;
        if (option.dataset.option === card.dataset.answer) {
          option.classList.remove("is-wrong");
          option.classList.add("is-correct");
          card.classList.add("is-solved");
          options.forEach((button) => { button.disabled = true; });
          feedback.hidden = false;
          feedback.className = "check-feedback is-success";
          feedback.textContent = successText;
        } else {
          option.classList.add("is-wrong");
          option.disabled = true;
          feedback.hidden = false;
          feedback.className = "check-feedback is-retry";
          feedback.textContent = retryText;
        }
      });
    });
  });

  /* -----------------------------------------------------------------------
     Board lab on the homepage
     ----------------------------------------------------------------------- */
  const parts = {
    soc: { num: "01", name: "Main SoC", detail: "Allwinner A64 · the board's brain" },
    memory: { num: "02", name: "Memory chips", detail: "RAM · the board's short-term memory" },
    rj45: { num: "03", name: "RJ45 Ethernet", detail: "Wired networking · plug in a cable" },
    microsd: { num: "04", name: "MicroSD slot", detail: "Extra storage or a boot card" },
  };
  const pinButtons = qsa(".hpin[data-part]");
  const hudLabels = qsa(".hud-label[data-callout]");
  const hudStatus = document.querySelector(".hud-status");
  const hudReadout = document.getElementById("hud-readout");
  const hudCount = document.getElementById("hud-count");

  if (pinButtons.length && hudStatus && hudReadout && hudCount) {
    const defaultReadout = hudReadout.textContent;
    const defaultCount = hudCount.textContent;
    let activePart = null;

    pinButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.part;
        activePart = activePart === key ? null : key;
        pinButtons.forEach((pin) => pin.setAttribute("aria-pressed", String(pin.dataset.part === activePart)));
        hudLabels.forEach((label) => label.classList.toggle("is-active", label.dataset.callout === activePart));
        hudStatus.classList.toggle("is-active", activePart !== null);
        if (!activePart) {
          hudReadout.textContent = defaultReadout;
          hudCount.textContent = defaultCount;
          return;
        }
        const part = parts[activePart];
        hudReadout.textContent = `${part.num} · ${part.name.toUpperCase()} — ${part.detail}`;
        hudCount.textContent = `PIN ${part.num} / 04`;
      });
    });
  }

  /* -----------------------------------------------------------------------
     Board atlas filters
     ----------------------------------------------------------------------- */
  const atlasButtons = qsa(".filter-btn");
  const atlasCards = qsa(".atlas-card");
  const atlasCount = document.querySelector("[data-atlas-count]");
  const atlasEmpty = document.getElementById("atlas-empty");
  if (atlasButtons.length && atlasCards.length) {
    atlasButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.filter;
        atlasButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
        let shown = 0;
        atlasCards.forEach((card) => {
          const visible = filter === "all" || card.dataset.category === filter;
          card.hidden = !visible;
          if (visible) shown += 1;
        });
        if (atlasCount) atlasCount.textContent = `SHOWING ${shown} OF ${atlasCards.length} BOARDS`;
        if (atlasEmpty) atlasEmpty.hidden = shown !== 0;
      });
    });
  }

  /* -----------------------------------------------------------------------
     Glossary search
     ----------------------------------------------------------------------- */
  const glossarySearch = document.getElementById("glossary-search");
  if (glossarySearch) {
    const items = qsa(".glossary-item");
    const count = document.getElementById("glossary-count");
    const empty = document.getElementById("glossary-empty");
    const filterGlossary = () => {
      const query = glossarySearch.value.trim().toLowerCase();
      let shown = 0;
      items.forEach((item) => {
        const match = !query || item.dataset.search.includes(query);
        item.hidden = !match;
        if (match) shown += 1;
      });
      if (count) count.textContent = `SHOWING ${shown} OF ${items.length} TERMS`;
      if (empty) empty.hidden = shown !== 0;
    };
    glossarySearch.addEventListener("input", filterGlossary);
    filterGlossary();
  }

  /* -----------------------------------------------------------------------
     Header state + responsive HUD scaling
     ----------------------------------------------------------------------- */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const hudShell = document.getElementById("board");
  const hud = hudShell ? hudShell.querySelector(".hud") : null;
  if (hudShell && hud) {
    const mobileHudQuery = window.matchMedia("(max-width: 720px)");
    const fitHud = () => {
      if (mobileHudQuery.matches) {
        hud.style.transform = "";
        hudShell.style.height = "";
        return;
      }
      const scale = Math.min(1, hudShell.clientWidth / 748);
      hud.style.transform = `scale(${scale})`;
      hudShell.style.height = `${Math.ceil(760 * scale)}px`;
    };
    window.addEventListener("resize", fitHud, { passive: true });
    if (typeof mobileHudQuery.addEventListener === "function") {
      mobileHudQuery.addEventListener("change", fitHud);
    }
    updateProgressUI();
    fitHud();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHud);
  } else {
    updateProgressUI();
  }
})();
