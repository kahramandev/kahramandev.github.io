import { writeFileSync } from "node:fs";

const login = process.env.GH_LOGIN || "kahramandev";
const token = process.env.GH_TOKEN;
const query = `
query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query, variables: { login } }),
});
const json = await res.json();
if (!res.ok || json.errors) {
  console.error(JSON.stringify(json, null, 2));
  process.exit(1);
}

const levels = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const cal = json.data.user.contributionsCollection.contributionCalendar;
const out = {
  total: cal.totalContributions,
  updated: new Date().toISOString(),
  weeks: cal.weeks.map((w) =>
    w.contributionDays.map((d) => ({ d: d.date, c: d.contributionCount, l: levels[d.contributionLevel] }))
  ),
};
writeFileSync("data/contributions.json", JSON.stringify(out));
console.log(`Saved ${out.total} contributions`);
