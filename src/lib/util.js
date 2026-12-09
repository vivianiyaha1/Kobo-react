export const ngn = (n) => "₦" + Math.round(n || 0).toLocaleString("en-NG");
export const today = () => new Date().toLocaleDateString("en-CA");
export const dstr = (d) => new Date(Date.now() - d * 864e5).toLocaleDateString("en-CA");
export const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
export const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Date.now() + "" + Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 32);

/** Every entry the user can see: synced entries overlaid with the offline queue (queue wins). */
export const allEntries = (S) => {
  const m = new Map(S.entries.map((e) => [e.id, e]));
  S.queue.forEach((e) => m.set(e.id, e));
  return [...m.values()].filter((e) => !e.del).sort((a, b) => b.ts - a.ts);
};

const isSale = (x) => x.type === "sale" || (x.type === "debt" && x.paid);

export function sumUp(list) {
  let s = 0, e = 0, c = 0, tr = 0;
  list.forEach((x) => {
    if (x.type === "expense") e += x.amount;
    else if (isSale(x)) { s += x.amount; x.method === "transfer" ? (tr += x.amount) : (c += x.amount); }
  });
  return { s, e, c, tr };
}

export function totals(list) {
  const t = today(), a = list.filter((e) => e.date === t);
  const owing = list.filter((x) => x.type === "debt" && !x.paid);
  return { a, ...sumUp(a), owing, owed: owing.reduce((n, x) => n + x.amount, 0) };
}

export function stockLeft(S, i) {
  let q = i.qty;
  S.queue.forEach((e) => { if (e.itemId === i.id && e.qty && !S.entries.some((x) => x.id === e.id)) q -= e.qty; });
  return Math.round(q * 100) / 100;
}

export const daysLeft = (u) =>
  Math.max(0, Math.ceil((Math.max(u.trialEnds, u.paidUntil || 0) - Date.now()) / 864e5));

export const parseAmount = (t) => {
  const m = String(t || "").match(/(?:₦|NGN|N)\s?(\d[\d,]*(?:\.\d+)?)/i);
  return m ? Math.round(parseFloat(m[1].replace(/,/g, ""))) : 0;
};
