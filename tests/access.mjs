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
test("Discoveries require admin and attested permission, expose only published fields, can be withdrawn", () => {
  const state = initial();
  const data = {
    op: "saveDiscovery",
    rev: 0,
    id: crypto.randomUUID(),
    p: {
      name: "Test",
      topic: "chess",
      title: "Result",
      story: "Story",
      date: "2025-02-01",
      phone: "private",
    },
  };
  assert.throws(() => execute(state, a, data, true));
  execute(state, admin, data, false);
  assert.equal(view(state).discoveries.length, 0);
  assert.equal(view(state, admin).discoveries.length, 1);
  data.p.published = true;
  data.rev = 1;
  assert.throws(() => execute(state, admin, data, false));
  data.p.consent = true;
  execute(state, admin, data, false);
  assert.equal(view(state).discoveries[0].name, "Test");
  assert.equal(view(state).discoveries[0].phone, undefined);
  execute(state, admin, { op: "hideDiscovery", id: data.id, rev: 2 }, false);
  assert.deepEqual(view(state).discoveries, []);
});
function cohort() {
  const s = initial();
  s.groups = [
    { ...cmd.p, id },
    { ...cmd.p, id: "other" },
  ];
  s.active = [0];
  s.apps = Array.from({ length: 5 }, (_, i) => ({
    id: String(i),
    first: "Private",
    last: "Test",
    phone: i === 0 ? a.phone : "other",
    child: "child" + i,
    r: 0,
    group: id,
    status: accepted,
    start: "2025-01-01",
    history: [],
    roll: [],
  }));
  return s;
}
const coach = { role: "ustoz", groups: [id], actor: "coach" };
const journal = {
  op: "journal",
  id,
  rev: 0,
  p: {
    date: "2025-01-15",
    entries: Array.from({ length: 5 }, (_, i) => ({
      id: String(i),
      mark: i === 4 ? "Kelmadi" : "Qatnashdi",
    })),
  },
};
test("Coach cannot mix groups or duplicate marks; parent sees only own attendance and notes", () => {
  const s = cohort();
  s.apps[4].group = "other";
  assert.throws(() => execute(s, coach, journal, true));
  assert.equal(s.apps[0].roll.length, 0);
  const t = execute(cohort(), coach, journal, true);
  assert.throws(() => execute(t, coach, { ...journal, rev: 5 }, true));
  const next = execute(
    t,
    coach,
    {
      op: "progress",
      id: "0",
      p: { skill: "Test", goal: "Goal", result: "Result" },
      rev: 5,
    },
    true,
  );
  assert.equal(view(next, a).apps[0].roll[0].mark, "Qatnashdi");
  assert.equal(view(next, a).apps[0].progress[0].goal, "Goal");
  assert.equal(view(next, b).apps.length, 0);
  assert.equal(view(next, admin).reports[0].months[0].rate, "80%");
});
test("Sponsor sees contracted group aggregates only, never names, notes or cohorts below five", () => {
  const s = execute(cohort(), coach, journal, true),
    u = { role: "homiy", phone: b.phone };
  s.pledges = [{ id: "p", group: id, owner: u.phone, amount: 100, months: 2 }];
  assert.equal(view(s, u).reports.length, 0);
  Object.assign(s.pledges[0], { contract: "X", since: "2025-01-01" });
  s.payments = [
    { group: id, amount: 40, pledge: "p" },
    { group: id, amount: 60, pledge: "other" },
  ];
  const data = view(s, u);
  assert.equal(data.reports.length, 1);
  assert.equal(data.reports[0].months[0].participants, 5);
  assert.equal(data.reports[0].paid, 40);
  assert.equal(data.apps.length, 0);
  assert.ok(!JSON.stringify(data).includes("Private"));
  s.apps.pop();
  assert.equal(view(s, u).reports[0].months.length, 0);
});
test("Only family and assigned coaches see messages", () => {
  const s = cohort(),
    cmd = { op: "message", id: "0", p: { group: id, body: "Hello" }, rev: 0 };
  for (const actor of [
    b,
    admin,
    { ...coach, groups: ["other"] },
    { role: "homiy", phone: a.phone },
  ])
    assert.throws(() => execute(s, actor, cmd, true));
  execute(s, a, cmd, true);
  execute(s, coach, { ...cmd, rev: 1, p: { group: id, body: "Reply" } }, true);
  assert.equal(view(s, a).messages[1].body, "Reply");
  assert.equal(view(s, coach).messages[0].body, "Hello");
  assert.equal(view(s, b).messages.length, 0);
  assert.equal(view(s, admin).messages, undefined);
  assert.equal(view(s).messages, undefined);
  s.apps[0].group = "other";
  assert.equal(view(s, { ...coach, groups: ["other"] }).messages.length, 0);
  assert.throws(() => execute(s, a, { ...cmd, rev: 2 }, true));
});
test("Competition placing requires a named event and assigned coach", () => {
  const s = cohort(),
    cmd = {
      op: "progress",
      id: "0",
      rev: 0,
      p: {
        skill: "Test",
        goal: "Test",
        result: "",
        place: "2",
        contest: "Chess",
      },
    };
  assert.throws(() => execute(s, a, cmd, true));
  assert.throws(() =>
    execute(s, coach, { ...cmd, p: { ...cmd.p, contest: "" } }, true),
  );
  execute(s, coach, cmd, true);
  assert.equal(view(s, a).apps[0].progress[0].place, 2);
  assert.equal(view(s, b).apps.length, 0);
});
const family = (n, extra = {}) => ({
  first: "Ali" + n, last: "B", r: 0, d: 1, street: "T", town: "T",
  guardian: "T", who: "Ona", birth: "2015-01-01", days: ["Du"],
  slots: ["Ertalab"], club: "T", consent: true, ...extra,
});
const uid = () => "IQ-" + crypto.randomUUID().toUpperCase();
test("Unrelated changes do not block a page; the same record does", () => {
  let s = initial();
  const one = uid();
  s = execute(s, a, { op: "apply", id: one, rev: 0, p: family(1) }, true);
  s = execute(s, b, { op: "apply", id: uid(), rev: 0, p: family(2) }, true);
  assert.equal(s.apps.length, 2);
  s = execute(s, a, { op: "cancel", id: one, rev: 1 }, true);
  assert.throws(() => execute(s, a, { op: "cancel", id: one, rev: 1 }, true), /yangilangan/);
});
test("Duplicate and excessive applications are rejected", () => {
  let s = initial();
  const send = (p, u = a) => (s = execute(s, u, { op: "apply", id: uid(), rev: s.audit.length, p }, true));
  send(family(0));
  assert.throws(() => send(family(0)), /avval yuborilgan/);
  for (let i = 1; i < 10; i++) send(family(i));
  assert.throws(() => send(family(10)), /10 tagacha/);
  send(family(10), b);
});
test("A child sees only own learning data and cannot act; only admin changes sign-in", () => {
  let s = initial();
  const one = uid();
  s = execute(s, a, { op: "apply", id: one, rev: 0, p: family(1) }, true);
  s = execute(s, b, { op: "apply", id: uid(), rev: 0, p: family(2) }, true);
  const kid = { role: "bola", phone: "ali-1234", child: s.apps[0].child };
  const seen = view(s, kid);
  assert.equal(seen.apps.length, 1);
  for (const k of ["phone", "street", "birth", "guardian", "invoice", "child", "note"])
    assert.equal(seen.apps[0][k], undefined);
  assert.equal(view(s, { role: "bola", phone: "x" }).apps.length, 0);
  for (const op of ["cancel", "apply", "message", "ticket"])
    assert.throws(() => execute(s, kid, { op, id: one, p: {}, rev: s.audit.length }, true));
  assert.throws(() => execute(s, a, { op: "signin", id: "signin", p: { bot: false }, rev: 2 }, true));
  s = execute(s, admin, { op: "signin", id: "signin", p: { bot: false }, rev: 2 }, false);
  assert.equal(view(s).passwordLogin, true);
});
test("Applications open only with a responsible party, a full text and a confirmation", () => {
  let s = initial();
  const org = "Sinov tashkiloti", notice = org + " " + "matn ".repeat(30);
  const go = (p, u = admin) => execute(structuredClone(s), u, { op: "intake", id: "intake", p, rev: s.audit.length }, false);
  const full = { open: true, org, phone: "+998900000000", address: "Toshkent", notice, sure: true };
  assert.throws(() => go(full, a));
  assert.throws(() => go({ ...full, sure: false }));
  assert.throws(() => go({ ...full, notice: "qisqa" }));
  assert.throws(() => go({ ...full, org: "Boshqa nom" }));
  s = go(full);
  const first = s.intake.version;
  s = go(full);
  assert.equal(s.intake.version, first);
  s = go({ ...full, notice: notice + "yangi" });
  assert.notEqual(s.intake.version, first);
  s = go({ open: false });
  assert.equal(s.intake.open, false);
  assert.equal(view(s, a).intake, undefined);
});
test("A club can be saved and opened in one step; mistakes are named", () => {
  const s = initial(), id = "g-" + "a".repeat(8) + "-0000-4000-8000-" + "b".repeat(12);
  const p = { photo: "chess", name: "Shaxmat", center: "Markaz", teacher: "Usta", town: "Yunusobod", street: "Bog", address: "1", equipment: "", r: 1, slot: 1, days: ["Du"], time: "15:00", start: "2026-12-22", min: 7, max: 18, cap: 15, funded: 0, price: 0, discount: 0, access: false };
  const go = (x) => execute(structuredClone(s), admin, { op: "saveGroup", id, p: { ...p, ...x }, rev: s.audit.length }, false);
  assert.throws(() => go({ days: [] }), /dars kunini/);
  assert.throws(() => go({ funded: 20 }), /sig‘imdan/);
  assert.throws(() => go({ min: 12, max: 8 }), /kichik yosh/);
  assert.equal(go({ lat: 41.274033, lng: 69.203911 }).groups[0].lat, 41.274033);
  assert.equal(go({ lat: null, lng: null }).groups[0].lat, null);
  assert.throws(() => go({ lat: 10.5, lng: 20.5 }), /Xaritada/);
  assert.throws(() => go({ lat: 41.2, lng: null }), /Xaritada/);
  const closed = go({ open: false }), on = go({ open: true });
  assert.ok(closed.disabled.includes(id) && !closed.active.includes(1));
  assert.ok(!on.disabled.includes(id) && on.active.includes(1) && !("open" in on.groups[0]));
});
