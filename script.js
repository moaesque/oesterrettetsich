
const organisations = document.querySelectorAll(".organisation");
const filters = document.getElementById("filters");
const search = document.getElementById("search");
const results = document.getElementById("results");
const orgContainer = document.getElementById("orgas");

const bundeslaender = {
  "Online": ["Online"],
  "Wien": ["10.Favoriten", "7.Neubau"],
  "Burgenland": 
    ["Eisenstadt", "Güssing", "Neusiedl am See", "Oberpullendorf", "Oberwart", "Loretto", "Pinkafeld", "Hornstein", "Eisenstadt Umgebung", "Jennersdorf", "Mattersburg", "Rust"],
  "Kärnten": 
    ["Feldkirchen", "Hermagor", "Klagenfurt", "Spittal an der Drau", "St. Veit an der Glan", "Villach", "Völkermarkt", "Wolfsberg","Wertschach"],
  "Niederösterreich": 
    ["Amstetten", "Baden", "Gänserndorf", "Gmünd", "Hollabrunn", "Horn", "Klosterneuburg", "Korneuburg", "Krems", "Lilienfeld", "Melk", "Mistelbach", "Mödling", "Neunkirchen", "Scheibbs", "Schwechat", "St. Pölten", "Tulln", "Waidhofen an der Thaya", "Wiener Neustadt", "Zwettl","Fischamend",	"Alland", "Bad Vöslau", "Göllersdorf", "Hainburg an der Donau", "Mauer bei Amstetten", "Stockerau", "Bruck an der Leitha","Waidhofen an der Ybbs","Gaming", "Kirchstetten", "Herzogenburg", "Weinviertel", "Wolkersdorf"],
  "Oberösterreich": 
    ["Braunau am Inn", "Eferding", "Freistadt", "Gmunden", "Grieskirchen", "Kirchdorf an der Krems", "Linz", "Perg", "Ried im Innkreis", "Rohrbach", "Schärding", "Steyr", "Traun", "Vöcklabruck", "Wels","Mondsee", 	"Leonding", "St. Georgen im Attergau", "Stadl-Paura", 	"Gallneukirchen", "Luftenberg", "Mauthausen", "St. Georgen an der Gusen", "Wolfsegg am Hausruck", "Bad Ischl", "Ebensee", "Sierning", "Adlwang", "Altmünster", "Arbing", "Bad Zell", "Eggendorf im Traunkreis", "Gunskirchen", "Klaus an der Pyhrnbahn", "Königswiesen", "Lohnsburg am Kobernaußerwald", "Molln", "Naarn im Machlande", "Offenhausen", "Pennewang", "Schardenberg", "Schlierbach", "St. Georgen am Walde", "Tragwein", "Schleißheim"],
  "Salzburg": 
    ["Bischofshofen", "Hallein", "Salzburg", "Zell am See","Wals-Siezenheim", "Neumarkt am Wallersee", "Tamsweg", "Bruck an der Großglocknerstraße", "Mittersill", "Saalfelden", "St. Johann im Pongau", "Kaprun", "Pongau"],
  "Steiermark": 
    ["Bad Radkersburg", "Bruck an der Mur", "Deutschlandsberg", "Feldbach", "Fürstenfeld", "Graz", "Hartberg", "Köflach", "Leibnitz", "Leoben", "Liezen", "Murau", "Mürzzuschlag",
    "Weiz", "Zeltweg","Trofaiach", "Eisenerz", "Fohnsdorf", "Kapfenberg", "Knittelfeld", "Voitsberg", 	"Gleisdorf", "Gratwein", "Judenburg", "Stainach", "Bärnbach", "Bezirk Leibnitz", "Oststeiermark", "Bruck - Mürzzuschlag", "Hartberg - Fürstenfeld", "Murtal"],
  "Tirol": 
    [ "Imst", "Innsbruck", "Kitzbühel", "Kufstein", "Landeck", "Lienz", "Reutte", "Schwaz", "Jenbach", "Matrei am Brenner", "St. Johann in Tirol", "Telfs", "Uderns", "Wörgl", "Hall in Tirol", "Niederndorf"],
  "Vorarlberg": 
    ["Bludenz", "Bregenz", "Dornbirn", "Feldkirch", "Götzis", "Hard", "Bregenzerwald"],
};

