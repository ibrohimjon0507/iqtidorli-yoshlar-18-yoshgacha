import { test } from "node:test";
import assert from "node:assert/strict";
import { build, accounts } from "../lib/demo.mjs";
import { execute, view } from "../lib/access.mjs";
import { age, today } from "../lib/engine.mjs";
const user = (login) => {
  const { profile } = accounts.find((a) => a.login === login);
  return { ...profile, phone: profile.phone || login, login, actor: login };
};
test("Demo cabinets are filled on any day of the year and each sees its own part", () => {
  for (const day of ["2026-12-22", "2027-01-01", "2027-03-01", "2028-02-29"]) {
    const s = build(day);
    assert.equal(view(s, user("superadmin-demo")).apps.filter((a) => a.roll.length).length, 95);
    assert.equal(view(s, user("azizbek-demo")).apps.length, 1);
    assert.equal(view(s, user("trener-demo")).apps.length, 5);
    assert.ok(view(s, user("homiy-demo")).reports[0].months.length >= 2);
    assert.ok(s.apps.every((a) => a.roll.every((x) => x.date < day)));
  }
  assert.ok(accounts.every((a) => a.profile.demo && a.hash.length > 100));
});
test("Coach can mark today in the demo", () => {
  const s = build();
  const next = execute(s, user("trener-demo"), {
    op: "journal", id: s.groups[0].id, rev: s.audit.length,
    p: { date: today(), entries: s.apps.slice(0, 5).map((a) => ({ id: a.id, mark: "Qatnashdi" })) },
  }, true);
  assert.equal(next.apps[0].roll.at(-1).date, today());
});
test("Each demo parent sees only their own child; a coach can fix a recent mark", () => {
  let s = build();
  for (const a of accounts.filter((x) => x.profile.role === "oila")) {
    const mine = view(s, user(a.login)).apps;
    assert.ok(mine.every((x) => x.phone === a.profile.phone));
    const seen = mine.filter((x) => x.roll.length);
    assert.equal(seen.length, 1);
    if (!a.profile.auto) assert.equal(seen[0].first.toLowerCase() + "-oila", a.login);
  }
  assert.ok(accounts.every((a) => a.hash));
  const send = (date, mark) =>
    (s = execute(s, user("trener-demo"), { op: "journal", id: s.groups[0].id, rev: s.audit.length, p: { date, entries: [{ id: s.apps[1].id, mark }] } }, true));
  send(today(), "Qatnashdi");
  send(today(), "Sababli kelmadi");
  assert.equal(s.apps[1].roll.filter((x) => x.date === today()).length, 1);
  assert.equal(s.audit.at(-1).op, "rollFix");
  assert.throws(() => send(today(), "Sababli kelmadi"));
  const old = s.apps[1].roll.filter((x) => x.date > s.apps[1].invoice.through)[0].date;
  if (old < new Date(Date.parse(today()) - 7 * 864e5).toISOString().slice(0, 10))
    assert.throws(() => send(old, "Bekor qilindi"), /7 kun/);
});
test("False attendance surfaces: parent objection reaches the admin, not the coach", () => {
  let s = build();
  const act = (login, op, id, p) =>
    (s = execute(s, user(login), { op, id, p, rev: s.audit.length }, true));
  const id = s.apps[0].id;
  act("trener-demo", "journal", s.groups[0].id, { date: today(), entries: [{ id, mark: "Qatnashdi" }] });
  const before = view(s, user("superadmin-demo")).control.disputes.length;
  act("azizbek-oila", "attest", id, { date: today(), came: false });
  assert.equal(view(s, user("superadmin-demo")).control.disputes.length, before + 1);
  assert.ok(!JSON.stringify(view(s, user("trener-demo"))).includes('"by":"oila"'));
  assert.throws(() => act("madina-oila", "attest", id, { date: today(), came: true }));
  assert.throws(() => act("trener-demo", "judge", id, { date: today(), action: "close" }));
  for (const who of ["superadmin-demo", "homiy-demo", "azizbek-oila", "azizbek-demo"])
    assert.throws(() => act(who, "journal", s.groups[0].id, { date: today(), entries: [{ id: s.apps[2].id, mark: "Qatnashdi" }] }));
  act("superadmin-demo", "judge", id, { date: today(), action: "return" });
  assert.equal(s.apps[0].roll.at(-1).mark, "Qatnashdi");
  act("superadmin-demo", "judge", id, { date: today(), action: "close" });
  assert.equal(view(s, user("superadmin-demo")).control.disputes.length, before);
  assert.throws(() => act("trener-demo", "journal", s.groups[0].id, { date: today(), entries: [{ id, mark: "Kelmadi" }] }), /administrator/);
  act("madina-demo", "checkin", s.apps[1].id, {});
  assert.throws(() => act("madina-demo", "checkin", s.apps[1].id, {}));
  assert.throws(() => act("madina-demo", "checkin", s.apps[2].id, {}));
});
test("Sponsor sees names only with a parent's permission and never contact data", () => {
  let s = build();
  const act = (login, op, id, p) => (s = execute(s, user(login), { op, id, p, rev: s.audit.length }, true));
  const seen = () => view(s, user("homiy-demo")).results[0];
  assert.equal(seen().rows.filter((x) => x.name).length, 5);
  assert.deepEqual(seen().contests[0].rows.map((x) => x.place), [1, 2, 3, 4, 5]);
  act("azizbek-oila", "share", s.apps[0].id, { on: false });
  const text = JSON.stringify(view(s, user("homiy-demo")));
  assert.ok(!text.includes("Azizbek Karimov") && !text.includes("Himoyalangan sayt loyihasini") && !text.includes("+99800000000" + 1 + '"'));
  assert.equal(seen().rows.length, 5);
  assert.throws(() => act("homiy-demo", "share", s.apps[0].id, { on: true }));
  s.apps.splice(4, 1);
  assert.equal(seen().rows.length, 3);
});
test("Only the group's coach records contests; the site admin sees no children", () => {
  let s = build();
  const id = "c-" + crypto.randomUUID();
  const p = { group: s.groups[0].id, name: "Test", date: today(), places: [{ id: s.apps[1].id, place: 1 }] };
  for (const who of ["homiy-demo", "superadmin-demo", "azizbek-oila", "sayt-demo"])
    assert.throws(() => execute(s, user(who), { op: "contest", id, p, rev: s.audit.length }, true));
  s = execute(s, user("trener-demo"), { op: "contest", id, p, rev: s.audit.length }, true);
  assert.equal(view(s, user("madina-oila")).contests.find((c) => c.id === id).place, 1);
  assert.equal(view(s, user("azizbek-oila")).contests.some((c) => c.id === id), false);
  const site = view(s, user("sayt-demo"));
  assert.equal(site.apps.length + site.pledges.length + site.tickets.length, 0);
  assert.ok(!JSON.stringify(site).includes("Azizbek Karimov"));
  assert.ok(execute(s, user("sayt-demo"), { op: "area", id: "2", p: { r: 2 }, rev: s.audit.length }, false));
  assert.throws(() => execute(s, user("sayt-demo"), { op: "settings", p: { hours: 1, remind: 1 }, rev: s.audit.length }, true));
});
test("Every course has a coach, five pupils, parents, a timetable and attendance", () => {
  const s = build();
  assert.equal(s.groups.length, 19);
  assert.equal(new Set(accounts.map((a) => a.login)).size, accounts.length);
  assert.ok(accounts.every((a) => /^[a-z][a-z0-9-]{3,29}$/.test(a.login)));
  assert.equal(new Set(s.apps.map((a) => a.child)).size, s.apps.length);
  assert.equal(new Set(s.apps.map((a) => a.first + a.last)).size, s.apps.length);
  for (const g of s.groups) {
    const coach = accounts.filter((a) => a.profile.role === "ustoz" && a.profile.groups.includes(g.id));
    assert.equal(coach.length, 1);
    assert.equal(view(s, user(coach[0].login)).apps.length, 5);
    assert.ok(g.days.length && g.time);
  }
  for (const a of accounts.filter((x) => x.profile.role === "bola" && x.profile.child)) {
    const seen = view(s, user(a.login));
    assert.equal(seen.apps.length, 1);
    assert.ok(seen.apps[0].roll.length > 5 && seen.groups.some((g) => g.id === seen.apps[0].group));
  }
  for (const a of s.apps.filter((x) => x.group)) {
    const g = s.groups.find((x) => x.id === a.group), n = age(a.birth);
    assert.ok(n >= g.min && n <= g.max, a.id + " " + n);
  }
});
test("Attendance waits for the parent, who sees the picture; others do not", () => {
  let s = build();
  const act = (login, op, id, p) => (s = execute(s, user(login), { op, id, p, rev: s.audit.length }, true));
  const id = s.apps[1].id, date = s.photos[0].date;
  const state = (who) => view(s, user(who)).apps.find((a) => a.id === id).roll.at(-1).proof;
  assert.equal(state("trener-demo"), "wait");
  assert.ok(view(s, user("madina-oila")).photos.some((x) => x.group === s.groups[0].id));
  for (const who of ["homiy-demo", "sayt-demo", "madina-demo"]) assert.equal(view(s, user(who)).photos, undefined);
  assert.ok(!view(s, user("chess-oila-1")).photos.some((x) => x.group === s.groups[0].id));
  act("madina-oila", "attest", id, { date, came: false });
  assert.equal(state("trener-demo"), "wait");
  assert.equal(state("superadmin-demo"), "no");
  act("madina-oila", "attest", id, { date, came: true });
  assert.equal(state("trener-demo"), "yes");
});
test("The administrator offers a place or declines; a parent accepts", () => {
  let s = build();
  const act = (login, op, id, p) => (s = execute(s, user(login), { op, id, p, rev: s.audit.length }, true));
  const x = s.apps.find((a) => a.id === "IQ-NAMUNA-ARIZA-1");
  assert.throws(() => act("trener-demo", "offer", x.id, { group: x.group }));
  act("superadmin-demo", "offer", x.id, { group: x.group });
  assert.equal(s.apps.find((a) => a.id === x.id).status, "Joy taklif qilindi");
  assert.throws(() => act("superadmin-demo", "reject", "IQ-NAMUNA-ARIZA-2", { reason: " " }));
  act("superadmin-demo", "reject", "IQ-NAMUNA-ARIZA-2", { reason: "Joy yo‘q" });
  assert.equal(s.apps.find((a) => a.id === "IQ-NAMUNA-ARIZA-2").status, "Qaytarildi");
  act("madina-oila", "accept", "IQ-NAMUNA-ARIZA-6", {});
  assert.equal(s.apps.find((a) => a.id === "IQ-NAMUNA-ARIZA-6").status, "Yo‘llanma berildi");
});
