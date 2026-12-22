// Resolve URLs from the deployment root, including GitHub project sites.
export const base = new URL("../", import.meta.url);
document.querySelector("base").href = base.href;
export const siteUrl = path => new URL(path.replace(/^\//, ""), base).href;
export const [foods, groups] = await Promise.all(
  ["foods", "goals"].map(name => fetch(siteUrl(`data/${name}.json`)).then(r => r.json()))
);
for (const item of foods) if (item.image) item.image = siteUrl(item.image);
export const food = (id) => foods.find((f) => f.id === Number(id));
export const icon = (name, size = 20) =>
  `<svg class="icon" width="${size}" height="${size}" aria-hidden="true"><use href="${siteUrl("assets/icons.svg")}#${name}"/></svg>`;
export const param = (key) => new URLSearchParams(location.search).get(key);
// Prefix browser storage keys so this app can share an origin with other tools.
// Keep each local calendar day's plan separate, including pre-dashboard plans.
export function planKey() {
  const now = new Date();
  return "plan-" + [now.getFullYear(), now.getMonth()+1, now.getDate()].map(n => String(n).padStart(2,"0")).join("-");
}
const previousPlan = localStorage.getItem("nm-plan");
if (previousPlan && !localStorage.getItem("nm-" + planKey())) {
  localStorage.setItem("nm-" + planKey(), previousPlan);
  localStorage.removeItem("nm-plan");
}
export const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem("nm-" + (key === "plan" ? planKey() : key))) ?? fallback;
  } catch {
    return fallback;
  }
};
export const save = (key, value) =>
  localStorage.setItem("nm-" + (key === "plan" ? planKey() : key), JSON.stringify(value));
export const note =
  '<aside class="note">General information only, not medical advice. Consult a doctor or dietitian.</aside>';
export const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const options = (items, selected) =>
  items
    .map(
      (x) =>
        `<option ${String(x) === String(selected) ? "selected" : ""}>${esc(x)}</option>`,
    )
    .join("");
export const link = (url, label, style = "primary", ic = "arrow-right") =>
  `<a class="btn ${style}" href="${siteUrl(url)}">${label}${ic ? " " + icon(ic, 17) : ""}</a>`;
export const heading = (title, sub = "") =>
  `<div class="page-heading"><a class="back" href="./">${icon("chevron-left", 15)} Home</a><h1>${title}</h1><p>${sub}</p></div>`;
export const thumbnail = (f) =>
  f.image
    ? `<img src="${f.image}" alt="${esc(f.name)}" loading="lazy">`
    : '<span class="emoji" aria-label="rice">🍚</span>';
export const bookmark = (f) =>
  `<button type="button" class="round save ${read("favs", []).includes(f.id) ? "saved" : ""}" data-fav="${f.id}" aria-label="Bookmark ${esc(f.name)}" aria-pressed="${read("favs", []).includes(f.id)}">${icon("bookmark", 17)}</button>`;
export const enlarge = (f) => f.image ?
  `<button type="button" class="round enlarge" data-photo="${f.id}" aria-haspopup="dialog" title="Enlarge photo" aria-label="Enlarge photo of ${esc(f.name)}">${icon("expand",17)}</button>` : "";
export const card = (f) =>
  `<article class="food-card">${bookmark(f)}${enlarge(f)}<a href="./food?i=${f.id}"><div class="thumb">${thumbnail(f)}</div><div class="food-copy"><small>${f.category}</small><h3>${f.name}</h3><p>${f.calories} kcal / 100 g</p>
    <div class="split-macros">${["protein","carbs","fat"].map(key=>`<span><b>${f.macros[key]}g</b>${key}</span>`).join("")}</div>
    <span class="tag">${f.tags[0] || "Everyday food"}</span></div></a></article>`;
export const cards = (list) =>
  list.length
    ? `<div class="food-grid">${list.map(card).join("")}</div>`
    : '<div class="empty">No foods match this selection.</div>';
export const nutrients = {
  iron: "Iron",
  protein: "Protein",
  vitaminC: "Vitamin C",
  potassium: "Potassium",
  calcium: "Calcium",
};
export function notify(message) {
  const t = document.querySelector("#toast");
  t.textContent = message;
  t.classList.add("on");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => t.classList.remove("on"), 2000);
}
