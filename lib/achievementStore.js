// In-memory achievement record store, shared across API routes within this
// server process. Resets on server restart — stands in for a real DB for
// this demo.

const SEED_DATA = [
  { id: 1, person_name: "Priya Sharma", achievement_type: "hackathon", title: "Smart India Hackathon 2026", organization: "AICTE", date: "2026-06-15", confidence: 92 },
  { id: 2, person_name: "Priya Sharma", achievement_type: "certification", title: "Cloud Computing Certification", organization: "NPTEL", date: "2026-03-10", confidence: 88 },
  { id: 3, person_name: "Priya Sharma", achievement_type: "publication", title: "Efficient Edge Inference for IoT", organization: "IEEE Xplore", date: "2026-01-22", confidence: 95 },
  { id: 4, person_name: "Arjun Mehta", achievement_type: "internship", title: "Summer Research Internship", organization: "IIT Bombay", date: "2025-08-01", confidence: 90 },
  { id: 5, person_name: "Arjun Mehta", achievement_type: "hackathon", title: "Smart India Hackathon 2026", organization: "AICTE", date: "2026-06-15", confidence: 85 },
  { id: 6, person_name: "Sana Iqbal", achievement_type: "publication", title: "Low-Power ML Accelerators", organization: "Springer", date: "2025-11-05", confidence: 93 },
  { id: 7, person_name: "Rohit Verma", achievement_type: "other", title: "Best Teaching Assistant Award", organization: "Dept. of CSE", date: "2025-12-01", confidence: 97 },
  { id: 8, person_name: "Meera Nair", achievement_type: "certification", title: "Data Structures Certification", organization: "Coursera", date: "2026-02-14", confidence: 89 },
];

let records = SEED_DATA.slice();

export function getAll() {
  return records;
}

export function addRecord(record) {
  const nextId = records.length ? Math.max(...records.map((r) => r.id)) + 1 : 1;
  const withId = { id: nextId, ...record };
  records.push(withId);
  return withId;
}

/** [{ category, count }] grouped by achievement_type, in order of first appearance. */
export function getCategoryCounts(list) {
  const source = list || records;
  const order = [];
  const counts = {};
  source.forEach((r) => {
    const key = r.achievement_type;
    if (!(key in counts)) order.push(key);
    counts[key] = (counts[key] || 0) + 1;
  });
  return order.map((k) => ({ category: k, count: counts[k] }));
}

/** person_name with the most records, or null if empty. */
export function getTopContributor(list) {
  const source = list || records;
  const counts = {};
  source.forEach((r) => {
    counts[r.person_name] = (counts[r.person_name] || 0) + 1;
  });
  let top = null;
  let max = 0;
  Object.keys(counts).forEach((name) => {
    if (counts[name] > max) {
      max = counts[name];
      top = name;
    }
  });
  return top;
}
