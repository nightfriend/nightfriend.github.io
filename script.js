/* =========================
   Portfolio interactions
   ========================= */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function throttle(fn, wait = 80) {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= wait) {
      last = now;
      fn(...args);
    }
  };
}

/* -------------------------
   Header hide/show on scroll
   ------------------------- */
(() => {
  const header = $("#header");
  if (!header) return;

  let lastY = window.scrollY;

  const onScroll = () => {
    const y = window.scrollY;
    const goingDown = y > lastY;
    const nearTop = y < 80;

    if (goingDown && !nearTop) header.classList.add("header--hidden");
    else header.classList.remove("header--hidden");

    lastY = y;
  };

  window.addEventListener("scroll", throttle(onScroll, 60), { passive: true });
})();

/* -------------------------
   Sidebar + Drawer build
   ------------------------- */
(() => {
  const projects = $$("[data-project]");
  const sideList = $("#sideList");
  const drawerList = $("#drawerList");

  if (!projects.length) return;

  // Sidebar
  if (sideList) {
    sideList.innerHTML = "";
    projects.forEach((sec, idx) => {
      const n = idx + 1;
      const li = document.createElement("li");
      li.className = "side__item";
      li.innerHTML = `
        <span class="side__line" aria-hidden="true"></span>
        <a class="side__btn" href="#${sec.id}" data-side-link>${n}</a>
      `;
      sideList.appendChild(li);
    });
  }

  // Drawer list (mobile)
  if (drawerList) {
    drawerList.innerHTML = "";
    projects.forEach((sec, idx) => {
      const n = idx + 1;
      const title = $(".project__title", sec)?.textContent?.trim() || `Project ${n}`;
      const a = document.createElement("a");
      a.className = "drawer__link";
      a.href = `#${sec.id}`;
      a.innerHTML = `<span>${n}. ${title}</span><span class="drawer__badge">Go</span>`;
      drawerList.appendChild(a);
    });
  }

  // Scrollspy
  const sideLinks = $$("[data-side-link]");
  if (!sideLinks.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;

      const activeId = visible.target.id;
      sideLinks.forEach((a) => {
        a.classList.toggle("is-active", a.getAttribute("href") === `#${activeId}`);
      });
    },
    { threshold: [0.25, 0.5, 0.75] }
  );

  projects.forEach((sec) => io.observe(sec));
})();

/* -------------------------
   Drawer open/close (mobile)
   ------------------------- */
(() => {
  const drawer = $("#drawer");
  const openBtn = $("#openProjects");
  const closeBtn = $("#closeProjects");
  const backdrop = $("#drawerBackdrop");

  if (!drawer || !openBtn || !closeBtn || !backdrop) return;

  const open = () => {
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const close = () => {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  openBtn.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", close);

  $("#drawerList")?.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (a) close();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("is-open")) close();
  });
})();

/* -------------------------
   Footer year
   ------------------------- */
(() => {
  const y = $("#year");
  if (y) y.textContent = String(new Date().getFullYear());
})();

/* =========================
   Embers / Fireflies FX
   (full screen, bright, slow,
    different sizes, fade in/out,
    smooth trails, no dirty edges)
   ========================= */
