import {
  planKey, base, siteUrl, foods,
  food,
  icon,
  param,
  read,
  save,
  note,
  link,
  heading,
  cards,
  notify,
} from "./common.js";
import {
  home,
  initHome,
  initPortion,
  explorer,
  initExplorer,
  recommendations,
  detail,
} from "./discover.js";
import {
  compare,
  initCompare,
  leaders,
  initLeaders,
  calculator,
  initCalc,
  planner,
  initPlanner,
  quiz,
  initQuiz,
} from "./tools.js";
const currentPath = () => "/" + location.pathname.slice(base.pathname.length).replace(/\/$/, "");
let path = currentPath();
// Each route pairs its renderer with an optional interaction initializer.
const routes = {
  "/": ["Home", home, initHome],
  "/explore": ["Food Explorer", explorer, initExplorer],
  "/food": [food(param("i"))?.name || "Food details", detail, initPortion],
  "/recommendations": ["Recommendations", recommendations],
  "/compare": ["Compare foods", compare, initCompare],
  "/calculator": ["Macro calculator", calculator, initCalc],
  "/quiz": ["What should I eat?", quiz, initQuiz],
  "/meal-plan": ["Meal plan builder", planner, initPlanner],
  "/leaderboards": ["Nutrient leaderboards", leaders, initLeaders],
  "/favourites": [
    "Favourites",
    () =>
      heading(
        "Your favourites",
        "Your bookmarked foods, saved on this device.",
      ) +
      (read("favs", []).length
        ? cards(foods.filter((f) => read("favs", []).includes(f.id)))
        : '<div class="panel"><p>Bookmark a food to keep it here.</p>' +
          link("/explore", "Explore foods") +
          "</div>"),
  ],
  "/about": [
    "About NutriMatch",
    () =>
      heading(
        "About NutriMatch",
        "A daily nutrition planner for lifters, from first session to competition prep.",
      ) +
      `<section class="panel article"><h2>Get to know your food</h2><p>NutriMatch brings food profiles, side-by-side comparisons and goal-based suggestions together. Each profile uses a 100 g reference serving to make comparisons consistent.</p><h2>Make it personal</h2><p>Take the food quiz, estimate daily targets or build a meal plan using your own gram amounts. Your favourites, targets and meal plan stay in this browser’s local storage.</p>${link("/quiz", "Find my foods")}</section>`,
  ],
  "/sources": [
    "Disclaimer and sources",
    () =>
      heading(
        "Disclaimer and sources",
        "How to interpret the information in NutriMatch.",
      ) +
      `<article class="panel article">${note}<h2>Food composition</h2><p>Values are rounded educational estimates per 100 g of the preparation shown. Varieties, brands and cooking methods change these values. For a specific product, use its label.</p><a class="textlink" href="https://fdc.nal.usda.gov/">USDA FoodData Central ↗</a><h2>Dietary guidance</h2><p>Suggestions reflect common food patterns and nutrient roles. They cannot account for individual health conditions, medicines or clinical diets.</p><a class="textlink" href="https://ods.od.nih.gov/factsheets/list-all/">NIH Office of Dietary Supplements ↗</a><h2>Filters and allergens</h2><p>Per 100 g, the high-protein filter uses at least 10 g protein, high-fibre uses at least 6 g fibre and low-carb uses at most 5 g carbohydrate. Allergen flags describe typical ingredients. Oats are conservatively excluded by the gluten filter. Check packaging for cross-contact and certifications.</p><h2>Energy estimates</h2><p>The calculator applies the adult Mifflin–St Jeor equation, an activity factor and an optional 250 kcal goal adjustment.</p><a class="textlink" href="https://pubmed.ncbi.nlm.nih.gov/2305711/">Read the original equation study ↗</a></article>`,
  ],
};
const logo =
  '<a href="./" class="brand"><img src="assets/favicon.svg" alt="" width="38" height="38"><span>Nutri<span>Match</span></span></a>';
