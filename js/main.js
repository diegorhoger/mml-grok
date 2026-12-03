/* ============================================================
   MEMENTO MORI LABS — Phase 01
   Continuous scroll transitions · floating object motion
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  // Register ScrollTrigger
  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    initScrollExperience();
  }

  initLifetimeGrid();
  initProgress();
  initNavHighlight();
  initPointerParallax();
});

/* ---------- Lifetime grid (illustrative ~80 years) ---------- */
function initLifetimeGrid() {
  const grid = document.getElementById("lifetimeGrid");
  if (!grid) return;

  const TOTAL_WEEKS = 52 * 80; // illustrative horizon
  const ELAPSED = 1827; // matches the design example

  const fragment = document.createDocumentFragment();
  for (let i = 0; i < TOTAL_WEEKS; i++) {
    const cell = document.createElement("span");
    if (i < ELAPSED) cell.classList.add("elapsed");
    fragment.appendChild(cell);
  }
  grid.appendChild(fragment);
}

/* ---------- Progress bar ---------- */
function initProgress() {
  const bar = document.getElementById("progress");
  if (!bar) return;

  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = `${progress}%`;
  }, { passive: true });
}

/* ---------- Nav active state ---------- */
function initNavHighlight() {
  const sections = document.querySelectorAll(".scene[id]");
  const links = document.querySelectorAll(".nav-links a");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          links.forEach((link) => {
            link.style.color = link.getAttribute("href") === `#${id}` ? "var(--carbon)" : "";
          });
        }
      });
    },
    { rootMargin: "-40% 0px -40% 0px", threshold: 0 }
  );

  sections.forEach((s) => observer.observe(s));
}

/* ---------- Continuous spatial transitions ---------- */
function initScrollExperience() {
  // Subtle floating motion on key objects as the visitor scrolls through each scene
  const floats = [
    { id: "marble", y: 40, rotate: 3 },
    { id: "moon", y: -30, scale: 1.05 },
    { id: "robotic", y: 50, rotate: -2 },
    { id: "lab", y: 35 },
    { id: "books", y: 25 },
    { id: "specimens", y: 20 },
    { id: "time-study", y: 15 },
  ];

  floats.forEach(({ id, y = 30, rotate = 0, scale = 1 }) => {
    const el = document.getElementById(id);
    if (!el) return;

    gsap.fromTo(
      el,
      { y: y * 0.4, rotate: rotate * 0.5, scale: 0.97 },
      {
        y: -y * 0.3,
        rotate: -rotate * 0.3,
        scale: scale,
        ease: "none",
        scrollTrigger: {
          trigger: el.closest(".scene"),
          start: "top bottom",
          end: "bottom top",
          scrub: 1.2,
        },
      }
    );
  });

  // Manifesto statements enter with slight depth stagger
  gsap.utils.toArray(".manifesto-secondary p").forEach((p, i) => {
    gsap.from(p, {
      y: 40,
      opacity: 0.3,
      duration: 0.8,
      delay: i * 0.08,
      scrollTrigger: {
        trigger: ".scene-manifesto",
        start: "top 70%",
        toggleActions: "play none none reverse",
      },
    });
  });

  // Final composition gentle scale + opacity
  gsap.fromTo(
    ".skull-particles",
    { scale: 0.85, opacity: 0.3 },
    {
      scale: 1,
      opacity: 0.75,
      ease: "none",
      scrollTrigger: {
        trigger: ".scene-final",
        start: "top 80%",
        end: "center center",
        scrub: 1,
      },
    }
  );

  // Observer in final scene
  gsap.fromTo(
    ".final-observer",
    { y: 30, opacity: 0.4 },
    {
      y: 0,
      opacity: 1,
      ease: "none",
      scrollTrigger: {
        trigger: ".scene-final",
        start: "top 60%",
        end: "center 40%",
        scrub: true,
      },
    }
  );
}

/* ---------- Subtle pointer parallax on key floats ---------- */
function initPointerParallax() {
  const targets = [
    { el: document.getElementById("marble"), strength: 12 },
    { el: document.getElementById("moon"), strength: 8 },
    { el: document.getElementById("robotic"), strength: 10 },
    { el: document.getElementById("observer-intro"), strength: 6 },
  ].filter((t) => t.el);

  if (!targets.length) return;

  let raf = null;
  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;

    if (raf) return;
    raf = requestAnimationFrame(() => {
      targets.forEach(({ el, strength }) => {
        // Only apply when the element is roughly in view
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        el.style.transform = `translate(${mouseX * strength}px, ${mouseY * strength * 0.6}px)`;
      });
      raf = null;
    });
  }, { passive: true });
}
