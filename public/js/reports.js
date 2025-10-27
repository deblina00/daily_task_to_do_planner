// public/js/reports.js
(async function () {
  const token = window.APP?.token;
  if (!token) return (window.location.href = "/login");

  const summaryResult = document.getElementById("summaryResult");
  const statsResult = document.getElementById("statsResult");
  const summaryPeriod = document.getElementById("summaryPeriod");
  const loadSummary = document.getElementById("loadSummary");
  const loadStats = document.getElementById("loadStats");
  const ctx =
    document.getElementById("completionChart") &&
    document.getElementById("completionChart").getContext("2d");
  let chart;

  loadSummary.addEventListener("click", async () => {
    const period = summaryPeriod.value;
    const res = await fetch(`/api/reports/summary?period=${period}`, {
      headers: { Authorization: "Bearer " + token },
    });
    const data = await res.json();
    summaryResult.innerHTML = `<p><b>Total Tasks:</b> ${data.total}</p><p><b>Completed:</b> ${data.completed}</p><p><b>Pending:</b> ${data.pending}</p>`;
  });

  loadStats.addEventListener("click", async () => {
    const res = await fetch("/api/reports/statistics", {
      headers: { Authorization: "Bearer " + token },
    });
    const data = await res.json();
    statsResult.innerHTML = `<p><b>Total Tasks:</b> ${data.total}</p><p><b>Completed:</b> ${data.completed}</p><p><b>Completion Rate:</b> ${data.completionRate}%</p><p><b>Avg Completion:</b> ${data.avgCompletionHours} hrs</p>`;
    if (ctx) {
      if (chart) chart.destroy();
      chart = new Chart(ctx, {
        type: "doughnut",
        data: {
          labels: ["Completed", "Pending"],
          datasets: [{ data: [data.completed, data.total - data.completed] }],
        },
      });
    }
  });
})();