function getTags(org) {
  return (org.dataset.tags || "")
    .split(",")
    .map(tag => tag.trim())
    .filter(Boolean);
}

function getLocations(org) {
  const locations = (org.dataset.location || "")
    .split(",")
    .map(location => location.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  return [...new Set(
    locations.flatMap(location => {
      if (location === "Salzburg") {
        return ["Salzburg"];
      }

      if (location === "Salzburg (Bundesland)") {
        return bundeslaender["Salzburg"] || ["Salzburg"];
      }

      return bundeslaender[location] || [location];
    })
  )];
}

function getBundesland(city) {
  return Object.keys(bundeslaender).find(
    land => bundeslaender[land].includes(city)
  ) || city;
}

// Collect tags and locations

const tags = [...new Set(
  [...organisations].flatMap(org => getTags(org))
)].sort((a, b) => a.localeCompare(b, "de"));

const locations = [...new Set(
  [...organisations].flatMap(org => getLocations(org))
)].sort((a, b) => a.localeCompare(b, "de"));

// LOCATION DROPDOWN

const locationFilters = document.createElement("details");
locationFilters.id = "location-picker";

const locationHeading = document.createElement("summary");
locationHeading.textContent = "Standort";
locationFilters.appendChild(locationHeading);

// Location search

const locationSearch = document.createElement("input");
locationSearch.type = "search";
locationSearch.id = "location-search";
locationSearch.placeholder = "Eine oder mehrere Orte suchen …";
locationFilters.appendChild(locationSearch);

const locationOptions = document.createElement("div");
locationOptions.className = "location-options";

function addLocation(location, container) {
  const label = document.createElement("label");
  const checkbox = document.createElement("input");

  checkbox.type = "checkbox";
  checkbox.value = location;

  label.append(checkbox, " " + location);
  container.appendChild(label);
}

// Individual Bundesland dropdowns

const assignedLocations = new Set();

function addLocationGroup(land, cities) {
  const group = document.createElement("details");
  group.className = "location-group";

  const heading = document.createElement("summary");
  const stateButton = document.createElement("button");

  stateButton.type = "button";
  stateButton.className = "state-button";
  stateButton.textContent = land;

  heading.appendChild(stateButton);
  group.appendChild(heading);

  cities.forEach(city => {
    addLocation(city, group);
    assignedLocations.add(city);
  });

  const checkboxes = [
    ...group.querySelectorAll("input[type='checkbox']")
  ];

  function updateState() {
    const all = checkboxes.every(box => box.checked);
    const some = checkboxes.some(box => box.checked);

    stateButton.classList.toggle("selected", all);
    stateButton.classList.toggle("partial", some && !all);

    stateButton.setAttribute(
      "aria-pressed",
      all ? "true" : some ? "mixed" : "false"
    );
  }

  stateButton.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();

    const allSelected = checkboxes.every(box => box.checked);

    checkboxes.forEach(box => {
      box.checked = !allSelected;
    });

    updateState();

    group.dispatchEvent(
      new Event("change", { bubbles: true })
    );
  });

  group.addEventListener("change", updateState);

  updateState();
  locationOptions.appendChild(group);
}

Object.entries(bundeslaender).forEach(([land, cities]) => {
  const availableCities = cities
    .filter(city => locations.includes(city))
    .sort((a, b) => a.localeCompare(b, "de"));

  if (availableCities.length === 0) return;

  addLocationGroup(land, availableCities);
});

// Locations not yet assigned to a Bundesland

const otherLocations = locations.filter(
  location => !assignedLocations.has(location)
);

if (otherLocations.length) {
  addLocationGroup("Weitere Standorte", otherLocations);
}

locationFilters.appendChild(locationOptions);
filters.appendChild(locationFilters);

// Search within locations

locationSearch.addEventListener("input", () => {
  const query = locationSearch.value.toLowerCase().trim();

  locationOptions.querySelectorAll(".location-group").forEach(group => {
    const land = group.querySelector("summary")
      .textContent.toLowerCase();

    let hasMatch = false;

    group.querySelectorAll("label").forEach(label => {
      const matches =
        label.textContent.toLowerCase().includes(query) ||
        land.includes(query);

      label.hidden = !matches;

      if (matches) hasMatch = true;
    });

    group.hidden = !hasMatch;
    group.open = Boolean(query && hasMatch);
  });
});