const menu = [
  ["/compare", "scale", "Compare foods"],
  ["/calculator", "calculator", "Macro calculator"],
  ["/meal-plan", "notebook-pen", "Meal plan builder"],
  ["/leaderboards", "trophy", "Nutrient leaderboards"],
  ["/quiz", "sparkles", "Food quiz"],
];
document.querySelector(".skip").onclick = event => { event.preventDefault(); document.querySelector("#main").focus(); };
document.querySelector("#header").innerHTML =
  `<div class="nav-inner">${logo}<nav aria-label="Main navigation" id="nav"><div id="primary-links">${[
    ["/", "Dashboard"],
    ["/explore", "Food Explorer"],
    ["/meal-plan", "Meal plan"],
    ["/recommendations", "Fuel by goal"],
  ]
    .map(
      ([u, l]) =>
        `<a class="navitem ${path === u ? "active" : ""}" ${path === u ? 'aria-current="page"' : ""} href="${siteUrl(u)}">${l}</a>`,
    )
    .join(
      "",
    )}</div><div class="tools-menu"><button id="tools-toggle" class="navitem ${menu.some((m) => m[0] === path) ? "active" : ""}" aria-expanded="false">Tools ${icon("chevron-down", 14)}</button><div class="dropdown" hidden>${menu.map(([u, i, l]) => `<a href="${siteUrl(u)}">${icon(i, 17)} ${l}</a>`).join("")}</div></div></nav><div class="utilities"><button id="view-size" class="round" aria-label="Large view" title="Toggle large view">A+</button><a href="./favourites" class="round" aria-label="Favourites" title="Favourites">${icon("bookmark", 18)}</a><button id="theme" class="round" aria-label="Switch colour theme"></button><button id="hamburger" class="round" aria-label="Toggle navigation" aria-expanded="false">${icon("menu")}</button></div></div>`;
const dropdown = document.querySelector(".dropdown"),
  toggle = document.querySelector("#tools-toggle");
function close() {
  dropdown.hidden = true;
  toggle.setAttribute("aria-expanded", "false");
}
toggle.onclick = () => {
  dropdown.hidden = !dropdown.hidden;
  toggle.setAttribute("aria-expanded", !dropdown.hidden);
};
document.addEventListener("click", (e) => {
  if (!e.target.closest(".tools-menu")) close();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!dropdown.hidden) {
      close();
      toggle.focus();
    } else if (document.querySelector("#nav").classList.contains("open")) {
      document.querySelector("#hamburger").click();
      document.querySelector("#hamburger").focus();
    }
  }
});
document.querySelector("#hamburger").onclick = (e) => {
  const open = document.querySelector("#nav").classList.toggle("open");
  e.currentTarget.setAttribute("aria-expanded", open);
};
function theme(value) {
  document.documentElement.dataset.theme = value;
  document.querySelector('meta[name="theme-color"]').content = value === "dark" ? "#0b0b0c" : "#f6f5f2";
  document.querySelector("#theme").innerHTML = icon(
    value === "dark" ? "moon" : "sun",
    19,
  );
  document
    .querySelector("#theme")
    .setAttribute(
      "aria-label",
      "Switch to " + (value === "dark" ? "light" : "dark") + " mode",
    );
}
theme(read("theme", "dark"));
document.querySelector("#theme").onclick = () => {
  let v = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  theme(v);
  save("theme", v);
};
const main = document.querySelector("#main");
let route, ui;
function renderPage() {
  document.querySelector(".food-finder[open]")?.close();
  ui?.unmountPage();
  main.oninput = null;
  path = currentPath();
  main.dataset.page = path.slice(1) || "home";
  close();
  toggle.classList.toggle("active", menu.some(([url]) => url === path));
  document.querySelector("#nav").classList.remove("open");
  document.querySelector("#hamburger").setAttribute("aria-expanded", "false");
  route = routes[path] || [
    "Page not found",
    () => heading("Page not found") + link("/", "Go home"),
  ];
  
  main.innerHTML = route[1]();
  route[2]?.();
  document.title =
    (path === "/" ? "Strength nutrition & training meals" : route[0]) + " | NutriMatch";
  document.querySelector("meta[name=description]").content =
    main.querySelector("p")?.textContent || route[0];
  ui?.render(path);
}
renderPage();
document.querySelector("#footer").innerHTML =
  `<div class="foot-inner">${logo}<nav aria-label="Footer"><a href="./about">About</a><a href="./leaderboards">Leaderboards</a><a href="./meal-plan">Meal planner</a><a href="./sources">Disclaimer &amp; sources</a></nav></div>`;
main.addEventListener("click", (e) => {
  const b = e.target.closest("[data-fav]");
  if (b) {
    const id = Number(b.dataset.fav),
      ids = read("favs", []),
      was = ids.includes(id);
    save("favs", was ? ids.filter((i) => i !== id) : [...ids, id]);
    b.classList.toggle("saved", !was);
    b.setAttribute("aria-pressed", !was);
    notify(was ? "Removed from favourites" : "Saved to favourites");
    if (path === "/favourites") main.innerHTML = route[1]();
  }
  const add = e.target.closest("[data-add]");
  if (add) {
    const grams = document.querySelector("#portion-size").valueAsNumber;
    save("plan", [
      ...read("plan", []),
      { id: Number(add.dataset.add), grams },
    ]);
    notify(`Added ${grams} g to your meal plan`);
  }
});

