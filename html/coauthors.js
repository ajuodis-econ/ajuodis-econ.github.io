// Interactive co-author network (D3 force layout). Data is written into the page by _coauthors.ejs.
(function () {
  const holder = document.getElementById("coauthor-graph");
  const dataEl = document.getElementById("coauthor-data");
  if (!holder || !dataEl || typeof d3 === "undefined") return;
  const data = JSON.parse(dataEl.textContent);

  const css = getComputedStyle(document.documentElement);
  const accent = (css.getPropertyValue("--site-accent") || "#1F4E79").trim();
  const muted = "#b8c4d1";

  // Nodes: me + co-authors. Links: me–co-author (weight = joint papers), co-author–co-author (shared papers).
  const nodes = [{ id: data.me, me: true, n: data.papers.length }];
  data.people.forEach(p => nodes.push({ id: p.name, n: p.papers.length, papers: p.papers }));
  const links = data.people.map(p => ({ source: data.me, target: p.name, w: p.papers.length, main: true }));
  const pair = {};
  data.papers.forEach(paper => {
    const a = paper.authors;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
      const k = [a[i], a[j]].sort().join("|");
      pair[k] = (pair[k] || 0) + 1;
    }
  });
  Object.entries(pair).forEach(([k, w]) => {
    const [s, t] = k.split("|");
    links.push({ source: s, target: t, w: w, main: false });
  });

  const radius = d => d.me ? 30 : 7 + 5 * Math.sqrt(d.n);
  const width = holder.clientWidth || 700;
  const height = Math.max(420, Math.min(600, width * 0.75));

  const svg = d3.select(holder).append("svg")
    .attr("viewBox", [0, 0, width, height])
    .attr("width", "100%").attr("height", height);

  const tip = d3.select(holder).append("div").attr("class", "coauthor-tip").style("opacity", 0);

  const sim = d3.forceSimulation(nodes)
    .force("link", d3.forceLink(links).id(d => d.id)
      .distance(l => l.main ? Math.min(width, height) * 0.42 - 14 * Math.min(l.w, 6) : 70)
      .strength(l => l.main ? 0.7 : 0.25))
    .force("charge", d3.forceManyBody().strength(-320))
    .force("collide", d3.forceCollide().radius(d => radius(d) + 22))
    .force("x", d3.forceX(width / 2).strength(0.06))
    .force("y", d3.forceY(height / 2).strength(0.07));

  const link = svg.append("g").selectAll("line").data(links).join("line")
    .attr("stroke", l => l.main ? accent : "#9aa5b1")
    .attr("stroke-opacity", l => l.main ? 0.35 : 0.6)
    .attr("stroke-dasharray", l => l.main ? null : "3,3")
    .attr("stroke-width", l => l.main ? 1 + 1.4 * l.w : 1.2);

  const node = svg.append("g").selectAll("g").data(nodes).join("g")
    .attr("class", "coauthor-node")
    .style("cursor", d => d.me ? "default" : "pointer")
    .call(d3.drag()
      .on("start", (e, d) => { if (!e.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
      .on("drag", (e, d) => { d.fx = e.x; d.fy = e.y; })
      .on("end", (e, d) => { if (!e.active) sim.alphaTarget(0); if (!d.me) { d.fx = null; d.fy = null; } }));

  node.append("circle")
    .attr("r", radius)
    .attr("fill", d => d.me ? accent : "#ffffff")
    .attr("stroke", accent)
    .attr("stroke-width", d => d.me ? 0 : 2);

  node.append("text")
    .text(d => d.id)
    .attr("text-anchor", "middle")
    .attr("dy", d => d.me ? "0.35em" : radius(d) + 13)
    .attr("fill", d => d.me ? "#ffffff" : "#333")
    .style("font-size", d => d.me ? "11px" : "12px")
    .style("font-weight", d => d.me ? 700 : 500)
    .style("pointer-events", "none");

  function neighbours(d) {
    const set = new Set([d.id]);
    links.forEach(l => {
      if (l.source.id === d.id) set.add(l.target.id);
      if (l.target.id === d.id) set.add(l.source.id);
    });
    return set;
  }

  node.filter(d => !d.me)
    .on("mouseenter", (e, d) => {
      const near = neighbours(d);
      node.style("opacity", n => near.has(n.id) ? 1 : 0.25);
      link.style("opacity", l => (l.source.id === d.id || l.target.id === d.id) ? 1 : 0.08);
      const items = d.papers.map(i => {
        const p = data.papers[i];
        const tag = p.kind === "Publication" ? p.year : p.kind.toLowerCase();
        return "<li>" + p.title.replace(/</g, "&lt;") + " <span>(" + tag + ")</span></li>";
      }).join("");
      tip.html("<strong>" + d.id + "</strong> · " + d.n + (d.n === 1 ? " paper" : " papers") + "<ul>" + items + "</ul>")
        .style("opacity", 1);
    })
    .on("mousemove", (e) => {
      const box = holder.getBoundingClientRect();
      let x = e.clientX - box.left + 14, y = e.clientY - box.top + 14;
      if (x > box.width - 300) x = Math.max(0, x - 320);
      tip.style("left", x + "px").style("top", y + "px");
    })
    .on("mouseleave", () => {
      node.style("opacity", 1); link.style("opacity", 1); tip.style("opacity", 0);
    })
    .on("click", (e, d) => {
      const item = document.querySelector('.coauthor-item[data-name="' + d.id.replace(/"/g, '\\"') + '"]');
      if (item) {
        item.open = true;
        item.classList.add("flash");
        item.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => item.classList.remove("flash"), 1600);
      }
    });

  sim.on("tick", () => {
    nodes.forEach(d => {
      const r = radius(d) + 4;
      d.x = Math.max(r, Math.min(width - r, d.x));
      d.y = Math.max(r, Math.min(height - r - 16, d.y));
    });
    link.attr("x1", l => l.source.x).attr("y1", l => l.source.y)
        .attr("x2", l => l.target.x).attr("y2", l => l.target.y);
    node.attr("transform", d => "translate(" + d.x + "," + d.y + ")");
  });
})();
