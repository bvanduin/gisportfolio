// ---- EDIT THESE ----
const SITE = { name: "Benjamin van Duin", email: "bvanduin1@gmail.com" };
// --------------------
const NAV = [["index.html","Home"],["work.html","Maps & Projects"],["about.html","About"],["resume.pdf","Resume"]];
const $ = s => document.querySelector(s);
const here = location.pathname.split("/").pop() || "index.html";
const cur = here === "project.html" ? "work.html" : here;
$("#hdr").innerHTML = `<div class="wrap"><a class="logo" href="index.html">${SITE.name}</a><nav aria-label="Main">${NAV.map(([h,t]) => `<a href="${h}"${h===cur?' aria-current="page"':""}>${t}</a>`).join("")}<a class="btn nav-btn" href="mailto:${SITE.email}?subject=Portfolio%20inquiry">Contact me</a></nav></div>`;

// Newest first. "date" is YYYY-MM; months 1-6 show as Spring, 7-12 as Fall.
const term = d => d ? (+d.slice(5, 7) >= 7 ? "Fall " : "Spring ") + d.slice(0, 4) : "";
const load = () => fetch("data/projects.json").then(r => r.json()).then(ps => ps.sort((a, b) => (b.date || "").localeCompare(a.date || "")));
const fail = () => { const t = $("#grid") || $("#featured") || $("#project"); if (t) t.textContent = "Could not load projects. If you opened the file directly, run a local server."; };
const card = p => `<a class="panel" href="project.html?p=${p.slug}"><div class="frame${p.fit === "contain" ? " contain" : ""}" style="aspect-ratio:16/9"><span class="ph">${p.title}</span>${p.thumbnail ? `<img src="${p.thumbnail}" alt="" loading="lazy" onerror="this.remove()">` : ""}</div><div class="cap"><h3>${p.title}</h3><p class="meta">${[term(p.date), p.category].filter(Boolean).join(", ")}</p></div></a>`;

if ($("#featured")) load().then(ps => { $("#featured").innerHTML = ps.filter(p => p.featured).map(card).join(""); }).catch(fail);
if ($("#grid")) load().then(ps => { $("#grid").innerHTML = ps.map(card).join(""); }).catch(fail);

if ($("#project")) load().then(ps => {
  const p = ps.find(x => x.slug === new URLSearchParams(location.search).get("p"));
  if (!p) { $("#project").innerHTML = '<p>Project not found. <a href="work.html">Back to Maps &amp; Projects</a></p>'; return; }
  document.title = p.title + " | " + SITE.name;
  const figs = p.figures || [];
  const steps = p.model ? figs : figs.slice(1);
  const media = p.model ? `<div class="frame viewer" id="viewer"><span class="ph"></span></div><p class="note">Drag to rotate, scroll to zoom.</p>`
    : figs.length ? `<div class="panel"><div class="frame player auto"><img class="hero" src="${figs[0].image}" alt="${figs[0].title || p.title}"></div></div>`
    : `<div class="panel"><div class="frame" style="aspect-ratio:16/9"><span class="ph">${p.title}</span></div></div>`;
  const row = (k, v) => v ? `<dt>${k}</dt><dd>${v}</dd>` : "";
  const sec = (h, t) => t ? `<h2>${h}</h2><p class="prose">${t}</p>` : "";
  $("#project").innerHTML = `<div class="proj">
    <div>${media}${p.link ? `<p><a class="btn" href="${p.link[0]}" target="_blank" rel="noopener">${p.link[1]}</a></p>` : ""}</div>
    <div><h1 class="ptitle">${p.title}</h1>
    <dl>${row("Created", term(p.date))}${row("Type", p.category)}${row("Context", p.context)}${row("Tools", (p.tools || []).join(", "))}${row("Data", p.data)}${row("My role", p.role)}</dl>
    ${p.stat ? `<p class="stat">${p.stat}</p>` : ""}<p class="prose">${p.summary}</p>
    ${(p.sections || []).map(s => sec(s.h, s.t)).join("")}</div></div>
    ${steps.length ? `<section class="process"><h2>${p.figuresLabel || "Figures"}</h2><div class="carousel" tabindex="0" role="group" aria-roledescription="carousel" aria-label="${p.figuresLabel || "Figures"}"></div></section>` : ""}
    <p class="back"><a href="work.html">Back to Maps &amp; Projects</a></p>`;
  if (steps.length) carousel($(".carousel"), steps);
  if (p.model) { if (window.TreeViewer) TreeViewer($("#viewer"), p.model); else $("#viewer .ph").textContent = "3D viewer unavailable."; }
}).catch(fail);

function carousel(el, steps) {
  el.innerHTML = `<div class="frame"><span class="ph"></span><img alt=""></div>
    <div class="side"><div class="cap"><h3></h3><p></p></div>
    <div class="ctrl"><button class="cbtn" type="button" aria-label="Previous">Previous</button><span class="count" aria-live="polite"></span><button class="cbtn" type="button" aria-label="Next">Next</button></div></div>`;
  const [prev, next] = el.querySelectorAll(".cbtn");
  const img = el.querySelector("img"), ph = el.querySelector(".ph"), h = el.querySelector("h3"), t = el.querySelector(".cap p"), n = el.querySelector(".count");
  let i = 0;
  const show = k => {
    i = Math.max(0, Math.min(steps.length - 1, k)); const s = steps[i];
    ph.textContent = s.title || `Figure ${i + 1}`; img.hidden = false; img.src = s.image; img.alt = s.title || "";
    h.textContent = s.title || ""; h.hidden = !s.title; t.textContent = s.text || ""; t.hidden = !s.text;
    n.textContent = `${i + 1} / ${steps.length}`; prev.disabled = i === 0; next.disabled = i === steps.length - 1;
  };
  img.onerror = () => { img.hidden = true; };
  prev.onclick = () => show(i - 1); next.onclick = () => show(i + 1);
  el.onkeydown = e => { if (e.key === "ArrowLeft") show(i - 1); if (e.key === "ArrowRight") show(i + 1); };
  show(0);
}
