import { test } from "node:test";
import assert from "node:assert/strict";
import {
  change,
  initial,
  groups,
  age,
  free,
  fee,
  wait,
  expire,
  today,
} from "../lib/engine.mjs";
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
    const fn = () => apply(initial(), { ...x, birth, group: "" });
    if (n === 4 || n === 19) assert.throws(fn);
    else assert.equal(fn().apps.length, 1);
  }
  assert.throws(() => apply(initial(), { ...x, guardian: "" }));
  assert.throws(() => apply(initial(), { ...x, consent: false }));
  assert.equal(apply(apply(initial())).apps.length, 1);
});
test("Offer expiration and limited seats", () => {
  let s = initial();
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
  let s = apply(initial());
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
test("Admin can switch a group off and on", () => {
  let s = initial();
  assert.throws(() => change(s, { role: "oila", op: "group", id: g.id }));
  s = change(s, { role: "admin", op: "group", id: g.id });
  assert.ok(s.disabled.includes(g.id));
  assert.throws(() => apply(s));
  s = change(s, { role: "admin", op: "group", id: g.id });
  assert.equal(s.disabled.length, 0);
});
test("Translations cover phrases, parts and units", async () => {
  const { tr } = await import("../lib/i18n.mjs");
  assert.equal(tr("Ariza berish", "ru"), "Подать заявку");
  assert.equal(tr("Ariza berish", "en"), "Apply now");
  assert.equal(tr("Ariza berish", "uz"), "Ariza beriş");
  assert.equal(tr("Sinov muhiti · Sun’iy ma’lumotlar", "uz"), "Sinov muhiti · Sunʼiy maʼlumotlar");
  assert.equal(tr("To‘garak topish", "uz"), "Tögarak topiş");
  assert.equal(tr("Bir nechta farzand uchun ariza bersam bo‘ladimi?", "uz"), "Bir neçta farzand uçun ariza bersam böladimi?");
  assert.equal(tr("Toshkent shahri · Farg‘ona · Qoraqalpog‘iston · Cho / Sha", "uz"), "Toşkent şahri · Farğona · Qoraqalpoğiston · Ço / Şa");
  assert.equal(tr("Ariza berish", "cyrl"), "Ариза бериш");
  assert.equal(tr(" Markazlar · Faol ", "en"), " Centres · Active ");
  assert.equal(tr("10 ta bo‘sh o‘rin", "en"), "10 free seats");
  assert.equal(tr("Yordam markazi ↗", "ru"), "Центр помощи ↗");
});
