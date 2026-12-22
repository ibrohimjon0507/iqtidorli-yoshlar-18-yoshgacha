import { active, fixable } from "./engine.mjs";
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
export const levels = ["Boshlang‘ich", "O‘rganyapti", "Yaxshi", "Juda yaxshi", "A’lo"];
// One child's learning summary. Written notes are included only with the name.
export function pupil(a, since = "", named = true) {
  const roll = (a.roll || []).filter((x) => x.date >= since && x.mark !== marks[3]);
  const notes = (a.progress || []).filter((x) => x.date >= since);
  const trend = notes.map((x) => x.level).filter(Boolean);
  return {
    id: a.id,
    name: named ? a.first + " " + a.last : null,
    rate: roll.length ? Math.round((100 * roll.filter((x) => x.mark === marks[0]).length) / roll.length) : null,
    level: trend.at(-1) || null,
    trend: trend.slice(-6),
    ...(named && notes.length ? { result: notes.at(-1).result || notes.at(-1).skill } : {}),
  };
}
// Administrators see everyone. A sponsor sees contracted groups since the contract
// date, with names only where a parent allowed it.
export function results(s, user) {
  const all = user.role === "admin";
  return s.groups.flatMap((g) => {
    const since = all
      ? ""
      : s.pledges.filter((p) => p.group === g.id && p.contract && p.owner === user.phone).map((p) => p.since).sort()[0];
    if (since === undefined) return [];
    const kids = s.apps.filter((a) => a.group === g.id && active(a));
    const open = (a) => !!a && (all || a.share === true);
    // Few unnamed children would be recognisable, so they stay out.
    const crowd = kids.length >= 5;
    const rows = kids
      .filter((a) => open(a) || crowd)
      .map((a, i) => ({ ...pupil(a, since, open(a)), id: all ? a.id : "n" + i }));
    const contests = (s.contests || [])
      .filter((c) => c.group === g.id && c.date >= since)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((c) => ({
        id: c.id, name: c.name, date: c.date,
        rows: c.places.flatMap((x) => {
          const a = s.apps.find((y) => y.id === x.id);
          return open(a) ? [{ place: x.place, name: a.first + " " + a.last }] : crowd ? [{ place: x.place, name: null }] : [];
        }),
      }));
    return kids.length || contests.length ? [{ id: g.id, name: g.name, rows, contests }] : [];
  });
}
const agrees = (x, c) => c.came === (x.mark === marks[0]);
// yes: child or parent agreed; no: somebody disagreed; wait: still time to answer.
export function proof(a, x) {
  if (x.mark !== marks[0]) return null;
  if (x.judged) return "checked";
  const checks = (a.checks || []).filter((c) => c.date === x.date);
  if (checks.some((c) => !agrees(x, c))) return "no";
  if (checks.length) return "yes";
  return fixable(x.date) ? "wait" : "none";
}
// Compares the coach's marks with the child's lesson code and the parent's answer.
export function control(s) {
  const since = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const disputes = [];
  const groups = s.groups.flatMap((g) => {
    const sum = { id: g.id, name: g.name, teacher: g.teacher, present: 0, confirmed: 0, waiting: 0, disputed: 0, late: 0, fixed: 0 };
    let any = false;
    for (const a of s.apps.filter((x) => x.group === g.id))
      for (const x of a.roll || []) {
        if (x.date < since || x.mark === marks[3]) continue;
        any = true;
        const checks = (a.checks || []).filter((c) => c.date === x.date);
        const against = x.judged ? [] : checks.filter((c) => !agrees(x, c));
        if (x.mark === marks[0]) {
          sum.present++;
          const state = proof(a, x);
          if (state === "yes") sum.confirmed++;
          if (state === "wait") sum.waiting++;
        }
        if (x.late) sum.late++;
        if (x.fixed) sum.fixed++;
        if (against.length) {
          sum.disputed++;
          disputes.push({
            id: a.id, group: g.id, name: a.first + " " + a.last, club: g.name, date: x.date, mark: x.mark, back: !!x.back,
            says: against.some((c) => c.by === "oila")
              ? "Ota-ona: noto‘g‘ri belgilangan"
              : "Bola darsda ekanini tasdiqlagan",
          });
        }
      }
    return any ? [sum] : [];
  });
  return { groups, disputes: disputes.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 50) };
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
