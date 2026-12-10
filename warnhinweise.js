const warnings = document.querySelectorAll(".warnhinweis");
const search = document.getElementById("search");
const results = document.getElementById("results");
const container = document.getElementById("warnhinweise");

function filterWarnings() {
  const query = search.value.toLowerCase().trim();
  let count = 0;

  warnings.forEach(warning => {
    warning.hidden = !warning.textContent
      .toLowerCase().includes(query);

    if (!warning.hidden) count++;
  });

 
}

[...warnings].sort((a, b) =>
  a.querySelector("h3").textContent.trim().localeCompare(
    b.querySelector("h3").textContent.trim(), "de"
  )
).forEach(warning => container.appendChild(warning));

search.addEventListener("input", filterWarnings);

filterWarnings();
