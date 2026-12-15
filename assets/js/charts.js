// Draw every <div class="chart" data-chart="name"></div> from data/charts/<name>.json
// Charts are drawn when they come close to the screen, so the page opens fast.
const CHART_CONFIG = {responsive: true, displayModeBar: false};

// Hover boxes do not wrap by themselves, so a long event description was cut off at the edge of the chart.
// Long hover texts are split into lines of at most HOVER_CHARS characters, fewer on a narrow screen.
const HOVER_CHARS = 40;

function wrapText(text, limit) {
  if (typeof text !== "string" || text.length <= limit) return text;
  const lines = [];
  text.split(" ").forEach((word) => {
    const last = lines[lines.length - 1];
    if (last !== undefined && last.length + 1 + word.length <= limit) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  });
  return lines.join("<br>");
}

function wrapHoverTexts(figure, limit) {
  const wrap = (text) => wrapText(text, limit);
  // Event dots: each row of customdata is [name, date, description]
  figure.data.forEach((trace) => {
    if (!Array.isArray(trace.customdata)) return;
    trace.customdata = trace.customdata.map((row) => (Array.isArray(row) ? row.map(wrap) : row));
  });
  // Event labels: the ones drawn first, and the ones each crash button brings
  const views = [figure.layout];
  (figure.layout.updatemenus || []).forEach((menu) => menu.buttons.forEach((button) => views.push(button.args[1] || {})));
  views.forEach((view) => (view.annotations || []).forEach((label) => {
    if (label.hovertext) label.hovertext = wrap(label.hovertext);
  }));
}

async function drawChart(el) {
  try {
    const response = await fetch(`data/charts/${el.dataset.chart}.json`);
    const figure = await response.json();
    wrapHoverTexts(figure, Math.max(24, Math.min(HOVER_CHARS, Math.round(el.clientWidth / 16))));
    await Plotly.newPlot(el, figure.data, figure.layout, CHART_CONFIG);
    el.classList.remove("loading");
    el.classList.add("drawn");
    el.dispatchEvent(new CustomEvent("chart:ready", {bubbles: true}));
  } catch (error) {
    el.classList.remove("loading");
    el.textContent = "This chart could not be loaded.";
    console.error(`Chart ${el.dataset.chart}:`, error);
  }
}

const charts = document.querySelectorAll(".chart[data-chart]");
charts.forEach((el) => {
  el.classList.add("loading");
  el.style.setProperty("--h", `${el.dataset.height || 460}px`);
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        drawChart(entry.target);
      }
    });
  }, {rootMargin: "600px 0px"});
  charts.forEach((el) => observer.observe(el));
} else {
  charts.forEach(drawChart);
}
