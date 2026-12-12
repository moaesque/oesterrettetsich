const warnings = document.querySelectorAll(".warning");
const search = document.getElementById("search");
const results = document.getElementById("results");
const container = document.getElementById("warnhinweise");

function filterWarnings() {
  const query = search.value.toLowerCase().trim();
  let count = 0;

  warnings.forEach(warning => {
warning.hidden = !(warning.querySelector("summary").textContent
  + " " + (warning.dataset.aliases || ""))
  .toLowerCase().includes(query);

    if (!warning.hidden) count++;
  });
}

[...warnings].sort((a, b) =>
  a.querySelector("summary").textContent.trim().localeCompare(
    b.querySelector("summary").textContent.trim(), "de"
  )
).forEach(warning => container.appendChild(warning));

search.addEventListener("input", filterWarnings);

filterWarnings();