(() => {
  const canvas = $("#fx");
  if (!canvas) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  let w = 0,
    h = 0,
    dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = Math.floor(window.innerWidth * dpr);
    h = canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
  }

  resize();
  window.addEventListener("resize", throttle(resize, 120), { passive: true });

  // Your accent
  const RED = { r: 188, g: 22, b: 24 };

  // More visible, but still tasteful
  const COUNT = Math.floor(Math.min(20, Math.max(150, window.innerWidth / 12)));

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function makeDot() {
    const isRed = Math.random() < 0.58;

    // MUCH slower movement
    const speed = rand(0.05, 0.20) * dpr;
    const angle = rand(0, Math.PI * 2);

    // Sizes: many small + few big “embers”
    const baseR =
      Math.random() < 0.12 ? rand(3.0, 6.2) : rand(0.9, 2.7);

    // Lifetime (fade in/out)
    const life = rand(200, 420);
    const t = rand(0, life);

    return {
      x: Math.random() * w,
      y: Math.random() * h,
      px: 0,
      py: 0,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed * 0.65,
      r: baseR * dpr,
      baseA: isRed ? rand(0.35, 0.75) : rand(0.20, 0.55),
      isRed,
      drift: rand(0.02, 0.08) * dpr,
      tw: rand(0.004, 0.012),
      life,
      t
    };
  }

  const dots = Array.from({ length: COUNT }, () => makeDot());

  function wrap(p) {
    const b = 70 * dpr;
    if (p.x < -b) p.x = w + b;
    if (p.x > w + b) p.x = -b;
    if (p.y < -b) p.y = h + b;
    if (p.y > h + b) p.y = -b;
  }

  function colRed(a) {
    return `rgba(${RED.r},${RED.g},${RED.b},${a})`;
  }

  function colWhite(a) {
    return `rgba(255,255,255,${a})`;
  }

  // Smooth scene overlay for trails:
  // draw a tiny transparent black layer (NOT heavy) to keep trails without dirty edges
  function fadeLayer() {
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(0,0,0,0.10)"; // controls trail length (smaller = longer trails)
    ctx.fillRect(0, 0, w, h);
  }

  function tick() {
    // Instead of clearRect (no trails), we fade slightly
    ctx.clearRect(0, 0, w, h);  

    for (const p of dots) {
      p.px = p.x;
      p.py = p.y;

      // lifecycle
      p.t += 1;
      const phase = p.t / p.life; // 0..1
      const fade = Math.sin(Math.min(1, phase) * Math.PI); // 0->1->0
      const alpha = p.baseA * fade;

      // respawn
      if (p.t >= p.life) {
        const np = makeDot();
        p.x = np.x; p.y = np.y;
        p.vx = np.vx; p.vy = np.vy;
        p.r = np.r; p.baseA = np.baseA;
        p.isRed = np.isRed; p.drift = np.drift;
        p.tw = np.tw; p.life = np.life; p.t = 0;
        continue;
      }

      // gentle drift (slow “alive” movement)
      p.vx += (Math.random() - 0.5) * p.drift;
      p.vy += (Math.random() - 0.5) * p.drift * 0.8;

      // clamp speed
      const maxV = 0.50 * dpr;
      p.vx = Math.max(-maxV, Math.min(maxV, p.vx));
      p.vy = Math.max(-maxV, Math.min(maxV, p.vy));

      p.x += p.vx;
      p.y += p.vy;

      wrap(p);

      // small twinkle (subtle)
      p.baseA += (Math.random() - 0.5) * p.tw;
      p.baseA = Math.max(p.isRed ? 0.30 : 0.18, Math.min(0.85, p.baseA));

      // TRAIL line

      // GLOW dot
      const radius = p.r * (p.isRed ? 10 : 7);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
      g.addColorStop(0, p.isRed ? colRed(alpha) : colWhite(alpha * 0.7));
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(tick);
  }

  // init background with transparent black once (prevents first-frame “flash”)
  ctx.fillStyle = "rgba(0,0,0,1)";
  ctx.fillRect(0, 0, w, h);
  requestAnimationFrame(tick);
})();


/* -------------------------
   Reveal on scroll
   ------------------------- */
(() => {
  const targets = document.querySelectorAll(".project, .hero__visual, .hero__copy");
  if (!targets.length) return;

  targets.forEach(el => el.classList.add("reveal"));

  const io = new IntersectionObserver((entries) => {
    for (const e of entries){
      if (e.isIntersecting) e.target.classList.add("is-visible");
    }
  }, { threshold: 0.15 });

  targets.forEach(el => io.observe(el));
})();

(() => {
  const header = document.getElementById("header");

  function headerOffset(){
    // если хедер скрыт — всё равно оставляем безопасный отступ
    const h = header ? header.getBoundingClientRect().height : 0;
    return Math.max(70, Math.round(h));
  }

  function scrollToId(id){
    const el = document.getElementById(id);
    if (!el) return;

    const y = el.getBoundingClientRect().top + window.scrollY - headerOffset();
    window.scrollTo({ top: y, behavior: "smooth" });

    // highlight
    el.classList.add("is-highlight");
    clearTimeout(el._hl);
    el._hl = setTimeout(() => el.classList.remove("is-highlight"), 700);
  }

  // перехватываем клики по якорям в сайдбаре, drawer и верхнем меню
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;

    const hash = a.getAttribute("href");
    if (!hash || hash.length < 2) return;

    const id = hash.slice(1);
    const target = document.getElementById(id);
    if (!target) return;

    e.preventDefault();
    scrollToId(id);

    // закрыть drawer если открыт
    const drawer = document.getElementById("drawer");
    if (drawer?.classList.contains("is-open")){
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }
  });
})();

(() => {
  // только на устройствах с мышью
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const shots = document.querySelectorAll(".shot");
  if (!shots.length) return;

  shots.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty("--mx", `${x}%`);
      card.style.setProperty("--my", `${y}%`);
    });
  });
})();

/* -------------------------
   Click-to-preview images
   ------------------------- */
(() => {
  const images = document.querySelectorAll(".shot img");
  if (!images.length) return;

  const preview = document.createElement("div");
  preview.className = "imgPreview";
  preview.innerHTML = "<img alt='Preview'>";
  document.body.appendChild(preview);

  const previewImg = preview.querySelector("img");

  images.forEach(img => {
    img.style.cursor = "zoom-in";

    img.addEventListener("click", () => {
      previewImg.src = img.src;
      preview.classList.add("is-open");
    });
  });

  preview.addEventListener("click", () => {
    preview.classList.remove("is-open");
  });
})();
