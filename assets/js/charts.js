// Draw every <div class="chart" data-chart="name"></div> from data/charts/<name>.json
// Charts are drawn when they come close to the screen, so the page opens fast.
const CHART_CONFIG = {responsive: true, displayModeBar: false};

async function drawChart(el) {
  try {
    const response = await fetch(`data/charts/${el.dataset.chart}.json`);
    const figure = await response.json();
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
