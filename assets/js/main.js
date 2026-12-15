// Page motion: hero entrance, reading progress, side navigation, section breaks, scroll reveals,
// counting numbers, smooth "How we measured" boxes and the guided reading of section 6.

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;

requestAnimationFrame(() => root.classList.add("loaded"));

// ---------- Reading progress and side navigation ----------

const bar = document.querySelector(".progress-bar");
const nav = document.querySelector(".side-nav");
let ticking = false;

const breaks = [...document.querySelectorAll(".break")];
const clamp01 = (x) => Math.min(1, Math.max(0, x));

function onScroll() {
  const vh = window.innerHeight;
  const max = document.documentElement.scrollHeight - vh;
  bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  nav.classList.toggle("visible", window.scrollY > vh * 0.6);

  // Section breaks: progress while scrolling in, then while pinned
  if (!reduceMotion) {
    breaks.forEach((el) => {
      const box = el.getBoundingClientRect();
      if (box.bottom < -vh || box.top > 2 * vh) return;
      el.style.setProperty("--in", clamp01((vh - box.top) / vh).toFixed(3));
      el.style.setProperty("--p", clamp01(-box.top / (box.height - vh)).toFixed(3));
    });
  }
  ticking = false;
}
window.addEventListener("scroll", () => {
  if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
}, {passive: true});
onScroll();
window.addEventListener("resize", onScroll);

const navLinks = [...document.querySelectorAll(".side-nav a")];
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`));
    }
  });
}, {rootMargin: "-45% 0px -50% 0px"});
document.querySelectorAll(".story-section").forEach((s) => sectionObserver.observe(s));

// ---------- Scroll reveals and counting numbers ----------

function countUp(el) {
  const text = el.textContent;
  const match = text.match(/^([−+]?)(\d+(?:\.\d+)?)(.*)$/);
  if (!match || reduceMotion) return;
  const [, sign, number, rest] = match;
  const target = parseFloat(number);
  const decimals = (number.split(".")[1] || "").length;
  const start = performance.now();
  const duration = 1400;
  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    const value = target * (1 - Math.pow(1 - t, 3));
    el.textContent = `${sign}${value.toFixed(decimals)}${rest}`;
    if (t < 1) requestAnimationFrame(frame); else el.textContent = text;
  }
  requestAnimationFrame(frame);
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("in");
    entry.target.querySelectorAll("[data-count]").forEach(countUp);
    revealObserver.unobserve(entry.target);
  });
}, {rootMargin: "0px 0px -12% 0px"});
document.querySelectorAll(".reveal, .hook-tiles, .kicker, .game, .meme").forEach((el) => revealObserver.observe(el));

// ---------- Answer columns: a soft light follows the cursor ----------

if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".v-col").forEach((col) => {
    col.addEventListener("pointermove", (event) => {
      const box = col.getBoundingClientRect();
      col.style.setProperty("--px", `${((event.clientX - box.left) / box.width) * 100}%`);
      col.style.setProperty("--py", `${((event.clientY - box.top) / box.height) * 100}%`);
    });
  });
}

// ---------- Memes: a meme whose image file is missing is simply removed ----------

document.querySelectorAll(".meme img").forEach((img) => {
  const drop = () => img.closest(".meme").remove();
  if (img.complete && img.naturalWidth === 0) drop();
  else img.addEventListener("error", drop);
});

// ---------- Smooth "How we measured" boxes ----------

document.querySelectorAll("details.measure").forEach((details) => {
  const summary = details.querySelector("summary");
  const body = details.querySelector(".measure-body");
  summary.addEventListener("click", (event) => {
    if (reduceMotion || !body.animate) return;
    event.preventDefault();
    const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
    if (details.open) {
      const height = body.offsetHeight;
      body.animate([{height: `${height}px`, opacity: 1}, {height: "0px", opacity: 0}], {duration: 280, easing})
        .onfinish = () => { details.open = false; };
    } else {
      details.open = true;
      const height = body.offsetHeight;
      body.animate([{height: "0px", opacity: 0}, {height: `${height}px`, opacity: 1}], {duration: 380, easing});
    }
  });
});

// ---------- Guided reading of 2008 (section 6): zooms the x axis, never changes the data ----------
// Numbers in the step texts: cell 39 (gap 0.168 on 9 Sep 2008, 0.024 on 18 Nov 2008); Lehman date: events.csv

const STEPS = {
  calm: {
    range: ["2006-12-01", "2007-10-31"],
    text: "The calm year before the crash: the blue line (same sector) stays above the orange one (different sectors). A stock's sector matters.",
  },
  lehman: {
    range: ["2008-05-01", "2009-01-31"],
    text: "Lehman Brothers goes bankrupt on 15 Sep 2008. Both lines jump: stocks start moving together, whatever their sector.",
  },
  gap: {
    range: ["2008-06-01", "2009-03-31"],  // starts early enough to leave room for the Lehman caption, left of its line
    text: "In the lower panel, the gap falls from 0.168 on 9 Sep 2008 to 0.024 on 18 Nov 2008: the sector no longer matters.",
  },
  all: {
    range: null,
    text: "The whole 2008 window. Use the buttons on the chart to compare with 2000 and 2020.",
  },
};

const guided = document.querySelector(".guided");
const correlation = document.querySelector('.chart[data-chart="correlation"]');

if (guided && correlation) {
  const stepButtons = [...guided.querySelectorAll(".step")];
  const stepText = guided.querySelector(".step-text");
  stepButtons.forEach((b) => { b.disabled = true; });

  function press(button) {
    stepButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
  }

  correlation.addEventListener("chart:ready", () => {
    stepButtons.forEach((b) => { b.disabled = false; });
    const fullRange = [...correlation._fullLayout.xaxis.range];

    async function show(stepName, button) {
      const step = STEPS[stepName];
      const menu = correlation.layout.updatemenus && correlation.layout.updatemenus[0];
      const index = menu ? menu.buttons.findIndex((b) => b.label === "2008") : -1;
      if (index >= 0 && menu.active !== index) {
        const args = menu.buttons[index].args;
        await Plotly.update(correlation, args[0], {...(args[1] || {}), "updatemenus[0].active": index});
      }
      const axis = {"xaxis.range": step.range || fullRange};
      if (reduceMotion) {
        await Plotly.relayout(correlation, axis);
      } else {
        await Plotly.animate(correlation, {layout: axis}, {transition: {duration: 600, easing: "cubic-in-out"}, frame: {duration: 600, redraw: false}});
      }
      stepText.textContent = step.text;
      press(button);
    }

    stepButtons.forEach((button) => button.addEventListener("click", () => show(button.dataset.step, button)));

    // The chart's own crash buttons show a whole window again
    correlation.on("plotly_buttonclicked", () => {
      Plotly.relayout(correlation, {"xaxis.autorange": true});
      stepText.textContent = STEPS.all.text;
      press(null);
    });
  });
}
