
// DealHound filters: pure functions over the deal list. Search matches the
// product name, the store and the category; the category, store and discount
// filters narrow it further; sorting orders what is left.

export function discountPct(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function savedAmount(deal) {
  return Math.max(0, deal.usual - deal.sale);
}

export function countByVerdict(deals) {
  const counts = { "new-low": 0, strong: 0, good: 0, modest: 0 };
  for (const deal of deals) {
    if (deal.verdict in counts) counts[deal.verdict] += 1;
  }
  return counts;
}

export function averageDiscount(deals) {
  if (!deals.length) return 0;
  const total = deals.reduce((sum, deal) => sum + discountPct(deal), 0);
  return Math.round(total / deals.length);
}

export function bestDeal(deals) {
  if (!deals.length) return null;
  return [...deals].sort(
    (a, b) => discountPct(b) - discountPct(a) || savedAmount(b) - savedAmount(a),
  )[0];
}

export function matchesQuery(deal, query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return true;
  const haystack = [deal.name, deal.store, deal.category, deal.verdict]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

export function matchesCategory(deal, category) {
  return !category || category === "All" || deal.category === category;
}

export function matchesStore(deal, store) {
  return !store || store === "All" || deal.store === store;
}

export function matchesDiscount(deal, minPct) {
  return !minPct || discountPct(deal) >= minPct;
}

export function applyFilters(deals, state) {
  return deals.filter(
    (deal) =>
      matchesQuery(deal, state.query) &&
      matchesCategory(deal, state.category) &&
      matchesStore(deal, state.store) &&
      matchesDiscount(deal, state.minDiscount),
  );
}

export function sortDeals(deals, mode) {
  const list = [...deals];
  if (mode === "discount") {
    list.sort((a, b) => discountPct(b) - discountPct(a) || a.sale - b.sale);
  } else if (mode === "price-low") {
    list.sort((a, b) => a.sale - b.sale);
  } else if (mode === "price-high") {
    list.sort((a, b) => b.sale - a.sale);
  } else if (mode === "saved") {
    list.sort((a, b) => savedAmount(b) - savedAmount(a));
  } else if (mode === "verdict") {
    const rank = { "new-low": 0, strong: 1, good: 2, modest: 3 };
    list.sort(
      (a, b) =>
        (rank[a.verdict] ?? 9) - (rank[b.verdict] ?? 9) ||
        discountPct(b) - discountPct(a),
    );
  }
  return list;
}
