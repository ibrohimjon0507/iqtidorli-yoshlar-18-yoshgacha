import { test } from "node:test";
import assert from "node:assert/strict";
import { build, accounts } from "../lib/demo.mjs";
import { execute, view } from "../lib/access.mjs";
import { today } from "../lib/engine.mjs";
const user = (login) => {
  const { profile } = accounts.find((a) => a.login === login);
  return { ...profile, phone: profile.phone || login, actor: login };
};
test("Demo cabinets are filled on any day of the year and each sees its own part", () => {
  for (const day of ["2026-12-22", "2027-01-01", "2027-03-01", "2028-02-29"]) {
    const s = build(day);
    assert.equal(view(s, user("superadmin-demo")).apps.length, 5);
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
    p: { date: today(), entries: s.apps.map((a) => ({ id: a.id, mark: "Qatnashdi" })) },
  }, true);
  assert.equal(next.apps[0].roll.at(-1).date, today());
});
test("Each demo parent sees only their own child; a coach can fix a recent mark", () => {
  let s = build();
  for (const a of accounts.filter((x) => x.profile.role === "oila")) {
    const seen = view(s, user(a.login)).apps;
    assert.equal(seen.length, 1);
    assert.equal(seen[0].first.toLowerCase() + "-oila", a.login);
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
