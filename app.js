(() => {
  const videos = (window.VIDEOS || []).filter((v) => v && v.file);

  const FALLBACK_CAPTIONS = [
    "Certified wow.",
    "Eyebrows: fully deployed.",
    "A classic of the genre.",
    "Grandpa-approved (pending).",
    "Peak wow wow.",
    "Studied the master for years.",
    "Nailed it. Wow wow.",
    "A bold interpretation.",
  ];
  const TAPE = [
    "rgba(246,185,59,.75)",
    "rgba(43,179,163,.6)",
    "rgba(242,139,179,.7)",
    "rgba(110,193,228,.7)",
  ];
  const BURST_COLORS = ["#ef5a3c", "#2bb3a3", "#f6b93b", "#f28bb3", "#6ec1e4"];

  const $ = (id) => document.getElementById(id);
  const grid = $("grid");

  // ---------- Wow counter ----------
  const countEl = $("wow-count");
  let wowCount = Number(localStorage.getItem("wowCount") || 0);
  countEl.textContent = wowCount;
  function addWow() {
    wowCount += 1;
    localStorage.setItem("wowCount", wowCount);
    countEl.textContent = wowCount;
    countEl.classList.remove("bump");
    void countEl.offsetWidth;
    countEl.classList.add("bump");
  }

  // ---------- "wow" bursts ----------
  function burst(x, y, n = 6) {
    for (let i = 0; i < n; i++) {
      const el = document.createElement("div");
      el.className = "burst";
      el.textContent = Math.random() < 0.5 ? "wow" : "WOW";
      el.style.left = x + (Math.random() - 0.5) * 120 + "px";
      el.style.top = y + (Math.random() - 0.5) * 60 + "px";
      el.style.setProperty("--dx", (Math.random() - 0.5) * 160 + "px");
      el.style.setProperty("--r", (Math.random() - 0.5) * 40 + "deg");
      el.style.setProperty("--size", 1.4 + Math.random() * 1.8 + "rem");
      el.style.setProperty("--c", BURST_COLORS[i % BURST_COLORS.length]);
      el.style.animationDelay = i * 70 + "ms";
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1600 + i * 70);
    }
  }
  function burstFrom(el, n) {
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 3, n);
  }

  // Poking the big title letters makes them wow too.
  document.querySelectorAll(".title .word span").forEach((s) =>
    s.addEventListener("click", () => burstFrom(s, 3))
  );

  // ---------- Grid ----------
  const captionFor = (v, i) => v.caption || FALLBACK_CAPTIONS[i % FALLBACK_CAPTIONS.length];

  if (videos.length === 0) {
    grid.innerHTML = '<p class="empty">No wows yet! Add some videos to <code>raw/</code> and run <code>npm run videos</code>.</p>';
  }

  videos.forEach((v, i) => {
    const card = document.createElement("button");
    card.className = "card";
    card.style.setProperty("--tilt", (i % 2 ? 1 : -1) * (1 + (i * 7) % 3) + "deg");
    card.style.setProperty("--tape", TAPE[i % TAPE.length]);
    card.innerHTML = `
      <div class="thumb">
        <video muted playsinline preload="metadata" src="${v.file}#t=0.6"></video>
        <div class="play">▶</div>
      </div>
      <div class="name"></div>
      <div class="caption"></div>`;
    card.querySelector(".name").textContent = v.name || "Mystery Wow-er";
    card.querySelector(".caption").textContent = captionFor(v, i);
    card.setAttribute("aria-label", `Play ${v.name || "video"}`);

    // Silent preview on hover (desktop)
    const preview = card.querySelector("video");
    card.addEventListener("mouseenter", () => {
      preview.currentTime = 0;
      preview.play().catch(() => {});
    });
    card.addEventListener("mouseleave", () => {
      preview.pause();
      preview.currentTime = 0.6;
    });

    card.addEventListener("click", () => {
      burstFrom(card, 4);
      openPlayer([i], 0, false);
    });
    grid.appendChild(card);
  });

  // ---------- Player ----------
  const player = $("player");
  const pv = $("player-video");
  const endCard = $("player-end");
  let queue = [];
  let pos = 0;
  let marathon = false;

  function show(p) {
    pos = p;
    const v = videos[queue[pos]];
    endCard.hidden = true;
    pv.hidden = false;
    pv.src = v.file;
    pv.play().catch(() => {});
    $("player-name").textContent = v.name || "Mystery Wow-er";
    $("player-meta").textContent = marathon
      ? `Wow ${pos + 1} of ${queue.length}`
      : captionFor(v, queue[pos]);
    const multi = queue.length > 1;
    $("player-prev").style.visibility = multi && pos > 0 ? "visible" : "hidden";
    $("player-next").style.visibility = multi && pos < queue.length - 1 ? "visible" : "hidden";
  }

  function openPlayer(q, start, isMarathon) {
    queue = q;
    marathon = isMarathon;
    player.hidden = false;
    document.body.style.overflow = "hidden";
    show(start);
  }

  function closePlayer() {
    pv.pause();
    pv.removeAttribute("src");
    pv.load();
    player.hidden = true;
    document.body.style.overflow = "";
  }

  function showEnd() {
    pv.pause();
    endCard.hidden = false;
    $("player-name").textContent = "🎉";
    $("player-meta").textContent = "";
    $("player-prev").style.visibility = "hidden";
    $("player-next").style.visibility = "hidden";
    const f = document.querySelector(".player-frame");
    burstFrom(f, 10);
    setTimeout(() => burstFrom(f, 8), 500);
  }

  pv.addEventListener("ended", () => {
    addWow();
    burstFrom(pv, 5);
    if (pos < queue.length - 1) setTimeout(() => show(pos + 1), 450);
    else if (marathon) setTimeout(showEnd, 450);
  });
  pv.addEventListener("click", () => (pv.paused ? pv.play() : pv.pause()));

  $("player-next").addEventListener("click", () => pos < queue.length - 1 && show(pos + 1));
  $("player-prev").addEventListener("click", () => pos > 0 && show(pos - 1));
  $("player-close").addEventListener("click", closePlayer);
  $("player-again").addEventListener("click", () => show(0));
  player.addEventListener("click", (e) => e.target === player && closePlayer());
  document.addEventListener("keydown", (e) => {
    if (player.hidden) return;
    if (e.key === "Escape") closePlayer();
    if (e.key === "ArrowRight") $("player-next").click();
    if (e.key === "ArrowLeft") $("player-prev").click();
  });

  // ---------- Big buttons ----------
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  $("marathon").addEventListener("click", (e) => {
    if (!videos.length) return;
    burstFrom(e.currentTarget, 6);
    openPlayer(shuffle(videos.map((_, i) => i)), 0, true);
  });

  $("random").addEventListener("click", (e) => {
    if (!videos.length) return;
    burstFrom(e.currentTarget, 4);
    openPlayer([Math.floor(Math.random() * videos.length)], 0, false);
  });
})();
