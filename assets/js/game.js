// The hiding game: pick a sector at the market peak, see what $10,000 became at the market bottom.
// Values are the changes from the market peak to the market bottom (notebook, Part 2, cell 33).

// Order chosen so that long and short names share each row of the tile mosaic
const SECTORS = [
  {name: "Consumer staples", color: "#44aa99"},
  {name: "Tech", color: "#0072b2"},
  {name: "Finance", color: "#d55e00"},
  {name: "Healthcare", color: "#009e73"},
  {name: "Energy", color: "#e69f00"},
  {name: "Manufacturing", color: "#999933"},
  {name: "Retail", color: "#aa4499"},
  {name: "Utilities", color: "#56b4e9"},
  {name: "Consumer durables", color: "#cc79a7"},
  {name: "Telecom", color: "#332288"},
  {name: "Chemicals", color: "#882255"},
];
const SPREAD = {name: "Market", label: "Spread it evenly across all stocks", color: "#0b0b0b"};

const PEAK_TO_BOTTOM = {
  dotcom: {"Tech": -77.7, "Telecom": -50.4, "Manufacturing": 2.3, "Energy": 1.8, "Finance": 6.7, "Market": -7.6,
           "Consumer durables": 10.1, "Utilities": 1.8, "Retail": 15.0, "Chemicals": 26.2, "Healthcare": 33.7,
           "Consumer staples": 55.2},
  gfc: {"Tech": -54.7, "Telecom": -67.7, "Manufacturing": -69.9, "Energy": -48.7, "Finance": -68.6, "Market": -57.5,
        "Consumer durables": -73.5, "Utilities": -41.3, "Retail": -50.8, "Chemicals": -44.5, "Healthcare": -36.6,
        "Consumer staples": -45.5},
  covid: {"Tech": -31.0, "Telecom": -33.8, "Manufacturing": -45.0, "Energy": -62.6, "Finance": -46.3, "Market": -40.2,
          "Consumer durables": -38.8, "Utilities": -39.8, "Retail": -40.4, "Chemicals": -33.2, "Healthcare": -31.6,
          "Consumer staples": -37.2},
};

