
const organisations = document.querySelectorAll(".organisation");
const filters = document.getElementById("filters");
const search = document.getElementById("search");
const results = document.getElementById("results");

function getTags(org) {
  return (org.dataset.tags || "")
    .split(",")
    .map(tag => tag.trim())
    .filter(Boolean);
}

const tags = new Set();

organisations.forEach(org => {
  getTags(org).forEach(tag => tags.add(tag));
});

[...tags].sort().forEach(tag => {
  const label = document.createElement("label");
  const checkbox = document.createElement("input");

  checkbox.type = "checkbox";
  checkbox.value = tag;

  label.append(checkbox, " " + tag);
  filters.append(label);

  checkbox.addEventListener("change", filterOrganisations);
});

function filterOrganisations() {
  const selected = [...filters.querySelectorAll("input:checked")]
    .map(input => input.value);

  const query = search.value.toLowerCase();
  let count = 0;

  organisations.forEach(org => {
    const matchesTags = selected.every(tag =>
      getTags(org).includes(tag)
    );

    const matchesSearch = (
      org.textContent + " " + org.dataset.tags
    ).toLowerCase().includes(query);

    org.hidden = !(matchesTags && matchesSearch);

    if (!org.hidden) count++;
  });

  results.textContent = count + " Organisationen gefunden";
}

search.addEventListener("input", filterOrganisations);
filterOrganisations();

organisations.forEach(org => {
  const tagbox = document.createElement("div");
  tagbox.className = "tagbox";

  getTags(org).forEach(tag => {
    const element = document.createElement("span");
    element.className = "tag";
    element.textContent = tag;
    tagbox.appendChild(element);
  });

  org.appendChild(tagbox);
});

const orgContainer = document.getElementById("orgas");

const sortedOrgs = Array.from(
  orgContainer.querySelectorAll(".organisation")
);

sortedOrgs.sort((a, b) => {
  const nameA = a.querySelector("h3").textContent.trim();
  const nameB = b.querySelector("h3").textContent.trim();

  return nameA.localeCompare(nameB, "de");
});

sortedOrgs.forEach(org => {
  orgContainer.appendChild(org);
});