const viewSize = document.querySelector("#view-size");
function setLargeView(enabled) {
  document.documentElement.dataset.largeView = enabled;
  viewSize.setAttribute("aria-pressed", enabled);
}
setLargeView(read("largeView", false));
viewSize.onclick = () => {
  const enabled = viewSize.getAttribute("aria-pressed") !== "true";
  setLargeView(enabled);
  save("largeView", enabled);
};

const viewer = document.createElement("dialog");
viewer.className = "photo-dialog";
viewer.setAttribute("aria-labelledby", "photo-title");
viewer.innerHTML = `<div class="dialog-head"><h2 id="photo-title"></h2><button type="button" class="round" aria-label="Close enlarged photo" autofocus>${icon("x")}</button></div><img alt=""><p></p>`;
document.body.append(viewer);
viewer.querySelector("button").onclick = () => viewer.close();
viewer.onclick = (event) => {
  if (event.target !== viewer) return;
  const bounds = viewer.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
};
main.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-photo]");
  if (!trigger) return;
  const selected = food(trigger.dataset.photo);
  viewer.querySelector("h2").textContent = selected.name;
  const image = viewer.querySelector("img");
  image.src = selected.image;
  image.alt = selected.name;
  viewer.querySelector("p").textContent = `${selected.calories} kcal · ${selected.macros.protein} g protein per ${selected.serving}`;
  viewer.showModal();
});

// Keep the navigation mounted while replacing only the current page.
function navigate(href) {
  const url = new URL(href, document.baseURI);
  if (url.href !== location.href) history.pushState(null, "", url);
  renderPage();
  main.focus({preventScroll: true});
  window.scrollTo(0, 0);
}
document.addEventListener("click", event => {
  const anchor = event.target.closest("a[href]");
  if (!anchor || event.defaultPrevented || event.button !== 0 || event.metaKey ||
      event.ctrlKey || event.altKey || event.shiftKey || anchor.target || anchor.hasAttribute("download")) return;
  const url = new URL(anchor.href);
  if (url.origin !== location.origin || !url.pathname.startsWith(base.pathname) || url.hash) return;
  event.preventDefault();
  navigate(url);
});
window.addEventListener("popstate", () => {
  if (viewer.open) viewer.close();
  renderPage();
});
import("../assets/ui/site.js").then(({mount}) => {
  ui = mount(foods, navigate, siteUrl);
  ui.render(path);
});

// Quick lookup stays available from every page via the slash key.
const finder = document.createElement("dialog");
finder.className = "food-finder";
finder.setAttribute("aria-label", "Search foods");
finder.innerHTML = `<div class="finder-top">${icon("search")}
  <input type="search" autofocus placeholder="Search foods" aria-label="Search food names">
  <button class="round" aria-label="Close search">${icon("x",16)}</button>
</div><div class="matches"></div>`;
document.body.append(finder);
const searchInput = finder.querySelector("input");
const matches = finder.querySelector(".matches");
function showMatches() {
  const term = searchInput.value.trim().toLowerCase();
  const results = foods.filter(f => f.name.toLowerCase().includes(term)).slice(0, 6);
  matches.innerHTML = results.map(f => `<a href="./food?i=${f.id}">
    <img src="${f.image}" alt=""><strong>${f.name}</strong>
    <small>${f.calories} kcal / 100 g</small>${icon("arrow-up-right",16)}</a>`).join("") ||
    '<p role="status">No matches. Try another food name.</p>';
}
function openFinder() {
  searchInput.value = "";
  showMatches();
  finder.showModal();
  searchInput.focus();
}
finder.querySelector("button").onclick = () => finder.close();
searchInput.oninput = showMatches;
searchInput.onkeydown = event => {
  if (event.key === "Enter") matches.querySelector("a")?.click();
  if (event.key === "ArrowDown") {
    event.preventDefault();
    matches.querySelector("a")?.focus();
  }
};
main.addEventListener("click", event => {
  if (event.target.closest("[data-search]")) openFinder();
});
document.addEventListener("keydown", event => {
  if (event.key !== "/" || event.ctrlKey || event.altKey || event.metaKey ||
      event.target.closest("input, select, textarea, [contenteditable]") ||
      document.querySelector("dialog[open]")) return;
  event.preventDefault();
  openFinder();
});

let displayedDay = planKey();
function refreshDay() {
  if (displayedDay === planKey()) return;
  displayedDay = planKey();
  if (path === "/" || path === "/meal-plan") renderPage();
}
document.addEventListener("visibilitychange", refreshDay);
setInterval(refreshDay, 30000);
