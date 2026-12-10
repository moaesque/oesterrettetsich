const sources = document.querySelectorAll(".quelle");
const filters = document.getElementById("filters");
const search = document.getElementById("search");
const results = document.getElementById("results");
const container = document.getElementById("quellen");

const categories = [
  { title: "Format", key: "format" },
  { title: "Themen", key: "topics" },
  { title: "Sprache", key: "language" }
];

function getValues(source, key) {
  return (source.dataset[key] || "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean);
}

// Generate filter categories

categories.forEach(category => {
  const values = [...new Set(
    [...sources].flatMap(source =>
      getValues(source, category.key)
    )
  )].sort((a, b) => a.localeCompare(b, "de"));

  const group = document.createElement("div");
  group.className = "filter-group";

  const heading = document.createElement("div");
  heading.className = "filter-title";
  heading.textContent = category.title;
  group.appendChild(heading);

  values.forEach(value => {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.value = value;

    label.append(checkbox, " " + value);
    group.appendChild(label);
  });

  filters.appendChild(group);
  category.group = group;
});

// Search and filtering

function filterSources() {
  const query = search.value.toLowerCase().trim();

  categories.forEach(category => {
    category.selected = [
      ...category.group.querySelectorAll("input:checked")
    ].map(input => input.value);
  });

  function matchesSearch(source) {
    return (
      source.textContent + " " +
      categories.flatMap(category =>
        getValues(source, category.key)
      ).join(" ")
    ).toLowerCase().includes(query);
  }

  function matchesCategory(source, category) {
    const values = getValues(source, category.key);

    if (category.selected.length === 0) return true;

    if (category.key === "topics") {
      return category.selected.every(
        value => values.includes(value)
      );
    }

    return category.selected.some(
      value => values.includes(value)
    );
  }

  let count = 0;

  sources.forEach(source => {
    source.hidden = !(
      matchesSearch(source) &&
      categories.every(category =>
        matchesCategory(source, category)
      )
    );

    if (!source.hidden) count++;
  });

  // Hide incompatible filters

  categories.forEach(category => {
    category.group.querySelectorAll("label").forEach(label => {
      const checkbox = label.querySelector("input");

      const available = [...sources].some(source =>
        matchesSearch(source) &&
        getValues(source, category.key).includes(checkbox.value) &&
        categories.every(other =>
          (other !== category || category.key === "topics")
            ? matchesCategory(source, other)
            : true
        )
      );

      label.hidden = !checkbox.checked && !available;
    });
  });


}

// Display tags on cards

sources.forEach(source => {
  const tagbox = document.createElement("div");
  tagbox.className = "lernquelle-tagbox";

  categories.forEach(category => {
    getValues(source, category.key).forEach(value => {
      const tag = document.createElement("span");

      tag.className = "lernquelle-tag " + category.key + "-tag";
      tag.textContent = value;

      tagbox.appendChild(tag);
    });
  });

  source.appendChild(tagbox);
});

// Alphabetical sorting

[...sources].sort((a, b) =>
  a.querySelector("h3").textContent.trim().localeCompare(
    b.querySelector("h3").textContent.trim(), "de"
  )
).forEach(source => container.appendChild(source));

// Activate everything

filters.addEventListener("change", filterSources);
search.addEventListener("input", filterSources);

filterSources();
