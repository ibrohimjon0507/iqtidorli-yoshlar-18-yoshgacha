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