const CRASHES = {
  dotcom: {start: "10 March 2000. The market is at its top.", peak: "10 Mar 2000", bottom: "9 Oct 2002"},
  gfc: {start: "Have you learned the lesson? Where would you invest your money on 9 October 2007?", peak: "9 Oct 2007", bottom: "9 Mar 2009"},
  covid: {start: "Have you learned the lesson? Where would you invest your money on 19 February 2020?", peak: "19 Feb 2020", bottom: "23 Mar 2020"},
};

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function percent(value) {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${Math.abs(value).toFixed(1)}%`;
}

function dollars(value) {
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

function nameOf(key) {
  return key === "Market" ? "Spread evenly" : key;
}

function verdict(crisis, pick, change) {
  if (crisis === "dotcom") {
    if (pick === "Market") {
      return "Spreading your money lost 7.6%: Tech dragged the average down, yet 9 of the 12 sectors gained between the market's top and its bottom.";
    }
    if (change < 0) {
      return "Bad luck: you picked one of the very few sectors that lost. In 2000, 9 of the 12 sectors gained between the market's top and its bottom.";
    }
    return "You hid. In 2000, 9 of the 12 sectors gained between the market's top and its bottom: avoiding tech was enough.";
  }
  if (crisis === "gfc") {
    return "There was nowhere to hide: all 12 sectors lost between the October 2007 peak and the March 2009 bottom. The least bad, Healthcare, still lost 36.6%.";
  }
  return "Nowhere to hide again: all 12 sectors lost between the February 2020 peak and the March 2020 bottom, from 31.0% (Tech) to 62.6% (Energy).";
}

function animate(duration, step, done) {
  if (REDUCED_MOTION) { step(1); if (done) done(); return; }
  const start = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    step(1 - Math.pow(1 - t, 3));
    if (t < 1) requestAnimationFrame(frame); else if (done) done();
  }
  requestAnimationFrame(frame);
}

function barsHtml(crisis, pick) {
  const values = PEAK_TO_BOTTOM[crisis];
  const keys = Object.keys(values).sort((a, b) => values[b] - values[a]);
  const low = Math.min(0, ...Object.values(values));
  const high = Math.max(0, ...Object.values(values));
  const span = high - low;
  const zero = (-low / span) * 100;
  const colors = Object.fromEntries([...SECTORS, SPREAD].map((s) => [s.name, s.color]));

  const rows = keys.map((key, i) => {
    const v = values[key];
    const width = (Math.abs(v) / span) * 100;
    const left = v < 0 ? zero - width : zero;
    return `<div class="bar-row${key === pick ? " mine" : ""}">
      <span class="name">${nameOf(key)}</span>
      <span class="bar-zone" style="--zero:${zero}%">
        <span class="bar ${v < 0 ? "neg" : "pos"}" style="left:${left}%;width:${width}%;background:${colors[key]};color:${colors[key]};transition-delay:${i * 45}ms"></span>
      </span>
      <span class="val">${percent(v)}</span>
    </div>`;
  });
  return `<div class="bars" aria-label="Change of every choice from peak to bottom">${rows.join("")}</div>`;
}

function play(game, crisis, pick) {
  const change = PEAK_TO_BOTTOM[crisis][pick];
  const final = 10000 * (1 + change / 100);
  const crash = CRASHES[crisis];
  const label = pick === "Market" ? "spread evenly across all stocks" : `in ${pick}`;
  const result = game.querySelector(".game-result");

  game.classList.add("played");
  game.querySelectorAll(".game-tile").forEach((tile) => {
    tile.disabled = true;
    tile.classList.toggle("picked", tile.dataset.pick === pick);
  });

  result.innerHTML = `
    <p class="ff"><span>${crash.peak}</span><span class="ff-track"><i></i></span><span>${crash.bottom}</span></p>
    <p class="result-money${change < 0 ? " down" : ""}">$10,000</p>
    <p class="result-line">Your $10,000 ${label}, from the market peak (${crash.peak}) to its bottom (${crash.bottom}): <strong>${dollars(final)}</strong>, ${percent(change)}.</p>
    ${barsHtml(crisis, pick)}
    <p class="verdict">${verdict(crisis, pick, change)}</p>
    <button type="button" class="replay">Choose again</button>`;

  const track = result.querySelector(".ff-track i");
  const money = result.querySelector(".result-money");
  const bars = result.querySelector(".bars");

  animate(900, (t) => { track.style.transform = `scaleX(${t})`; }, () => {
    animate(1300, (t) => { money.textContent = dollars(10000 + (final - 10000) * t); });
    requestAnimationFrame(() => bars.classList.add("go"));
  });

  result.querySelector(".replay").addEventListener("click", () => {
    setup(game, crisis);
    // Bring the reader back to the top of the game, where the choices are
    const top = game.getBoundingClientRect().top + window.scrollY - 24;
    window.scrollTo({top, behavior: REDUCED_MOTION ? "auto" : "smooth"});
  });
  if (!REDUCED_MOTION) result.scrollIntoView({behavior: "smooth", block: "nearest"});
}

function setup(game, crisis) {
  game.dataset.game = crisis;
  game.classList.remove("played");
  game.querySelector(".game-date").textContent = crisis === "dotcom" ? CRASHES.dotcom.start : CRASHES[crisis].start;
  game.querySelector(".game-result").innerHTML = "";

  const tiles = game.querySelector(".game-tiles");
  tiles.innerHTML = "";
  [...SECTORS, SPREAD].forEach((sector, i) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = `game-tile${sector === SPREAD ? " spread" : ""}`;
    tile.dataset.pick = sector.name;
    tile.style.setProperty("--i", i);
    if (sector === SPREAD) {
      const dots = SECTORS.map((s) => `<i style="background:${s.color}"></i>`).join("");
      tile.innerHTML = `<span class="dots">${dots}</span><span>${sector.label}</span>`;
    } else {
      tile.style.setProperty("--c", sector.color);
      tile.style.setProperty("--len", sector.name.length);  // tile width follows the length of the name
      tile.innerHTML = `<span class="label">${sector.name}</span>`;
    }
    tile.addEventListener("click", () => play(game, crisis, sector.name));
    tiles.appendChild(tile);
  });
}

document.querySelectorAll(".game").forEach((game) => {
  setup(game, game.dataset.game);
  game.querySelectorAll(".game-switch button").forEach((button) => {
    button.addEventListener("click", () => {
      game.querySelectorAll(".game-switch button").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      setup(game, button.dataset.crisis);
    });
  });
});
