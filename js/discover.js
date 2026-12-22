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
  card,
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
function totals(entries) {
  const result = {calories:0, protein:0, carbs:0, fat:0};
  for (const {id,grams} of entries) {
    const item = food(id);
    if (!item) continue;
    for (const key of Object.keys(result)) {
      result[key] += (item.macros[key] ?? item[key]) * grams / 100;
    }
  }
  return result;
}
const portions = meal => meal.ingredients.map(([id,grams]) => ({id,grams}));
const rounded = n => Math.round(n * 10) / 10;

function dailyStats() {
  const plan = read("plan", []);
  const stats = totals(plan);
  const target = read("targets", null);
  const progress = key => target?.[key] ? Math.min(100,stats[key]*100/target[key]) : 0;
  const remaining = key => Math.max(0,rounded(target[key] - stats[key]));
  return `<div class="stat-head"><h2>Daily macros</h2><a href="./calculator">${target?"Edit":"Set"} targets ${icon("arrow-up-right",15)}</a></div>
    <div class="macro-grid"><div class="meter" style="--fill:${progress("calories")}%"><div>
    ${icon("flame",23)}<strong>${Math.round(stats.calories)}</strong>
    <span>${target?"of "+target.calories:""} kcal planned</span></div></div>
    <div class="macro-lines">${["protein","carbs","fat"].map(key=>`<div>
      <div><b>${key}</b><span>${rounded(stats[key])}${target?" / "+target[key]:""} g</span></div>
      <div class="rail"><i style="width:${progress(key)}%"></i></div></div>`).join("")}</div></div>
    <div class="stat-foot"><span>${target?remaining("protein")+" g protein · "+remaining("calories")+" kcal left":"Set targets to see how much is left."}</span><a href="./meal-plan">View plan →</a></div>`;
}
function suggestedMeal() {
  const target = read("targets",null);
  if (!target) return 1;
  const current = totals(read("plan",[]));
  if (current.protein >= target.protein) return -1;
  const options = meals.map((meal,i)=>({i,...totals(portions(meal))}))
    .filter(x=>x.calories <= target.calories-current.calories)
    .sort((a,b)=>Math.abs(target.protein-current.protein-a.protein)-Math.abs(target.protein-current.protein-b.protein));
  return options[0]?.i ?? -1;
}
function mealView(index) {
  const meal = meals[index];
  const stats = totals(portions(meal));
  const target = read("targets", null);
  const current = totals(read("plan",[]));
  let label = meal.stage;
  if (target && index === suggestedMeal()) label = "Closest protein match within calories";
  else if (target && stats.calories+current.calories > target.calories) label = "Above remaining calories";
  return `<div class="meal-content"><span class="meal-label">${label}</span><h2>${meal.title}</h2>
    <p>${meal.ingredients.map(([id,g])=>`<a href="./food?i=${id}">${g} g ${food(id).name}</a>`).join(" · ")}</p>
    <div class="meal-bottom"><strong>${Math.round(stats.calories)} kcal · ${rounded(stats.protein)} g protein</strong>
    <button class="btn" id="add-bowl">${icon("plus",15)} Add meal</button></div></div>`;
}
export function initHome() {
  const section = document.querySelector("#training-meals");
  let selected = Math.max(0,suggestedMeal());
  function refresh() {
    section.querySelectorAll("[data-meal]").forEach(button =>
      button.setAttribute("aria-pressed", Number(button.dataset.meal) === selected));
    const preview = section.querySelector(".meal-preview");
    preview.dataset.choice = selected;
    preview.innerHTML = mealView(selected);
    document.querySelector("#today-stats").innerHTML = dailyStats();
  }
  refresh();
  const add = entries => {
    save("plan",[...read("plan",[]),...entries]);
    refresh();
    notify("Added to today’s plan");
  };
  section.onclick = event => {
    const tab = event.target.closest("[data-meal]");
    if (tab) {
      selected = Number(tab.dataset.meal);
      refresh();
    } else if (event.target.closest("#add-bowl")) {
      add(portions(meals[selected]));
      section.querySelector("#add-bowl").outerHTML = link("/meal-plan","View plan");
    }
  };
  document.querySelector("#quick-plan").onsubmit = event => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    add([{id:Number(fields.get("food")),grams:Number(fields.get("grams"))}]);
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
  const today = new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"});
  return `<section class="campaign">
    <div class="campaign-copy">
      <div class="eyebrow"><i></i> Strength nutrition</div>
      <h1>Train heavy.<br><em>Fuel smart.</em></h1>
      <div class="campaign-actions">
        ${link("/calculator","Set my macros")}
        ${link("/quiz","Find my foods","outline","sparkles")}
      </div>
    </div>
  </section>
  <div class="dashboard-title"><div><span class="eyebrow">${icon("calendar-days",16)} ${today}</span><h2>Today’s training plan</h2></div>
  <a class="textlink" href="./meal-plan">Meal planner ${icon("arrow-up-right",17)}</a></div>
  <div class="training-board"><section id="today-stats" aria-live="polite"></section>
  <section id="training-meals" aria-label="Training meals">
    <div class="meal-tabs">${meals.map((meal,i)=>`<button data-meal="${i}">${meal.stage}</button>`).join("")}</div>
    <div class="meal-preview" aria-live="polite"></div>
  </section></div>
  <form id="quick-plan"><h2>${icon("plus",19)} Quick add</h2>
  <select aria-label="Choose food" name="food">${[...foods].sort((a,b)=>a.name.localeCompare(b.name)).map(f=>`<option value="${f.id}" ${f.id===7?"selected":""}>${f.name} · ${f.preparation}</option>`).join("")}</select>
  <label><input name="grams" aria-label="Grams" type="number" required min="1" max="2000" value="100"> g</label>
  <button class="btn primary">Add to plan</button></form>
  <nav class="training-goals" aria-label="Training goals">${groups[0].goals.map(goal=>
    `<a href="./recommendations?goal=${encodeURIComponent(goal.name)}">${goal.name} ${icon("arrow-up-right",15)}</a>`).join("")}</nav>
  <section class="section"><div class="section-head"><div><div class="eyebrow"><i></i> TRAINING TOOLS</div><h2>Your gym toolkit</h2></div><button class="quick-search" aria-label="Search foods" type="button" data-search>${icon("search",18)} Search foods <kbd>/</kbd></button></div><div class="tool-grid">${tools.map(([url, ic, title, copy, color]) => `<a class="tool ${color}" href="./${url}"><div class="tool-top"><span class="tool-icon">${icon(ic, 26)}</span>${icon("arrow-up-right", 18)}</div><h3>${title}</h3><p>${copy}</p></a>`).join("")}</div></section>
 <section class="section"><div class="section-head"><h2>New in Food Explorer</h2>
   <a href="./explore?show=new" class="textlink">Browse all additions ${icon("arrow-right",16)}</a></div>
   <div class="food-grid new-arrivals">${[25,29,36,28,41,50].map(id=>card(food(id))).join("")}</div></section>
 <section class="section" id="featured-foods" aria-label="Featured foods"></section>
 <section class="section daily"><div class="daily-feature"><div><div class="eyebrow">${icon("calendar-days", 15)} FOOD OF THE DAY</div><h2>${f.name}</h2><p>${f.health_benefits}</p><a class="textlink" href="./food?i=${f.id}">Explore food ${icon("arrow-right", 15)}</a></div><div class="day-thumb">${thumbnail(f)}</div></div><div class="fact"><span class="eyebrow">${icon("lightbulb", 17)} DID YOU KNOW?</span><h2>A bite of knowledge</h2><p>${facts[day % facts.length]}</p></div></section>`;
}
export function explorer() {
  return (
    heading(
      "Food Explorer",
      "Build your plate by calories, protein density and dietary preferences. All values per 100 g unless ranked.",
    ) +
    `<div class="chips food-lanes" role="group" aria-label="Browse by training goal">
      ${["All foods","New foods", ...groups[0].goals.map(goal=>goal.name)].map((label,index)=>
        `<button class="chip" data-lane="${index}">${label}</button>`).join("")}
    </div><label class="density"><input id="density" type="checkbox" ${param("sort")==="protein"?"checked":""}> Rank by protein per 100 kcal</label><div class="searchbox">${icon("search")}<input id="query" type="search" placeholder="Search foods by name" aria-label="Search foods by name"></div><div class="explorer-layout"><aside class="panel filters"><h3>${icon("sliders-horizontal")} Filters</h3><label>Food group<select id="group">${options(["All groups", ...new Set(foods.map((f) => f.category))])}</select></label><label>Calories per 100 g<select id="kcal">${options(["Any range", "Under 100 kcal", "100–199 kcal", "200 kcal and above"])}</select></label><fieldset><legend>Diet and nutrients</legend>${["High protein", "Low carb", "High fibre", "Vegan", "Vegetarian"].map(check).join("")}</fieldset><fieldset><legend>Exclude allergens</legend>${["nuts", "dairy", "gluten", "shellfish", "fish", "soy", "egg"].map(check).join("")}</fieldset><button class="textlink" id="reset">Clear filters</button></aside><div><p id="count" aria-live="polite"></p><div id="results"></div></div></div><aside id="comparison-tray" aria-label="Foods to compare" hidden></aside>`
  );
}
function check(name) {
  return `<label class="check"><input type="checkbox" value="${name}"> ${name}</label>`;
}
export function initExplorer() {
  const lanes = document.querySelector(".food-lanes");
  let active = param("show") === "new" ? 1 : 0;
  const selected = new Set();
  const results = document.querySelector("#results");
  const tray = document.querySelector("#comparison-tray");

  function refreshSelection() {
    results.querySelectorAll("[data-pick]").forEach(button => {
      const chosen = selected.has(Number(button.dataset.pick));
      button.setAttribute("aria-pressed", chosen);
      button.innerHTML = chosen ? icon("check", 15)+" Selected" : icon("plus",15)+" Compare";
    });
    tray.hidden = !selected.size;
    const ids = [...selected];
    tray.innerHTML = ids.map(id => `<button class="chip" data-remove-pick="${id}" aria-label="Remove ${food(id).name} from comparison">${food(id).name} ${icon("x",14)}</button>`).join("") +
      (ids.length > 1 ? link("/compare?foods="+ids.join(","), "Compare "+ids.length) : '<small>Select one more food</small>');
  }
  results.onclick = event => {
    const button = event.target.closest("[data-pick]");
    if (!button) return;
    const id = Number(button.dataset.pick);
    if (selected.has(id)) selected.delete(id);
    else if (selected.size < 3) selected.add(id);
    else return notify("Remove a food to compare another one");
    refreshSelection();
  };
  tray.onclick = event => {
    const button = event.target.closest("[data-remove-pick]");
    if (!button) return;
    selected.delete(Number(button.dataset.removePick));
    refreshSelection();
  };
  lanes.onclick = event => {
    const button = event.target.closest("[data-lane]");
    if (!button) return;
    active = Number(button.dataset.lane);
    update();
  };
  const update = () => {
    let q = document.querySelector("#query").value.trim().toLowerCase(),
      g = document.querySelector("#group").value,
      k = document.querySelector("#kcal").selectedIndex,
      filters = [...document.querySelectorAll(".filters input:checked")].map(
        (e) => e.value,
      );
    lanes.querySelectorAll("button").forEach(button =>
      button.setAttribute("aria-pressed", Number(button.dataset.lane) === active));
    const goal = groups[0].goals[active - 2];
    const list = foods.filter(
      (f) =>
        (active !== 1 || f.fdcId) &&
        (!goal || goal.foods.includes(f.id)) &&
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
    if (!ranked) list.sort((a,b) => a.name.localeCompare(b.name));
    if (ranked) list.sort((a,b) => density(b) - density(a));
    document.querySelector("#count").textContent = list.length + " foods";
    document.querySelector("#results").innerHTML = cards(list);
    results.querySelectorAll(".food-card").forEach((card,i) => {
      const button = document.createElement("button");
      button.className = "compare-pick";
      button.dataset.pick = list[i].id;
      button.setAttribute("aria-label","Compare "+list[i].name);
      card.append(button);
    });
    refreshSelection();
    if (ranked) document.querySelectorAll("#results .food-copy p").forEach((p,i) => {
      p.textContent = density(list[i]).toFixed(1) + " g protein / 100 kcal";
    });
  };
  document.querySelector("#main").oninput = update;
  document.querySelector("#reset").onclick = () => {
    active = 0;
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
      "Fuel by goal",
      "Choose your training phase or find foods that fit your routine.",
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
  return `<a class="back" href="./explore">${icon("chevron-left", 16)} Food Explorer</a><div class="detail-grid"><div class="detail-photo">${thumbnail(f)}${enlarge(f)}</div><section><div class="eyebrow">${f.category}</div><h1>${f.name}</h1><p>${f.preparation} · Per ${f.serving}</p><div class="chips">${f.tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div><h2>Why it’s good for you</h2><p>${f.health_benefits}</p><div class="portion">
      <label>Serving (g)<input type="number" id="portion-size" value="100" min="1" max="2000" required></label>
      <output id="portion-macros" aria-live="polite"></output>
      ${m.protein >= 10 ? `<button type="button" class="chip" id="protein-portion">Calculate portion for 25 g protein</button>` : ""}
      </div>
      <div class="actions"><button class="btn primary" data-add="${f.id}">${icon("plus", 16)} Add to meal plan</button>${bookmark(f)}</div></section></div><div class="two-col"><section class="panel"><h2>Macro breakdown</h2><strong>${f.calories} kcal</strong> per 100 g<div class="rings">${["protein", "carbs", "fat"].map((v, i) => `<div><div class="ring" style="--pct:${(energies[i] / sum) * 100}%;--ring:${["#ff602e", "#32bda7", "#a999ff"][i]}"><b>${m[v]} g</b></div>${v}</div>`).join("")}</div><p>Fibre ${m.fibre} g · Sugar ${m.sugar} g</p><small>Rings show approximate shares of energy from macros.</small></section><section class="panel"><h2>Vitamins and minerals</h2>${Object.entries(
    f.micronutrients,
  )
    .map(
      ([k, v]) =>
        `<div class="line"><span>${nutrients[k]}</span><b>${v} mg</b></div>`,
    )
    .join(
      "",
    )}<p>Allergens flagged: ${f.allergens.join(", ") || "none"}</p>${f.fdcId ? `<a class="textlink" href="https://fdc.nal.usda.gov/food-details/${f.fdcId}/nutrients">USDA nutrient record ↗</a>` : ""}</section></div>`;
}

export function initPortion() {
  const amount = document.querySelector("#portion-size");
  if (!amount) return;
  const item = food(param("i"));
  const output = document.querySelector("#portion-macros");
  amount.oninput = () => {
    const valid = amount.validity.valid;
    document.querySelector("[data-add]").disabled = !valid;
    if (!valid) {
      output.textContent = "Enter 1–2000 whole grams";
      return;
    }
    const scale = amount.valueAsNumber / 100;
    output.innerHTML = ["calories","protein","carbs","fat"].map(key =>
      `<span><b>${rounded((item.macros[key] ?? item[key])*scale)}</b>${key==="calories"?"kcal":key+" (g)"}</span>`
    ).join("");
  };
  const preset = document.querySelector("#protein-portion");
  if (preset) preset.onclick = () => {
    amount.value = Math.round(2500 / item.macros.protein);
    amount.oninput();
  };
  amount.oninput();
}
