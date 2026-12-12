// Simple keyword ranking over tool name + description (MIT).
export function tokenize(s) {
  return String(s || "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1);
}

export function rankTools(tools, query, limit = 5) {
  const q = tokenize(query);
  if (!q.length) return [];
  const scored = [];
  for (const t of tools) {
    const nameWords = tokenize(t.name.replace(/([a-z])([A-Z])/g, "$1 $2"));
    const descWords = tokenize(t.description);
    let score = 0;
    for (const w of q) {
      if (nameWords.includes(w)) score += 3;
      else if (nameWords.some((n) => n.startsWith(w) || w.startsWith(n))) score += 2;
      if (descWords.includes(w)) score += 1;
    }
    if (score > 0) scored.push({ t, score });
  }
  scored.sort((a, b) => b.score - a.score || a.t.name.localeCompare(b.t.name));
  return scored.slice(0, limit).map((s) => s.t);
}
