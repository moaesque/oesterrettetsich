
const organisations = document.querySelectorAll(".organisation");
const filters = document.getElementById("filters");
const search = document.getElementById("search");
const results = document.getElementById("results");
const orgContainer = document.getElementById("orgas");

const bundeslaender = {
  "Wien": ["Wien"],
  "Online": ["Online"],
  "Burgenland": 
    ["Eisenstadt", "Güssing", "Neusiedl am See", "Oberpullendorf", "Oberwart", "Loretto", "Pinkafeld", "Hornstein"],
  "Kärnten": 
    ["Feldkirchen", "Hermagor", "Klagenfurt", "Spittal an der Drau", "St. Veit an der Glan", "Villach", "Völkermarkt", "Wolfsberg"],
  "Niederösterreich": 
    ["Amstetten", "Baden", "Gänserndorf", "Gmünd", "Hollabrunn", "Horn", "Klosterneuburg", "Korneuburg", "Krems", "Lilienfeld", "Melk", "Mistelbach", "Mödling", "Neunkirchen", "Scheibbs", "Schwechat", "St. Pölten", "Tulln", "Waidhofen an der Thaya", "Wiener Neustadt", "Zwettl","Fischamend",	"Alland", "Bad Vöslau", "Göllersdorf", "Hainburg an der Donau", "Mauer bei Amstetten", "Stockerau", "Bruck an der Leitha"],
  "Oberösterreich": 
    ["Braunau am Inn", "Eferding", "Freistadt", "Gmunden", "Grieskirchen", "Kirchdorf an der Krems", "Linz", "Perg", "Ried im Innkreis", "Rohrbach", "Schärding", "Steyr", "Traun", "Vöcklabruck", "Wels","Mondsee", 	"Leonding", "St. Georgen im Attergau", "Stadl-Paura", 	"Gallneukirchen", "Luftenberg", "Mauthausen", "St. Georgen an der Gusen", "Wolfsegg am Hausruck", "Bad Ischl", "Ebensee", "Sierning"],
  "Salzburg": 
    ["Bischofshofen", "Hallein", "Salzburg", "Zell am See","Wals-Siezenheim", "Neumarkt am Wallersee", "Tamsweg", "Bruck an der Großglocknerstraße", "Mittersill", "Saalfelden", "St. Johann im Pongau"],
  "Steiermark": 
    ["Bad Radkersburg", "Bruck an der Mur", "Deutschlandsberg", "Feldbach", "Fürstenfeld", "Graz", "Hartberg", "Köflach", "Leibnitz", "Leoben", "Liezen", "Murau", "Mürzzuschlag",
    "Weiz", "Zeltweg","Trofaiach", "Eisenerz", "Fohnsdorf", "Kapfenberg", "Knittelfeld", "Voitsberg", 	"Gleisdorf", "Gratwein", "Judenburg", "Stainach", "Bärnbach"],
  "Tirol": 
    [ "Imst", "Innsbruck", "Kitzbühel", "Kufstein", "Landeck", "Lienz", "Reutte", "Schwaz", "Jenbach", "Matrei am Brenner", "St. Johann in Tirol", "Telfs", "Uderns", "Wörgl", "Hall in Tirol", "Niederndorf"],
  "Vorarlberg": 
    ["Bludenz", "Bregenz", "Dornbirn", "Feldkirch", "Götzis", "Hard"],
};

function getTags(org) {
  return (org.dataset.tags || "")
    .split(",")
    .map(tag => tag.trim())
    .filter(Boolean);
}

function getLocations(org) {
  return (org.dataset.location || "")
    .split(",")
    .map(location => location.trim())
    .filter(Boolean);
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

const locationFilters = document.createElement("select");
locationFilters.id = "location-select";
locationFilters.setAttribute("aria-label", "Standort");

locationFilters.appendChild(
  new Option("Standort", "")
);

const assignedLocations = new Set();

Object.entries(bundeslaender).forEach(([land, cities]) => {
  const group = document.createElement("optgroup");
  group.label = land;

  cities
    .filter(city => locations.includes(city))
    .sort((a, b) => a.localeCompare(b, "de"))
    .forEach(city => {
      group.appendChild(new Option(city, city));
      assignedLocations.add(city);
    });

  if (group.children.length > 0) {
    locationFilters.appendChild(group);
  }
});

locations.forEach(location => {
  if (!assignedLocations.has(location)) {
    locationFilters.appendChild(
      new Option(location, location)
    );
  }
});

filters.appendChild(locationFilters);

// TAG FILTERS

const tagFilters = document.createElement("div");
tagFilters.className = "filter-group";

const heading = document.createElement("div");
heading.className = "filter-title";
heading.textContent = "Art";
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
  const selectedTags = [
    ...tagFilters.querySelectorAll("input:checked")
  ].map(input => input.value);

  const selectedLocation = locationFilters.value;
  const query = search.value.toLowerCase().trim();

  const availableTags = new Set();
  let count = 0;

  organisations.forEach(org => {
    const matchesTags = selectedTags.every(tag =>
      getTags(org).includes(tag)
    );

    const matchesLocation =
      selectedLocation === "" ||
      getLocations(org).includes(selectedLocation);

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

    label.hidden = !checkbox.checked &&
      !availableTags.has(checkbox.value);
  });

  results.textContent = count + " Organisationen gefunden";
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

filters.addEventListener("change", filterOrganisations);
search.addEventListener("input", filterOrganisations);

filterOrganisations();

