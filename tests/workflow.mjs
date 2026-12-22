import { test } from "node:test";
import assert from "node:assert/strict";
import {
  change,
  initial,
  age,
  free,
  fee,
  wait,
  expire,
  today,
} from "../lib/engine.mjs";
const groups = [
  "Robototexnika",
  "Kulolchilik",
  "Basketbol",
  "Dasturlash",
  "Rangtasvir",
  "Futbol",
  "Elektronika",
  "Tikuvchilik",
  "Voleybol",
  "3D modellashtirish",
  "Dizayn",
  "Gimnastika",
  "Shaxmat",
  "Yog‘och o‘ymakorligi",
  "Mini futbol",
  "Veb dizayn",
  "Naqqoshlik",
  "Yengil atletika",
].map((name, i) => ({
  name,
  id: "g" + (i * 137 + 8291),
  r: Math.max(0, i - 4),
  d: [1, 0, 2][i % 3],
  center: ["Ziyo texnoparki", "Usta maktabi", "Olimp sport markazi"][i % 3],
  teacher: ["Aziz Karimov", "Dilnoza Akramova", "Ali Olimov"][i % 3],
  min: [8, 5, 7, 12, 6][i % 5],
  max: [16, 18, 15, 18][i % 4],
  days: i % 2 ? ["Se", "Pa", "Sha"] : ["Du", "Cho", "Ju"],
  slot: i % 3,
  time: ["10:00", "15:00", "18:00"][i % 3],
  street: ["Bog‘bon", "Navro‘z", "Istiqlol"][i % 3],
  access: i % 3 !== 2,
  price: 280000,
  discount: 56000,
  cap: 10,
  funded: [4, 2, 0, 3, 1][i % 5],
}));

const g = groups[0],
  x = {
    first: "Test",
    last: "Demo",
    guardian: "Sun’iy vakil",
    phone: "+998000000000",
    birth: +today().slice(0, 4) - 12 + "-01-01",
    who: "Ona",
    r: 0,
    street: "Navro‘z",
    d: 1,
    club: g.name,
    days: g.days,
    slots: ["Ertalab"],
    group: g.id,
    consent: true,
  };
const apply = (s, p = x, id = "x") =>
  change(s, { role: "oila", op: "apply", id, p });
test("Age, guardian, no group, consent and idempotency", () => {
  for (const n of [4, 5, 18, 19]) {
    const birth = +today().slice(0, 4) - n + today().slice(4);
    assert.equal(age(birth), n);
    const fn = () =>
      apply({ ...initial(), groups, active: [0] }, { ...x, birth, group: "" });
    if (n === 4 || n === 19) assert.throws(fn);
    else assert.equal(fn().apps.length, 1);
  }
  assert.throws(() =>
    apply({ ...initial(), groups, active: [0] }, { ...x, guardian: "" }),
  );
  assert.throws(() =>
    apply({ ...initial(), groups, active: [0] }, { ...x, consent: false }),
  );
  assert.equal(
    apply(apply({ ...initial(), groups, active: [0] })).apps.length,
    1,
  );
});
test("Offer expiration and limited seats", () => {
  let s = { ...initial(), groups, active: [0] };
  for (let i = 0; i < 5; i++) {
    s = apply(s, { ...x, first: "Test" + i }, String(i));
    const fn = () =>
      change(s, {
        role: "ish",
        id: String(i),
        op: "offer",
        p: { group: g.id },
      });
    if (i === 4) assert.throws(fn);
    else s = fn();
  }
  assert.equal(free(s, g), 0);
  s.apps[0].until = 1;
  expire(s);
  assert.equal(s.apps[0].status, wait);
  assert.equal(free(s, g), 1);
});
test("Referral, attendance, objection, payment and duplicates", () => {
  let s = apply({ ...initial(), groups, active: [0] });
  function go(role, op, p = {}) {
    s = change(s, { role, op, id: "x", p });
  }
  go("ish", "offer", { group: g.id });
  go("oila", "accept");
  assert.throws(() =>
    go("homiy", "roll", { date: today(), mark: "Qatnashdi" }),
  );
  go("ustoz", "roll", { date: today(), mark: "Qatnashdi" });
  go("markaz", "bill", { number: "1" });
  go("oila", "dispute", { date: today() });
  assert.throws(() => go("oila", "confirm"));
  go("ish", "resolve", { total: 224000, reason: "Test" });
  go("oila", "confirm");
  const p = { payer: "test", bank: "1", amount: 140000 };
  go("moliya", "pay", p);
  assert.equal(fee(g) - s.apps[0].invoice.paid, 84000);
  assert.throws(() => go("moliya", "pay", { ...p, amount: 84000 }));
  go("moliya", "pay", { ...p, bank: "2", amount: 84000 });
  assert.equal(s.apps[0].invoice.paid, 224000);
});
test("Attendance stays open and each month is invoiced once", () => {
  const a = { id: "x", group: "m", status: "Qatnashmoqda", start: "2026-01-01", roll: [], history: [] };
  let s = { ...initial(), groups: [{ id: "m", price: 100, discount: 0, cap: 5, funded: 5 }], apps: [a] };
  const go = (role, op, p = {}) => (s = change(s, { role, op, id: "x", p }));
  const mark = (date) => go("ustoz", "roll", { date, mark: "Qatnashdi" });
  const pay = (bank) => { go("oila", "confirm"); go("moliya", "pay", { bank, payer: "p", amount: 100 }); };
  mark("2026-01-10");
  go("markaz", "bill", { number: "1" });
  mark("2026-01-20");
  mark("2026-02-05");
  assert.throws(() => mark("2026-01-09"));
  assert.throws(() => go("markaz", "bill", { number: "2" }), /yopilmagan/);
  pay("b1");
  go("markaz", "bill", { number: "2" });
  assert.equal(s.apps[0].invoice.month, "2026-02");
  assert.equal(s.apps[0].invoices.length, 1);
  assert.throws(() => go("oila", "dispute", { date: "2026-01-10" }));
  pay("b2");
  assert.throws(() => go("markaz", "bill", { number: "3" }));
});