// Count selected locations

locationFilters.addEventListener("change", () => {
  const count = locationFilters.querySelectorAll(
    "input[type='checkbox']:checked"
  ).length;

  locationHeading.textContent = count
    ? "Standort (" + count + " ausgewählt)"
    : "Standort";
});

// TAG FILTERS

const tagFilters = document.createElement("div");
tagFilters.className = "filter-group";

const heading = document.createElement("div");
heading.className = "filter-title";
heading.textContent = "Filter";
tagFilters.appendChild(heading);

tags.forEach(tag => {
  const label = document.createElement("label");
  const checkbox = document.createElement("input");

  checkbox.type = "checkbox";
  checkbox.value = tag;

  label.append(checkbox, " " + tag);
  tagFilters.appendChild(label);
});

filters.appendChild(tagFilters);

// SEARCH AND FILTERING

function filterOrganisations() {
  const selectedTags = [...tagFilters.querySelectorAll('input[data-state="include"]')]
     .map(input => input.value);

  const excludedTags = [...tagFilters.querySelectorAll('input[data-state="exclude"]')]
     .map(input => input.value);

  const selectedLocations = [
  ...locationFilters.querySelectorAll("input:checked")
].map(input => input.value);
  const query = search.value.toLowerCase().trim();

  const availableTags = new Set();
  let count = 0;

  organisations.forEach(org => {
    const matchesTags =
    selectedTags.every(tag => getTags(org).includes(tag)) &&
    excludedTags.every(tag => !getTags(org).includes(tag));

    const matchesLocation =
      selectedLocations.length === 0 ||
      selectedLocations.some(location =>
      getLocations(org).includes(location)
      );

    const matchesSearch = (
      org.textContent + " " +
      getTags(org).join(" ") + " " +
      getLocations(org).join(" ")
    ).toLowerCase().includes(query);

    org.hidden = !(
      matchesTags &&
      matchesLocation &&
      matchesSearch
    );

    if (!org.hidden) {
      count++;
      getTags(org).forEach(tag => availableTags.add(tag));
    }
  });

  // Hide incompatible tags

  tagFilters.querySelectorAll("label").forEach(label => {
    const checkbox = label.querySelector("input");

    label.hidden =
    (!checkbox.dataset.state || checkbox.dataset.state === "neutral") &&
    !availableTags.has(checkbox.value);
  });

  results.textContent = count + " Anknüpfungspunkt(e) gefunden";
}

// DISPLAY TAGS ON ORGANISATION CARDS

organisations.forEach(org => {
  const tagbox = document.createElement("div");
  tagbox.className = "tagbox";

  // Display Bundesländer instead of individual cities

  const displayLocations = [...new Set(
    getLocations(org).map(city => getBundesland(city))
  )].sort((a, b) => a.localeCompare(b, "de"));

  displayLocations.forEach(location => {
    const element = document.createElement("span");
    element.className = "tag location-tag";
    element.textContent = location;
    tagbox.appendChild(element);
  });

  // Display regular tags

  getTags(org).forEach(tag => {
    const element = document.createElement("span");
    element.className = "tag";
    element.textContent = tag;
    tagbox.appendChild(element);
  });

  org.appendChild(tagbox);
});

// ALPHABETICAL SORTING

const sortedOrgs = Array.from(organisations);

sortedOrgs.sort((a, b) => {
  const nameA = a.querySelector("h3").textContent.trim();
  const nameB = b.querySelector("h3").textContent.trim();

  return nameA.localeCompare(nameB, "de");
});

sortedOrgs.forEach(org => {
  orgContainer.appendChild(org);
});

// ACTIVATE EVERYTHING

tagFilters.addEventListener("change", (event) => {
    const input = event.target;

    if (!input.matches('input[type="checkbox"]')) return;

    const state = input.dataset.state || "neutral";

    const nextState = {
        neutral: "include",
        include: "exclude",
        exclude: "neutral"
    }[state];

    input.dataset.state = nextState;
    input.checked = nextState === "include";
    input.indeterminate = nextState === "exclude";
});

filters.addEventListener("change", filterOrganisations);
search.addEventListener("input", filterOrganisations);

filterOrganisations();

