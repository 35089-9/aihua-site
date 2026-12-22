(() => {
  "use strict";

  const pad = (n) => String(n).padStart(2, "0");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* -----------------------------------------------------------------------
     Board lab · four parts on one real Allwinner A64 development board
     ----------------------------------------------------------------------- */
  const parts = {
    soc: {
      num: "01",
      name: "Main SoC",
      detail: "Allwinner A64 · the board's brain",
    },
    memory: {
      num: "02",
      name: "Memory chips",
      detail: "RAM · the board's short-term memory",
    },
    rj45: {
      num: "03",
      name: "RJ45 Ethernet",
      detail: "Wired networking · plug in a cable",
    },
    microsd: {
      num: "04",
      name: "MicroSD slot",
      detail: "Extra storage or a boot card",
    },
  };

  const pinButtons = [...document.querySelectorAll(".hpin[data-part]")];
  const hudLabels = [...document.querySelectorAll(".hud-label[data-callout]")];
  const hudStatus = document.querySelector(".hud-status");
  const hudReadout = document.getElementById("hud-readout");
  const hudCount = document.getElementById("hud-count");
  const defaultReadout = hudReadout.textContent;
  const defaultCount = hudCount.textContent;
  let activePart = null;

  function selectPart(key) {
    activePart = activePart === key ? null : key;
    pinButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.part === activePart));
    });
    hudLabels.forEach((label) => {
      label.classList.toggle("is-active", label.dataset.callout === activePart);
    });
    hudStatus.classList.toggle("is-active", activePart !== null);

    if (!activePart) {
      hudReadout.textContent = defaultReadout;
      hudCount.textContent = defaultCount;
      return;
    }
    const part = parts[activePart];
    hudReadout.textContent = `${part.num} · ${part.name.toUpperCase()} — ${part.detail}`;
    hudCount.textContent = `PIN ${part.num} / 04`;
  }

  pinButtons.forEach((button) => {
    button.addEventListener("click", () => selectPart(button.dataset.part));
  });

  /* -----------------------------------------------------------------------
     Six micro-lessons · dialog, check-offs, local progress
     ----------------------------------------------------------------------- */
  const lessons = [
    {
      id: 1,
      time: "4 MIN",
      accent: "#4BE3A3",
      title: "First things first: PCB is not PCBA",
      summary: "A board has two names in the factory. Before any parts are mounted, it is a PCB — a bare printed circuit board. Once chips, resistors, capacitors and connectors are placed and soldered on, it becomes a PCBA: a printed circuit board assembly. Picture a house: PCB is the empty shell; PCBA is the furnished home.",
      points: [
        "PCB: traces, pads, solder mask and silkscreen — but no mounted parts yet.",
        "PCBA: the completed assembly, with components placed and soldered on.",
        "In casual conversation, people call both “the board”. Use context to tell them apart.",
      ],
    },
    {
      id: 2,
      time: "6 MIN",
      accent: "#FF9F43",
      title: "Know your board: meet the A64 dev board",
      summary: "When you pick up a board, skip the tiny print at first. Find four big characters: the main chip, memory, ports and power. On this Allwinner A64 development board, the big chip marked A64 is the SoC. The two SEC chips to its lower right are memory. The metal cage on the left is an Ethernet port; the round coin-cell holder near the top keeps time when power is gone.",
      points: [
        "Main SoC: the board's brain — it runs the system and does the computing.",
        "Memory chips: fast temporary storage for whatever the system is using right now.",
        "Start with the big parts: chip, memory, ports, power. Then zoom in on the tiny ones.",
      ],
    },
    {
      id: 3,
      time: "5 MIN",
      accent: "#4BE3A3",
      title: "A PCB is born: from design files to bare board",
      summary: "A designer draws the traces and component positions on a computer, then exports the files a factory needs. Before production, engineers run DFM checks to catch designs that would be hard to manufacture. Next comes fabrication: cutting, drilling, plating, imaging, etching, solder mask, legend and surface finish. At the end, a bare PCB is ready.",
      points: [
        "Design files tell the factory where traces run, where pads sit and which parts go where.",
        "DFM is a pre-flight check for manufacturability — fix issues before spending money on boards.",
        "The green coating is solder mask. The exposed silver areas are usually pads waiting for solder.",
      ],
    },
    {
      id: 4,
      time: "8 MIN",
      accent: "#FF9F43",
      title: "From PCB to PCBA: the SMT main line",
      summary: "A bare board doesn't grow components by itself. In the most common process, SMT, solder paste is printed onto the pads, pick-and-place machines set each component on top, and a reflow oven melts the paste so it cools into solid joints. Boards with through-hole parts may go on to insertion, wave or selective soldering.",
      points: [
        "The SMT main line: print solder paste, place components, reflow.",
        "Direction matters: a chip placed backwards can stop the board from working.",
        "Reflow follows a temperature profile — heat up, soak, reflow, cool down — to form reliable joints.",
      ],
    },
    {
      id: 5,
      time: "7 MIN",
      accent: "#4BE3A3",
      title: "Play inspector: what can go wrong?",
      summary: "Boards can pick up problems during assembly: too little paste, solder bridges, shifted or missing parts, reversed polarity. Inspection starts early. SPI checks paste after printing, AOI cameras check the surface after reflow, X-ray looks through packages at hidden joints, and electrical and functional tests confirm the board actually works.",
      points: [
        "SPI checks solder paste volume and alignment — and catches bridges before parts are placed.",
        "AOI uses cameras to find visible issues like missing or shifted parts, bridges and insufficient solder.",
        "X-ray sees through BGAs and other packages to inspect joints you cannot see from outside.",
        "Looks aren't everything: ICT and FCT test connections and board function.",
      ],
    },
    {
      id: 6,
      time: "5 MIN",
      accent: "#FF9F43",
      title: "Boards at work: why context matters",
      summary: "All boards are not designed for the same life. Industrial control boards care about heat, vibration, long-term reliability and isolation. Telecom and IoT boards care about radio layout, impedance control, power draw and size. Consumer electronics care about thinness, cost and how fast they can be made in volume. There is no “best board” — only the best fit for a job.",
      points: [
        "Industrial control: wide temperature range, noise immunity and years of reliable service.",
        "Communication and IoT: impedance control, RF layout and antenna keep-out zones matter.",
        "Consumer electronics: miniaturization, low cost and mass-production yield drive decisions.",
        "When you see a new board, ask first: where will it have to work?",
      ],
    },
  ];

  const STORAGE_KEY = "aihua.progress.v1";
  const lessonButtons = [...document.querySelectorAll(".node[data-lesson]")];
  const progressLabel = document.getElementById("progress-label");
  const dialog = document.getElementById("lesson-dialog");
  const dialogEyebrow = document.getElementById("dialog-eyebrow");
  const dialogStep = document.getElementById("dialog-step");
  const dialogTitle = document.getElementById("lesson-dialog-title");
  const dialogSummary = document.getElementById("dialog-summary");
  const dialogPoints = document.getElementById("dialog-points");
  const dialogComplete = document.getElementById("dialog-complete");
  const dialogClose = document.getElementById("dialog-close");
  const dialogLater = document.getElementById("dialog-later");
  const dialogBody = dialog.querySelector(".dialog-body");
  const toast = document.getElementById("toast");
  let activeLessonId = null;
  let completed = loadCompleted();
  let toastTimer = 0;

  function loadCompleted() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(raw)) return new Set();
      return new Set(raw.filter((id) => Number.isInteger(id) && id >= 1 && id <= lessons.length));
    } catch {
      return new Set();
    }
  }

  function saveCompleted() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed].sort((a, b) => a - b)));
    } catch {
      // Storage may be blocked in private contexts; the current page still works.
    }
  }

  function getNextLessonId() {
    const next = lessons.find((lesson) => !completed.has(lesson.id));
    return next ? next.id : null;
  }

  function updateProgressUI() {
    const doneCount = completed.size;
    const allDone = doneCount === lessons.length;
    const nextId = getNextLessonId();
    const heroLabel = allDone
      ? "Review the lessons"
      : doneCount === 0
        ? "Start Lesson 01"
        : `Continue Lesson ${pad(nextId)}`;
    const headerLong = allDone
      ? "Review lessons"
      : doneCount === 0
        ? "Start Lesson 01"
        : `Continue Lesson ${pad(nextId)}`;
    const headerShort = allDone ? "Review" : doneCount === 0 ? "Start" : "Next";

    progressLabel.textContent = allDone ? "6 of 6 · all done" : `${doneCount} of 6 done`;
    progressLabel.classList.toggle("is-done", allDone);
    document.querySelectorAll("[data-start-label]").forEach((label) => {
      label.textContent = heroLabel;
    });
    document.querySelectorAll("[data-header-long]").forEach((label) => {
      label.textContent = headerLong;
    });
    document.querySelectorAll("[data-header-short]").forEach((label) => {
      label.textContent = headerShort;
    });
    lessonButtons.forEach((button) => {
      const id = Number(button.dataset.lesson);
      const isDone = completed.has(id);
      button.classList.toggle("is-done", isDone);
      button.classList.toggle("is-current", nextId === id);
      const status = button.querySelector(".node-status");
      if (status) status.textContent = isDone ? ", completed" : nextId === id ? ", next lesson" : "";
    });
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
  }

  function setDialogButton() {
    const lesson = lessons.find((item) => item.id === activeLessonId);
    if (!lesson) return;
    const next = lessons.find((item) => item.id === lesson.id + 1);
    const isDone = completed.has(lesson.id);
    let html = "";
    if (!isDone) {
      html = next
        ? 'Mark as done &amp; continue <span aria-hidden="true">→</span>'
        : 'Mark as done &amp; finish <span aria-hidden="true">✓</span>';
    } else {
      html = next
        ? 'Next lesson <span aria-hidden="true">→</span>'
        : 'Back to lessons <span aria-hidden="true">↑</span>';
    }
    dialogComplete.innerHTML = html;
  }

  function openLesson(id) {
    const lesson = lessons.find((item) => item.id === id);
    if (!lesson || !dialog) return;
    activeLessonId = id;
    dialog.style.setProperty("--lesson-accent", lesson.accent);
    dialogEyebrow.textContent = `LESSON ${pad(lesson.id)} / ${lesson.time}`;
    dialogStep.textContent = `${pad(lesson.id)} / ${pad(lessons.length)}`;
    dialogTitle.textContent = lesson.title;
    dialogSummary.textContent = lesson.summary;
    dialogPoints.replaceChildren(
      ...lesson.points.map((point) => {
        const li = document.createElement("li");
        li.textContent = point;
        return li;
      })
    );
    setDialogButton();
    dialogBody.scrollTop = 0;
    if (!dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    }
    document.body.classList.add("modal-open");
  }

  function closeLessonDialog() {
    if (!dialog) return;
    if (dialog.open && typeof dialog.close === "function") dialog.close();
    else {
      dialog.removeAttribute("open");
      handleDialogClosed();
    }
  }

  function handleDialogClosed() {
    document.body.classList.remove("modal-open");
    activeLessonId = null;
  }

  function goToLessons() {
    document.getElementById("lessons").scrollIntoView({
      behavior: reduceMotion.matches ? "auto" : "smooth",
      block: "start",
    });
    const title = document.getElementById("route-title");
    if (title) {
      title.setAttribute("tabindex", "-1");
      title.focus({ preventScroll: true });
    }
  }

  function openNextLesson() {
    const nextId = getNextLessonId();
    openLesson(nextId === null ? lessons[0].id : nextId);
  }

  document.querySelectorAll("[data-open-next]").forEach((button) => {
    button.addEventListener("click", openNextLesson);
  });
  lessonButtons.forEach((button) => {
    button.addEventListener("click", () => openLesson(Number(button.dataset.lesson)));
  });
  dialogClose.addEventListener("click", closeLessonDialog);
  dialogLater.addEventListener("click", closeLessonDialog);
  dialog.addEventListener("close", handleDialogClosed);
  dialog.addEventListener("cancel", () => {
    document.body.classList.remove("modal-open");
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeLessonDialog();
  });

  dialogComplete.addEventListener("click", () => {
    if (activeLessonId === null) return;
    const lesson = lessons.find((item) => item.id === activeLessonId);
    if (!lesson) return;
    const next = lessons.find((item) => item.id === lesson.id + 1);

    if (!completed.has(lesson.id)) {
      completed.add(lesson.id);
      saveCompleted();
      updateProgressUI();
      if (next) {
        openLesson(next.id);
      } else {
        closeLessonDialog();
        showToast("All six lessons done — nice work!");
        goToLessons();
      }
      return;
    }

    if (next) {
      openLesson(next.id);
    } else {
      closeLessonDialog();
      goToLessons();
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    completed = loadCompleted();
    updateProgressUI();
    if (activeLessonId !== null) setDialogButton();
  });

  /* -----------------------------------------------------------------------
     Header state + responsive HUD scaling
     ----------------------------------------------------------------------- */
  const header = document.querySelector(".site-header");
  const hudShell = document.getElementById("board");
  const hud = hudShell.querySelector(".hud");
  const mobileHudQuery = window.matchMedia("(max-width: 720px)");

  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  function fitHud() {
    if (mobileHudQuery.matches) {
      hud.style.transform = "";
      hudShell.style.height = "";
      return;
    }
    const available = hudShell.clientWidth;
    const scale = Math.min(1, available / 748);
    hud.style.transform = `scale(${scale})`;
    hudShell.style.height = `${Math.ceil(760 * scale)}px`;
  }

  window.addEventListener("resize", fitHud, { passive: true });
  if (typeof mobileHudQuery.addEventListener === "function") {
    mobileHudQuery.addEventListener("change", fitHud);
  }

  /* -----------------------------------------------------------------------
     Boot
     ----------------------------------------------------------------------- */
  updateProgressUI();
  onScroll();
  fitHud();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHud);
})();
