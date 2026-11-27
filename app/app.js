// DealHound app: wires the controls to the deal list and the hash routes.
// List view at #/ (or no hash); one deal's page at #/deal/<id>.

import { DEALS, CATEGORIES, STORES, CHECKED_LABEL } from "./deals.js";
import {
  applyFilters,
  sortDeals,
  discountPct,
  averageDiscount,
  bestDeal,
} from "./filters.js";
import { renderStats, renderList, renderDetail } from "./render.js";

const state = {
  query: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  sort: "verdict",
};

const grid = document.getElementById("deal-grid");
const countLine = document.getElementById("result-count");
const listView = document.getElementById("list-view");
const detailView = document.getElementById("detail-view");
const searchInput = document.getElementById("search");
const storeSelect = document.getElementById("store-filter");
const discountSelect = document.getElementById("discount-filter");
const sortSelect = document.getElementById("sort-select");
const categoryRow = document.getElementById("category-row");

function currentDeals() {
  return sortDeals(applyFilters(DEALS, state), state.sort);
}

function refresh() {
  const shown = currentDeals();
  renderList(grid, shown);
  const total = DEALS.length;
  countLine.textContent =
    shown.length === total
      ? "Showing all " + total + " deals"
      : "Showing " + shown.length + " of " + total + " deals";
}

function buildCategoryChips() {
  const all = ["All", ...CATEGORIES];
  for (const name of all) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip" + (name === "All" ? " chip-active" : "");
    chip.textContent = name;
    chip.dataset.category = name;
    chip.addEventListener("click", () => {
      state.category = name;
      for (const other of categoryRow.querySelectorAll(".chip")) {
        other.classList.toggle(
          "chip-active",
          other.dataset.category === name,
        );
      }
      refresh();
    });
    categoryRow.append(chip);
  }
}

function buildStoreOptions() {
  for (const store of STORES) {
    const option = document.createElement("option");
    option.value = store;
    option.textContent = store;
    storeSelect.append(option);
  }
}

function showRoute() {
  const hash = window.location.hash || "#/";
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) {
    const deal = DEALS.find((item) => item.id === match[1]);
    listView.hidden = true;
    detailView.hidden = false;
    renderDetail(detailView, deal || null);
    window.scrollTo(0, 0);
  } else {
    detailView.hidden = true;
    listView.hidden = false;
    refresh();
  }
}

function fillHero() {
  const top = bestDeal(DEALS);
  if (!top) return;
  document.getElementById("hero-name").textContent = top.name;
  document.getElementById("hero-store").textContent = top.store;
  document.getElementById("hero-price").textContent =
    "$" + top.sale.toFixed(2).replace(/\.00$/, "");
  document.getElementById("hero-was").textContent =
    "was $" + top.usual.toFixed(2).replace(/\.00$/, "");
  document.getElementById("hero-off").textContent =
    "-" + discountPct(top) + "%";
  const heroLink = document.getElementById("hero-link");
  heroLink.href = "#/deal/" + top.id;
}

function fillStats() {
  const stores = new Set(DEALS.map((deal) => deal.store)).size;
  const best = bestDeal(DEALS);
  renderStats(document.getElementById("stats"), DEALS, {
    stores,
    avg: averageDiscount(DEALS),
    best: best ? "-" + discountPct(best) + "%" : "—",
  });
}

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  refresh();
});
storeSelect.addEventListener("change", () => {
  state.store = storeSelect.value;
  refresh();
});
discountSelect.addEventListener("change", () => {
  state.minDiscount = Number(discountSelect.value) || 0;
  refresh();
});
sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  refresh();
});
window.addEventListener("hashchange", showRoute);

document.getElementById("checked-line").textContent =
  CHECKED_LABEL + " · Prices verified in store deal roundups — see each deal's source.";

buildCategoryChips();
buildStoreOptions();
fillHero();
fillStats();
showRoute();
