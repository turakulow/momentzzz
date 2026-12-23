const DAY = 864e5;
const toDay = s => Math.round(Date.parse(s + 'T00:00:00Z') / DAY);
const toISO = d => new Date(d * DAY).toISOString().slice(0, 10);
function calc(p, today) {
  const lmp = toDay(p.lmp);
  const due = p.doctorDue ? toDay(p.doctorDue) : lmp + 280 + ((+p.cycle || 28) - 28);
  const start = due - 280, age = today - start;
  const weeks = Math.floor(age / 7);
  return { due, start, age, weeks, days: age - weeks * 7, left: due - today,
    trimester: weeks < 14 ? 1 : weeks < 28 ? 2 : 3 };
}
if (typeof module !== 'undefined') module.exports = { calc, toDay, toISO };
