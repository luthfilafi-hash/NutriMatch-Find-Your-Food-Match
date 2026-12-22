import {
  planKey,
  param,
  foods,
  food,
  groups,
  icon,
  read,
  save,
  note,
  options,
  link,
  heading,
  cards,
  nutrients,
  notify,
} from "./common.js";
const byId = (id) => document.getElementById(id);
const field = (title, content) => `<label>${title}${content}</label>`;
const sel = (id, list, val) =>
  `<select id="${id}">${options(list, val)}</select>`;
const foodSelect = (id, selected, empty = "Choose a food") =>
  `<select aria-label="${empty}" id="${id}"><option value="">${empty}</option>${foods.map((f) => `<option value="${f.id}" ${f.id == selected ? "selected" : ""}>${f.name}</option>`).join("")}</select>`;
export function compare() {
  const requested = (param("foods") || "").split(",").map(Number).filter(id => food(id));
  const ids = [...new Set(requested)].slice(0,3);
  const initial = ids.length >= 2 ? [ids[0],ids[1],ids[2] || 0] : [7,2,0];
  return (
    heading(
      "Compare foods",
      "Compare two or three 100 g portions and see how much protein each delivers per calorie.",
    ) +
    `<div class="panel"><div class="compare-select">${initial.map((id, i) => field("Food " + (i + 1), foodSelect("compare" + i, id, i === 2 ? "Optional third food" : "Choose a food"))).join("")}</div><div id="comparison" aria-live="polite"></div></div>`
  );
}
export function initCompare() {
  function update() {
    const list = [
      ...new Set(
        [0, 1, 2].map((i) => food(byId("compare" + i).value)).filter(Boolean),
      ),
    ];
    if (list.length < 2) {
      byId("comparison").innerHTML =
        "<p>Choose at least two different foods.</p>";
      return;
    }
    byId("comparison").innerHTML =
      `<div class="table-scroll"><table><thead><tr><th>Nutrient</th>${list.map((f) => `<th>${f.name}</th>`).join("")}</tr></thead><tbody>${[
        "calories",
        "protein",
        "Protein per 100 kcal",
        "carbs",
        "fat",
        "fibre",
        "sugar",
        "iron",
        "vitaminC",
        "potassium",
        "calcium",
      ]
        .map((key) => {
          const values = list.map(
              (f) => key === "Protein per 100 kcal" ? Math.round(f.macros.protein * 1000 / f.calories) / 10 : f[key] ?? f.macros[key] ?? f.micronutrients[key],
            ),
            unit =
              key === "calories"
                ? "kcal"
                : key in list[0].micronutrients
                  ? "mg"
                  : "g";
          return `<tr><th>${nutrients[key] || key}</th>${values.map((v, i) => `<td>${v} ${unit}<div class="rail"><i style="width:${(100 * v) / (Math.max(...values) || 1)}%;background:${["#fb622f","#27a991","#9384ea"][i]}"></i></div></td>`).join("")}</tr>`;
        })
        .join("")}</tbody></table></div>`;
  }
  document.querySelector(".compare-select").onchange = update;
  update();
}
export function leaders() {
  return (
    heading(
      "Nutrient leaderboards",
      "The top 10 foods in this collection for each nutrient, ranked per 100 g.",
    ) +
    `<div class="panel">${field("Rank by nutrient", sel("nutrient", Object.values(nutrients)))}<div id="ranking"></div></div>`
  );
}
export function initLeaders() {
  const update = () => {
    const key = Object.keys(nutrients)[byId("nutrient").selectedIndex],
      v = (f) => f.micronutrients[key] ?? f.macros[key],
      list = [...foods].sort((a, b) => v(b) - v(a)).slice(0, 10);
    byId("ranking").innerHTML = list
      .map(
        (f, i) =>
          `<a class="rank" href="./food?i=${f.id}"><strong>${i + 1}</strong><span>${f.name}<span class="rail"><i style="width:${(100 * v(f)) / v(list[0])}%"></i></span></span><b>${v(f)} ${key === "protein" ? "g" : "mg"}</b></a>`,
      )
      .join("");
  };
  byId("nutrient").onchange = update;
  update();
}
const activities = [
  "Sedentary",
  "Lightly active",
  "Moderately active",
  "Very active",
  "Extremely active",
];
export function calculator() {
  const inp = (id, min, max, v) =>
    `<input required type="number" id="${id}" min="${min}" max="${max}" value="${v}" step="${id === "age" ? 1 : 0.1}">`;
  return (
    heading(
      "Macro calculator",
      "Set a daily calorie and macro target for maintenance, a cut or a lean bulk.",
    ) +
    `<div class="two-col"><form class="panel" id="calc"><h2>Training profile</h2><div class="form-grid">${field("Age (years)", inp("age", 18, 100, 30))}${field("Sex used in equation", sel("sex", ["Female", "Male"]))}${field("Weight (kg)", inp("weight", 35, 300, 70))}${field("Height (cm)", inp("height", 120, 230, 170))}${field("Activity level", sel("activity", activities, activities[1]))}${field("Goal", sel("target", ["Maintenance", "Cut (−250 kcal)", "Lean bulk (+250 kcal)"]))}</div><button class="btn primary">Calculate targets ${icon("arrow-right", 16)}</button></form><section id="calc-result" class="panel" aria-live="polite"></section></div>${note}<p class="fine">Adult estimates exclude pregnancy and breastfeeding. Energy needs vary. Macro estimates use 25% protein, 45% carbohydrates and 30% fat.</p>`
  );
}
function targetView(t) {
  return t
    ? `<h2>Daily targets</h2><h3 class="big-number">${t.calories} <small>kcal</small></h3>${["protein", "carbs", "fat"].map((n) => `<div class="line"><span>${n}</span><b>${t[n]} g</b></div>`).join("")}<p>These targets are saved to your meal planner.</p>${link("/meal-plan", "Open meal planner", "outline")}`
    : "<h2>Daily targets</h2><p>Enter your details and calculate to see your estimated calories, protein, carbohydrates and fat.</p>";
}
export function initCalc() {
  byId("calc-result").innerHTML = targetView(read("targets", null));
  byId("calc").onsubmit = (e) => {
    e.preventDefault();
    const val = (k) => Number(byId(k).value),
      bmr =
        10 * val("weight") +
        6.25 * val("height") -
        5 * val("age") +
        (byId("sex").selectedIndex ? 5 : -161),
      cal = Math.round(
        bmr * [1.2, 1.375, 1.55, 1.725, 1.9][byId("activity").selectedIndex] +
          [0, -250, 250][byId("target").selectedIndex],
      ),
      t = {
        calories: cal,
        protein: Math.round((cal * 0.25) / 4),
        carbs: Math.round((cal * 0.45) / 4),
        fat: Math.round((cal * 0.3) / 9),
      };
    save("targets", t);
    byId("calc-result").innerHTML = targetView(t);
  };
}
export function planner() {
  const dates = Object.keys(localStorage)
    .filter(key => /^nm-plan-\d{4}-\d{2}-\d{2}$/.test(key))
    .map(key => key.slice(8))
    .filter(date => date < planKey().slice(5) && read("plan-"+date,[]).length)
    .sort().reverse();
  return (
    heading(
      "Meal planner",
      "Build a day of meals and track the total against your daily targets.",
    ) +
    `<div class="two-col"><section class="panel"><h2>Your foods</h2><form id="addmeal"><div class="form-grid">${field("Food", foodSelect("mealfood", 1))}${field("Amount (grams)", '<input type="number" min="1" max="2000" step="1" required id="grams" value="100">')}</div><button class="btn primary">${icon("plus", 16)} Add food</button></form><div id="meal-list"></div>${dates.length ? `<details class="previous"><summary>Previous plans</summary><label>Choose a date<select id="past-date">${options(dates)}</select></label><div id="past-foods"></div><button id="reuse" class="btn outline">Add these foods to today</button></details>` : ""}</section><section class="panel" id="totals"></section></div>`
  );
}
// Nutrient totals always use the catalogue reference weight of 100 grams.
export function initPlanner() {
  function update() {
    const plan = read("plan", []).filter((x) => food(x.id)),
      t = read("targets", null);
    byId("meal-list").innerHTML = plan.length
      ? plan
          .map(
            (x, i) =>
              `<div class="line"><a href="./food?i=${x.id}">${food(x.id).name}</a><span>${x.grams} g <button type="button" class="round" data-remove="${i}" aria-label="Remove ${food(x.id).name}">${icon("trash-2", 15)}</button></span></div>`,
          )
          .join("")
      : "<p>Your plan is empty. Add a food to start.</p>";
    byId("totals").innerHTML =
      "<h2>Daily totals</h2>" +
      ["calories", "protein", "carbs", "fat", "fibre", "sugar"]
        .map((n) => {
          const val = plan.reduce(
              (a, x) =>
                a + ((food(x.id)[n] ?? food(x.id).macros[n]) * x.grams) / 100,
              0,
            ),
            target = t?.[n];
          return `<div class="line"><span>${n}</span><b>${Math.round(val * 10) / 10}${target ? " / " + target : ""} ${n === "calories" ? "kcal" : "g"}</b></div>${target ? `<div class="rail"><i style="width:${Math.min(100, (val / target) * 100)}%"></i></div>` : ""}`;
        })
        .join("") +
      `<p><a class="textlink" href="./calculator">${t ? "Update" : "Calculate"} daily targets ${icon("arrow-right", 15)}</a></p>`;
  }
  if (byId("past-date")) {
    const previous = () => read("plan-"+byId("past-date").value,[]).filter(x=>food(x.id));
    byId("past-date").onchange = () => {
      byId("past-foods").textContent = previous().map(x=>food(x.id).name+" · "+x.grams+" g").join(", ");
      byId("reuse").disabled = false;
    };
    byId("past-date").onchange();
    byId("reuse").onclick = () => {
      save("plan",[...read("plan",[]),...previous()]);
      byId("reuse").disabled = true;
      update();
    };
  }
  byId("addmeal").onsubmit = (e) => {
    e.preventDefault();
    if (!food(byId("mealfood").value)) {
      notify("Choose a food first");
      return;
    }
    save("plan", [
      ...read("plan", []),
      {
        id: Number(byId("mealfood").value),
        grams: Number(byId("grams").value),
      },
    ]);
    update();
  };
  byId("meal-list").onclick = (e) => {
    const btn = e.target.closest("[data-remove]");
    if (btn) {
      save(
        "plan",
        read("plan", []).filter((_, i) => i !== Number(btn.dataset.remove)),
      );
      update();
    }
  };
  update();
}
export function quiz() {
  return (
    heading(
      "Find your training foods",
      "Answer four quick questions to find foods that fit your routine.",
    ) + '<section id="quizbox" class="panel quiz"></section>'
  );
}
export function initQuiz() {
  const goals = groups.flatMap((g) => g.goals),
    questions = [
      "What’s your main goal?",
      "Which diet fits you?",
      "Any allergens to exclude?",
      "How active are you?",
    ],
    answers = [goals[0].name, "No preference", [], activities[1]];
  let step = 0;
  function render() {
    const box = byId("quizbox");
    if (step === 4) {
      const goal = goals.find((g) => g.name === answers[0]),
        activity = activities.indexOf(answers[3]),
        eligible = foods.filter(
          (f) =>
            (answers[1] === "Vegan"
              ? f.vegan
              : answers[1] === "Vegetarian"
                ? f.vegetarian
                : true) && !f.allergens.some((a) => answers[2].includes(a)),
        );
      // Dietary exclusions are applied first. A goal match outweighs the activity bonus.
      const score = (f) =>
        (goal.foods.includes(f.id) ? 100 : 0) +
        (activity >= 2
          ? Math.min(f.macros.carbs, 40) / 4 +
            Math.min(f.macros.protein, 25) / 5
          : f.macros.fibre);
      box.innerHTML = `<span class="eyebrow">YOUR FOOD MATCHES</span><h2>${answers[0]}</h2><p>${goal.reason} ${activity >= 2 ? "Carbohydrate and protein sources are prioritised for your activity level." : "Fibre-rich foods are prioritised for your activity level."}</p><p class="tip">${goal.tip}</p>${note}${cards(eligible.sort((a, b) => score(b) - score(a)).slice(0, 8))}<button id="again" class="btn outline">Retake quiz</button>`;
      byId("again").onclick = () => {
        step = 0;
        render();
      };
      return;
    }
    const list = [
      goals.map((g) => g.name),
      ["No preference", "Vegetarian", "Vegan"],
      ["nuts", "dairy", "gluten", "shellfish", "fish", "soy", "egg"],
      activities,
    ][step];
    box.innerHTML = `<span class="eyebrow">QUESTION ${step + 1} OF 4</span><div class="rail"><i style="width:${(step + 1) * 25}%"></i></div><h2>${questions[step]}</h2>${step === 2 ? "<p>Choose all that apply, or continue with none selected.</p>" : ""}${step === 0 ? sel("answer", list, answers[0]) : `<div class="quiz-choices">${list.map((a) => `<label class="check"><input type="${step === 2 ? "checkbox" : "radio"}" name="choice" value="${a}" ${(step === 2 ? answers[2].includes(a) : answers[step] === a) ? "checked" : ""}>${a}</label>`).join("")}</div>`}<div class="actions">${step ? '<button class="btn outline" id="prev">Back</button>' : ""}<button class="btn primary" id="next">${step === 3 ? "Show my foods" : "Continue"} ${icon("arrow-right", 16)}</button></div>`;
    const record = () => {
      answers[step] =
        step === 0
          ? byId("answer").value
          : step === 2
            ? [...box.querySelectorAll("input:checked")].map((x) => x.value)
            : box.querySelector("input:checked").value;
    };
    byId("next").onclick = () => {
      record();
      step++;
      render();
    };
    if (step)
      byId("prev").onclick = () => {
        record();
        step--;
        render();
      };
  }
  render();
}
