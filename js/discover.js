import {
  foods,
  food,
  groups,
  icon,
  param,
  read,
  save,
  notify,
  note,
  esc,
  options,
  link,
  heading,
  thumbnail,
  enlarge,
  bookmark,
  cards,
  nutrients,
} from "./common.js";
const tools = [
  ["explore?sort=protein", "dumbbell", "Protein finder", "Rank foods by protein per 100 kcal.", "mint"],
  ["calculator", "calculator", "Macro calculator", "Set daily targets for a cut, bulk or maintenance.", "peach"],
  ["meal-plan", "notebook-pen", "Meal planner", "Check your meals against your targets.", "lilac"],
  ["compare", "scale", "Compare foods", "Compare calories and macros side by side.", "yellow"],
];

// Gram amounts refer to the preparation on each food profile.
const meals = [
  {stage:"Pre-workout", title:"Banana oat bowl", ingredients:[[4,40],[3,100],[9,100]]},
  {stage:"Post-workout", title:"Chicken & rice bowl", ingredients:[[7,120],[15,160],[12,80]]},
  {stage:"Plant-based", title:"Tofu quinoa bowl", ingredients:[[11,150],[20,130],[19,80]]},
];
function mealView(meal) {
  const total = key => Math.round(meal.ingredients.reduce((sum,[id,grams]) => {
    const item = food(id);
    return sum + (item.macros[key] ?? item[key]) * grams / 100;
  },0));
  return `<div><h3>${meal.title}</h3><p>${meal.ingredients.map(([id,g]) =>
    `<a href="./food?i=${id}">${g} g ${food(id).name}</a>`).join(" · ")}</p></div>
    <dl>${["calories","protein","carbs","fat"].map(key =>
    `<div><dt>${key}</dt><dd>${total(key)}${key==="calories"?" kcal":" g"}</dd></div>`).join("")}</dl>
    <button class="btn primary" id="add-bowl">${icon("plus",16)} Add to plan</button>`;
}
export function initHome() {
  const section = document.querySelector("#training-meals");
  let selected = 1;
  section.onclick = event => {
    const tab = event.target.closest("[data-meal]");
    if (tab) {
      selected = Number(tab.dataset.meal);
      section.querySelectorAll("[data-meal]").forEach(button =>
        button.setAttribute("aria-pressed", button === tab));
      section.querySelector(".meal-preview").innerHTML = mealView(meals[selected]);
    }
    if (event.target.closest("#add-bowl")) {
      const entries = meals[selected].ingredients.map(([id,grams]) => ({id,grams}));
      save("plan", [...read("plan",[]), ...entries]);
      notify("Meal added to your plan");
      event.target.closest("#add-bowl").outerHTML = link("/meal-plan","View plan");
    }
  };
}
export function home() {
  // Use the local calendar day so both homepage features rotate at midnight.
  const day = Math.floor(
      (Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000,
    ),
    f = foods[day % foods.length];
  const facts = [
    "Pairing plant-based iron with vitamin C helps your body absorb more iron.",
    "Oats contain beta-glucan, a soluble fibre that helps support healthy cholesterol levels.",
    "The orange colour in sweet potatoes comes from beta-carotene, which your body can turn into vitamin A.",
  ];
  return `<section class="hero"><div class="hero-text"><span class="eyebrow hero-label">${icon("dumbbell",19)} STRENGTH NUTRITION</span>
  <h1>Fuel your<br><em>next lift.</em></h1>
  <p>Plan your macros, find protein-rich foods and build meals around your training.</p>
  <div class="actions">${link("/calculator","Set my macros")}${link("/quiz","Take the quiz","outline","sparkles")}</div></div>
  <div class="hero-art" role="img" aria-label="Chicken, rice and broccoli bowl with gym equipment"></div></section>
  <nav class="training-goals" aria-label="Training goals">${groups[0].goals.map(goal=>
    `<a href="./recommendations?goal=${encodeURIComponent(goal.name)}">${goal.name} ${icon("arrow-up-right",15)}</a>`).join("")}</nav>
  <section class="section"><div class="section-head"><div><div class="eyebrow"><i></i> TRAINING TOOLS</div><h2>Your gym toolkit</h2></div><button class="quick-search" aria-label="Search foods" type="button" data-search>${icon("search",18)} Search foods <kbd>/</kbd></button></div><div class="tool-grid">${tools.map(([url, ic, title, copy, color]) => `<a class="tool ${color}" href="./${url}"><div class="tool-top"><span class="tool-icon">${icon(ic, 26)}</span>${icon("arrow-up-right", 18)}</div><h3>${title}</h3><p>${copy}</p></a>`).join("")}</div></section>
 <section class="section panel" id="training-meals">
 <div class="section-head"><h2>Training meals</h2><div class="chips">${meals.map((meal,i)=>
 `<button class="chip" data-meal="${i}" aria-pressed="${i===1}">${meal.stage}</button>`).join("")}</div></div>
 <div class="meal-preview" aria-live="polite">${mealView(meals[1])}</div></section>
 <section class="section" id="featured-foods" aria-label="Featured foods"></section>
 <section class="section daily"><div class="daily-feature"><div><div class="eyebrow">${icon("calendar-days", 15)} FOOD OF THE DAY</div><h2>${f.name}</h2><p>${f.health_benefits}</p><a class="textlink" href="./food?i=${f.id}">Explore food ${icon("arrow-right", 15)}</a></div><div class="day-thumb">${thumbnail(f)}</div></div><div class="fact"><span class="eyebrow">${icon("lightbulb", 17)} DID YOU KNOW?</span><h2>A bite of knowledge</h2><p>${facts[day % facts.length]}</p></div></section>`;
}
export function explorer() {
  return (
    heading(
      "Food Explorer",
      "Search the encyclopedia and filter foods by what matters to you.",
    ) +
    `<label class="density"><input id="density" type="checkbox" ${param("sort")==="protein"?"checked":""}> Rank by protein per 100 kcal</label><div class="searchbox">${icon("search")}<input id="query" type="search" placeholder="Search foods by name" aria-label="Search foods by name"></div><div class="explorer-layout"><aside class="panel filters"><h3>${icon("sliders-horizontal")} Filters</h3><label>Food group<select id="group">${options(["All groups", ...new Set(foods.map((f) => f.category))])}</select></label><label>Calories per 100 g<select id="kcal">${options(["Any range", "Under 100 kcal", "100–199 kcal", "200 kcal and above"])}</select></label><fieldset><legend>Diet and nutrients</legend>${["High protein", "Low carb", "High fibre", "Vegan", "Vegetarian"].map(check).join("")}</fieldset><fieldset><legend>Exclude allergens</legend>${["nuts", "dairy", "gluten", "shellfish", "fish", "soy", "egg"].map(check).join("")}</fieldset><button class="textlink" id="reset">Clear filters</button></aside><div><p id="count" aria-live="polite"></p><div id="results"></div></div></div>`
  );
}
function check(name) {
  return `<label class="check"><input type="checkbox" value="${name}"> ${name}</label>`;
}
export function initExplorer() {
  const update = () => {
    let q = document.querySelector("#query").value.trim().toLowerCase(),
      g = document.querySelector("#group").value,
      k = document.querySelector("#kcal").selectedIndex,
      filters = [...document.querySelectorAll(".filters input:checked")].map(
        (e) => e.value,
      );
    const list = foods.filter(
      (f) =>
        f.name.toLowerCase().includes(q) &&
        (g === "All groups" || f.category === g) &&
        [
          true,
          f.calories < 100,
          f.calories >= 100 && f.calories < 200,
          f.calories >= 200,
        ][k] &&
        filters.every((v) =>
          v === "Vegetarian"
            ? f.vegetarian
            : v === v.toLowerCase()
              ? !f.allergens.includes(v)
              : f.tags.includes(v),
        ),
    );
    const density = f => f.macros.protein * 100 / f.calories;
    const ranked = document.querySelector("#density").checked;
    if (ranked) list.sort((a,b) => density(b) - density(a));
    document.querySelector("#count").textContent = list.length + " foods";
    document.querySelector("#results").innerHTML = cards(list);
    if (ranked) document.querySelectorAll("#results .food-copy p").forEach((p,i) => {
      p.textContent = density(list[i]).toFixed(1) + " g protein / 100 kcal";
    });
  };
  document.querySelector("#main").oninput = update;
  document.querySelector("#reset").onclick = () => {
    document.querySelector("#density").checked = false;
    document
      .querySelectorAll(".filters input")
      .forEach((e) => (e.checked = false));
    document
      .querySelectorAll(".filters select")
      .forEach((e) => (e.selectedIndex = 0));
    document.querySelector("#query").value = "";
    update();
  };
  update();
}
export function recommendations() {
  let current = groups.find((g) => g.name === param("group")) || groups[0],
    goal =
      current.goals.find((g) => g.name === param("goal")) || current.goals[0];
  const url = (g, n) =>
    "/recommendations?group=" +
    encodeURIComponent(g.name) +
    (n ? "&goal=" + encodeURIComponent(n.name) : "");
  return (
    '<div class="rec-intro">' + heading(
      "Find foods for me",
      "Explore recommendations for your goals, lifestyle and stage of life.",
    ) +
    `<div id="goal-wall" data-foods="${goal.foods.join(',')}"></div></div><nav class="chips" aria-label="Goal categories">${groups.map((g) => `<a class="chip ${g === current ? "active" : ""}" href=".${url(g)}">${icon(g.icon, 17)} ${g.name}</a>`).join("")}</nav><div class="rec-layout"><aside class="panel"><h3>${current.name}</h3>${current.goals.map((n) => `<a class="goal ${n === goal ? "active" : ""}" href=".${url(current, n)}">${n.name} ${icon("arrow-right", 15)}</a>`).join("")}</aside><section><h2>${goal.name}</h2><p>${goal.reason}</p><p class="tip">${icon("lightbulb", 18)} ${goal.tip}</p>${note}${cards(goal.foods.map(food))}</section></div>`
  );
}
export function detail() {
  const f = food(param("i"));
  if (!f) return heading("Food not found") + link("/explore", "Browse foods");
  const m = f.macros,
    energies = [m.protein * 4, m.carbs * 4, m.fat * 9],
    sum = energies.reduce((a, b) => a + b, 0);
  return `<a class="back" href="./explore">${icon("chevron-left", 16)} Food Explorer</a><div class="detail-grid"><div class="detail-photo">${thumbnail(f)}${enlarge(f)}</div><section><div class="eyebrow">${f.category}</div><h1>${f.name}</h1><p>${f.preparation} · Per ${f.serving}</p><div class="chips">${f.tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div><h2>Why it’s good for you</h2><p>${f.health_benefits}</p><div class="actions"><button class="btn primary" data-add="${f.id}">${icon("plus", 16)} Add to meal plan</button>${bookmark(f)}</div></section></div><div class="two-col"><section class="panel"><h2>Macro breakdown</h2><strong>${f.calories} kcal</strong> per 100 g<div class="rings">${["protein", "carbs", "fat"].map((v, i) => `<div><div class="ring" style="--pct:${(energies[i] / sum) * 100}%;--ring:${["#33764f", "#da743c", "#9274aa"][i]}"><b>${m[v]} g</b></div>${v}</div>`).join("")}</div><p>Fibre ${m.fibre} g · Sugar ${m.sugar} g</p><small>Rings show approximate shares of energy from macros.</small></section><section class="panel"><h2>Vitamins and minerals</h2>${Object.entries(
    f.micronutrients,
  )
    .map(
      ([k, v]) =>
        `<div class="line"><span>${nutrients[k]}</span><b>${v} mg</b></div>`,
    )
    .join(
      "",
    )}<p>Allergens flagged: ${f.allergens.join(", ") || "none"}</p></section></div>`;
}
