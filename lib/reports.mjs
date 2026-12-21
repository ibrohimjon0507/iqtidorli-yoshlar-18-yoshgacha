import { active } from "./engine.mjs";
export const marks = [
  "Qatnashdi",
  "Kelmadi",
  "Sababli kelmadi",
  "Bekor qilindi",
];
export function counts(rows) {
  const sums = marks.map((mark) => rows.filter((x) => x.mark === mark).length);
  const total = sums[0] + sums[1] + sums[2];
  return {
    present: sums[0],
    absent: sums[1],
    excused: sums[2],
    cancelled: sums[3],
    total,
    rate: total ? Math.round((100 * sums[0]) / total) + "%" : "—",
  };
}
export function reports(s, user) {
  const all = ["admin", "panel"].includes(user.role);
  if (!all && !["homiy", "oila"].includes(user.role)) return [];
  return s.groups.flatMap((g) => {
    const funding = s.pledges.filter(
      (p) => p.group === g.id && p.contract && (all || p.owner === user.phone),
    );
    if (!all && !funding.length) return [];
    const entries = s.apps.filter((a) => a.group === g.id);
    const people = entries.filter(active);
    const times = funding
      .map((q) => q.since)
      .filter(Boolean)
      .sort();
    const start = all ? "" : times[0] || "9999-12-31";
    const byMonth = new Map();
    for (const a of s.apps) {
      for (const term of [...(a.previous || []), a].filter(
        (t) => t.group === g.id,
      )) {
        for (const row of term.roll || []) {
          if (row.date < start) continue;
          const key = row.date.slice(0, 7);
          if (!byMonth.has(key)) byMonth.set(key, []);
          byMonth.get(key).push({ ...row, child: a.child || a.id });
        }
      }
    }
    const months = [];
    for (const [month, rows] of byMonth) {
      const n = new Set(
        rows.filter((x) => x.mark !== marks[3]).map((x) => x.child),
      ).size;
      if (!all && n < 5) continue;
      months.push({
        month,
        ...counts(rows),
        participants: n,
        lessons: new Set(
          rows.filter((x) => x.mark !== marks[3]).map((x) => x.date),
        ).size,
      });
    }
    const achievements = (s.discoveries || [])
      .filter((x) => x.published && x.group === g.id && x.date >= start)
      .map((x) => ({ title: x.title, date: x.date }));
    return [
      {
        id: g.id,
        months: months.sort((a, b) => b.month.localeCompare(a.month)),
        achievements,
        amount: funding.reduce((v, x) => v + x.amount * x.months, 0),
        paid: s.payments
          .filter(
            (x) =>
              x.group === g.id &&
              (all || funding.some((p) => p.id === x.pledge)),
          )
          .reduce((v, x) => v + x.amount, 0),
        ...(all
          ? {
              enrolled: people.length,
              applications: entries.length,
              progress: entries.filter((a) => a.progress?.length).length,
            }
          : {}),
      },
    ];
  });
}
