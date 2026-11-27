// DealHound render: turns deals into DOM. Every price shown comes from the
// deal data; the discount badge is computed from the two prices, never typed.

import { discountPct, savedAmount } from "./filters.js";
import { VERDICT_LABELS } from "./deals.js";

export function money(amount) {
  return "$" + amount.toFixed(2).replace(/\.00$/, "");
}

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

export function verdictBadge(deal) {
  const badge = el("span", "verdict verdict-" + deal.verdict);
  badge.textContent = VERDICT_LABELS[deal.verdict] || deal.verdict;
  return badge;
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  const card = el("article", "deal-card");
  card.dataset.dealId = deal.id;

  const head = el("div", "deal-head");
  const cat = el("span", "deal-category", deal.category);
  const store = el("span", "deal-store", deal.store);
  head.append(cat, store);
  card.append(head);

  const title = el("h3", "deal-name");
  const link = document.createElement("a");
  link.href = "#/deal/" + deal.id;
  link.textContent = deal.name;
  title.append(link);
  card.append(title);

  const prices = el("div", "deal-prices");
  const sale = el("span", "deal-sale", money(deal.sale));
  const usual = el("span", "deal-usual", money(deal.usual));
  const off = el("span", "deal-off", "-" + pct + "%");
  prices.append(sale, usual, off);
  card.append(prices);

  const meta = el("div", "deal-meta");
  meta.append(verdictBadge(deal));
  const saved = el("span", "deal-saved", "You save " + money(savedAmount(deal)));
  meta.append(saved);
  card.append(meta);

  const note = el("p", "deal-note", deal.verdictNote);
  card.append(note);

  const foot = el("div", "deal-foot");
  const shop = document.createElement("a");
  shop.className = "deal-shop";
  shop.href = deal.url;
  shop.target = "_blank";
  shop.rel = "noopener";
  shop.textContent = "View at " + deal.store + " \u2197";
  const checked = el("span", "deal-checked", "Price checked 27 Nov 2026");
  foot.append(shop, checked);
  card.append(foot);

  return card;
}

export function renderStats(container, deals, stats) {
  container.textContent = "";
  const items = [
    [String(deals.length), "verified deals"],
    [String(stats.stores), "stores checked"],
    [stats.avg + "%", "average discount"],
    [stats.best, "best cut"],
  ];
  for (const [value, label] of items) {
    const box = el("div", "stat");
    box.append(el("span", "stat-value", value), el("span", "stat-label", label));
    container.append(box);
  }
}

export function renderList(container, deals) {
  container.textContent = "";
  if (!deals.length) {
    const empty = el("div", "empty");
    empty.append(
      el("p", "empty-title", "No deals match those filters."),
      el(
        "p",
        "empty-hint",
        "Try clearing the search or lowering the minimum discount.",
      ),
    );
    container.append(empty);
    return;
  }
  for (const deal of deals) container.append(dealCard(deal));
}

export function renderDetail(container, deal) {
  container.textContent = "";
  if (!deal) {
    container.append(el("p", "empty-title", "That deal is not in this finder."));
    return;
  }
  const pct = discountPct(deal);
  const wrap = el("section", "detail");
  wrap.append(el("a", "detail-back", "\u2190 Back to all deals"));
  wrap.querySelector(".detail-back").href = "#/";

  const head = el("div", "detail-head");
  head.append(
    el("span", "deal-category", deal.category),
    el("span", "deal-store", deal.store),
  );
  wrap.append(head);
  wrap.append(el("h2", "detail-name", deal.name));

  const prices = el("div", "detail-prices");
  prices.append(
    el("span", "detail-sale", money(deal.sale)),
    el("span", "detail-usual", "usual " + money(deal.usual)),
    el("span", "detail-off", "-" + pct + "%"),
  );
  wrap.append(prices);
  wrap.append(
    el("p", "detail-saved", "You save " + money(savedAmount(deal)) + " (" + pct + "% off the usual price)."),
  );

  const verdictBox = el("div", "detail-verdict");
  verdictBox.append(verdictBadge(deal));
  verdictBox.append(el("p", "detail-note", deal.verdictNote));
  wrap.append(verdictBox);

  const facts = el("dl", "detail-facts");
  const rows = [
    ["Store", deal.store],
    ["Checked", "Fri 27 Nov 2026, 16:20 WIB (09:20 UTC)"],
    ["Price read at", deal.source],
  ];
  for (const [term, value] of rows) {
    facts.append(el("dt", null, term), el("dd", null, value));
  }
  wrap.append(facts);

  const shop = document.createElement("a");
  shop.className = "detail-shop";
  shop.href = deal.url;
  shop.target = "_blank";
  shop.rel = "noopener";
  shop.textContent = "Buy at " + deal.store + " \u2197";
  wrap.append(shop);

  container.append(wrap);
}
