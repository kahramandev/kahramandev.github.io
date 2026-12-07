const USER = "kahramandev";

// 1. Contribution heatmap, read from data/contributions.json (refreshed by the GitHub Action)
async function renderContributions() {
  const map = document.getElementById("heatmap");
  const summary = document.getElementById("activity-summary");
  try {
    const res = await fetch("data/contributions.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    if (!data.weeks || !data.weeks.length) {
      summary.textContent = "Contribution data appears after the first workflow run.";
      return;
    }
    data.weeks.forEach((week, col) => {
      week.forEach((day) => {
        const cell = document.createElement("i");
        cell.className = `cell l${day.l}`;
        cell.style.gridColumn = col + 1;
        cell.style.gridRow = new Date(day.d + "T00:00:00Z").getUTCDay() + 1;
        cell.title = `${day.c} contribution${day.c === 1 ? "" : "s"} on ${day.d}`;
        map.appendChild(cell);
      });
    });
    summary.textContent = `${data.total.toLocaleString()} contributions in the last year`;
    map.setAttribute("aria-label", summary.textContent);
    const scroller = document.getElementById("heat-scroll");
    scroller.scrollLeft = scroller.scrollWidth; // show the most recent weeks first on small screens
  } catch {
    summary.innerHTML = `Could not load contributions. See them on <a href="https://github.com/${USER}">GitHub</a>.`;
  }
}

// 2. Projects, read live from the public GitHub API (no token, 60 requests/hour per visitor)
async function renderRepos() {
  const list = document.getElementById("repos");
  try {
    const res = await fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=30`);
    if (!res.ok) throw new Error(res.status);
    const repos = (await res.json())
      .filter((r) => !r.fork && r.name !== `${USER}.github.io`)
      .slice(0, 6);
    list.replaceChildren();
    if (!repos.length) {
      list.innerHTML = '<li class="muted">No public projects yet.</li>';
      return;
    }
    repos.forEach((r) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "repo-name";
      a.href = r.html_url;
      a.textContent = r.name;
      const desc = document.createElement("div");
      desc.textContent = r.description || "No description yet.";
      const meta = document.createElement("div");
      meta.className = "repo-meta";
      meta.textContent = [r.language, `${r.stargazers_count} stars`, `updated ${new Date(r.pushed_at).toLocaleDateString()}`]
        .filter(Boolean).join(", ");
      li.append(a, desc, meta);
      list.appendChild(li);
    });
  } catch {
    list.innerHTML = `<li class="muted">Could not load projects. See <a href="https://github.com/${USER}?tab=repositories">GitHub</a>.</li>`;
  }
}

renderContributions();
renderRepos();
