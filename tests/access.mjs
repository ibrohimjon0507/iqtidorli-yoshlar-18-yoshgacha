import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, accepted } from "../lib/engine.mjs";
import { execute, view } from "../lib/access.mjs";
const admin = { role: "admin", actor: "example" },
  a = { role: "oila", phone: "+998000000001" },
  b = { role: "oila", phone: "+998000000002" };
const id = "g-" + crypto.randomUUID();
const cmd = {
  id,
  op: "saveGroup",
  rev: 0,
  p: {
    name: "Fan",
    photo: "robotics",
    center: "Test",
    teacher: "Test",
    town: "Test",
    street: "Test",
    address: "Test",
    equipment: "Test",
    r: 0,
    min: 5,
    max: 18,
    time: "15:00",
    slot: 1,
    days: ["Du"],
    access: true,
    cap: 8,
    price: 100,
    discount: 10,
    funded: 3,
    start: "2027-01-01",
  },
};
test("Draft hidden until both switches are enabled; invalid seats rejected", () => {
  const s = execute(initial(), admin, cmd, false);
  assert.equal(view(s).groups.length, 0);
  assert.equal(view(s, admin).groups.length, 1);
  const t = execute(
    s,
    admin,
    { op: "area", id: "0", p: { r: 0 }, rev: 1 },
    false,
  );
  assert.equal(view(t).groups.length, 0);
  const pub = view(execute(t, admin, { op: "group", id, rev: 2 }, false));
  assert.equal(pub.groups[0].remaining, 3);
  assert.throws(() =>
    execute(initial(), admin, { ...cmd, p: { ...cmd.p, funded: 9 } }, false),
  );
});
test("Ignore client privilege claims and reject stale revisions", () => {
  assert.throws(() => execute(initial(), a, { ...cmd, role: "admin" }, true));
  assert.throws(() => execute(initial(), admin, { ...cmd, rev: 22 }, true));
  assert.throws(() =>
    execute(
      initial(),
      a,
      {
        op: "ticket",
        id: "IQ-" + crypto.randomUUID().toUpperCase(),
        p: { body: "test" },
        rev: 0,
      },
      false,
    ),
  );
});
test("Family, district and coach scope enforced for reads and actions", () => {
  const s = initial();
  s.apps.push({
    id: "x",
    phone: a.phone,
    r: 1,
    town: "A",
    group: "g",
    status: accepted,
  });
  assert.equal(view(s, a).apps.length, 1);
  for (const user of [
    null,
    b,
    { role: "ish", r: 1, town: "B" },
    { role: "ustoz", groups: ["h"] },
  ]) {
    assert.equal(view(s, user).apps.length, 0);
    assert.throws(() =>
      execute(s, user, { op: "cancel", id: "x", rev: 0 }, true),
    );
  }
  assert.equal(
    view(s, { role: "ustoz", groups: ["g"] }).apps[0].phone,
    undefined,
  );
});
test("A family cannot insert billing data, impersonate another phone or change a consent version", () => {
  const s = initial();
  const t = execute(
    s,
    a,
    {
      op: "apply",
      id: "IQ-" + crypto.randomUUID().toUpperCase(),
      rev: 0,
      p: {
        phone: b.phone,
        first: "A",
        last: "B",
        r: 0,
        d: 1,
        street: "Test",
        town: "Test",
        guardian: "Test",
        who: "Ona",
        birth: "2015-01-01",
        days: ["Du"],
        slots: ["Ertalab"],
        club: "Test",
        consent: true,
        invoice: { ok: true },
        version: "client",
      },
    },
    true,
  );
  assert.equal(t.apps[0].phone, a.phone);
  assert.equal(t.apps[0].invoice, undefined);
  assert.notEqual(t.apps[0].version, "client");
});
