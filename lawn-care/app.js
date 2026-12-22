const c = config,
  $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
document.title = c.name + " | " + c.area;
const button = '<a class="cta" href="#request">' + c.action + "</a>",
  call =
    '<a class="call" href="tel:' +
    c.phone.replace(/[^+\d]/g, "") +
    '">Call ' +
    c.phone +
    "</a>";
const pic = (i, eager = false) =>
  "<img " +
  (eager ? "" : 'loading="lazy"') +
  ' src="' +
  c.photos[i][0] +
  '" alt="' +
  c.photos[i][1] +
  '">';
const section = (id, title, body, cls = "") =>
  '<section class="' +
  cls +
  '" id="' +
  id +
  '"><h2>' +
  title +
  "</h2>" +
  body +
  "</section>";
const options = (a) => a.map((x) => "<option>" + x + "</option>").join("");
function field(key, label, type = "text", required = true) {
  let attrs =
    ' id="' +
    key +
    '" name="' +
    key +
    '" aria-describedby="' +
    key +
    'Error" ' +
    (required ? "required" : "");
  let input = Array.isArray(type)
    ? "<select" +
      attrs +
      '><option value="">Choose…</option>' +
      options(type) +
      "</select>"
    : type === "note"
      ? "<textarea" + attrs + ' rows="3"></textarea>'
      : '<input type="' +
        type +
        '"' +
        attrs +
        (type === "date"
          ? ' min="' +
            new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
              .toISOString()
              .slice(0, 10) +
            '"'
          : "") +
        ">";
  return (
    "<label>" +
    label +
    input +
    '<small role="alert" id="' +
    key +
    'Error"></small></label>'
  );
}
const person = field("person", "Your name"),
  phone = field("phone", "Phone", "tel"),
  note = field("note", "Note (optional)", "note", false);
const quote = (r) =>
  '<blockquote><span aria-label="' +
  r[2] +
  ' out of 5 stars">' +
  "★".repeat(r[2]) +
  "</span><p>“" +
  r[5] +
  "”</p><cite><b>" +
  r[0]
    .split(" ")
    .map((w) => w[0])
    .join("") +
  "</b>" +
  r[0] +
  " · " +
  r[1] +
  "<br>" +
  r[4] +
  " · " +
  r[3] +
  "</cite></blockquote>";
const sample = c.sampleReviews
  ? '<p class="sample">Sample reviews for this concept site.</p>'
  : "";
const show = c.showReviews && c.reviews.length,
  average = show
    ? (c.reviews.reduce((n, r) => n + r[2], 0) / c.reviews.length).toFixed(1)
    : "";
const reviews = (body) =>
  show
    ? section(
        "reviews",
        "Reviews",
        '<p class="score">' +
          average +
          " / 5 · " +
          c.reviews.length +
          " reviews</p>" +
          sample +
          body,
      )
    : "";
const faq = section(
  "questions",
  "Common questions",
  c.faq
    .map(
      ([q, a]) =>
        '<div class="answer"><button aria-expanded="false">' +
        q +
        "</button><div inert><p>" +
        a +
        "</p></div></div>",
    )
    .join(""),
);
async function submitRequest(data) {
  await new Promise((resolve) => setTimeout(resolve, 480));
  return "Demo complete. Nothing was sent or saved.";
}
function mount(content, fields, end = "") {
  document.body.innerHTML =
    '<a class="skip" href="#main">Skip to content</a><header><a class="brand" href="#main">' +
    c.name +
    '</a><button id="menu" aria-expanded="false">Menu</button><nav>' +
    Object.entries(c.nav)
      .filter(([id]) => id !== "reviews" || show)
      .map(([id, label]) => '<a href="#' + id + '">' + label + "</a>")
      .join("") +
    "</nav>" +
    button +
    '</header><main id="main">' +
    content +
    faq +
    section(
      "request",
      c.action,
      '<div class="split"><form novalidate autocomplete="off">' +
        fields +
        '<button class="cta">' +
        c.action +
        '</button><output role="status"></output></form><aside>' +
        (show ? quote(c.reviews[0]) + sample : "") +
        call +
        "</aside></div>",
      "deep",
    ) +
    end +
    "</main><footer><strong>" +
    c.name +
    "</strong><span>" +
    c.area +
    " · " +
    c.hours +
    '</span><a href="mailto:' +
    c.email +
    '">' +
    c.email +
    "</a>" +
    (c.concept ? "<span>Concept site. Not a real business.</span>" : "") +
    '</footer><div class="dock">' +
    button +
    call +
    '</div><dialog aria-label="Details"><button class="close">Close ×</button><article></article></dialog>';
  const menu = $("#menu"),
    nav = $("nav");
  function toggle(open) {
    menu.setAttribute("aria-expanded", open);
    nav.classList.toggle("open", open);
    nav.inert = !open && menu.offsetWidth > 0;
  }
  menu.onclick = () => toggle(!nav.classList.contains("open"));
  nav.onclick = () => toggle(false);
  window.addEventListener("resize", () => toggle(false));
  toggle(false);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      toggle(false);
      menu.focus();
    }
  });
  const links = all("nav a");
  function scroll() {
    let active =
      links
        .filter(
          (a) => $(a.hash).getBoundingClientRect().top < innerHeight * 0.42,
        )
        .pop() || links[0];
    links.forEach((a) =>
      a === active
        ? a.setAttribute("aria-current", "location")
        : a.removeAttribute("aria-current"),
    );
    $(".dock").hidden = $("#request").getBoundingClientRect().top < innerHeight;
  }
  window.addEventListener("scroll", scroll);
  window.addEventListener("load", scroll);
  document.fonts.ready.then(scroll);
  scroll();
  all(".answer button").forEach(
    (b) =>
      (b.onclick = () => {
        let d = b.nextElementSibling;
        d.inert = !d.inert;
        b.setAttribute("aria-expanded", !d.inert);
      }),
  );
  let dialog = $("dialog");
  function close() {
    dialog.classList.remove("in");
    setTimeout(
      () => dialog.close(),
      matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 300,
    );
  }
  dialog.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  dialog.onclick = (e) => {
    if (e.target === dialog || e.target.closest(".close")) close();
  };
  let form = $("form");
  function check(el) {
    let v = el.value.trim(),
      msg =
        !v && el.required
          ? "Please fill in " +
            el.labels[0].firstChild.textContent.toLowerCase() +
            "."
          : el.type === "tel" &&
              !/^(1)?\d{10}$/.test(v.replace(/[ ()+.-]/g, ""))
            ? "Enter a 10-digit US number."
            : el.type === "email" && !/^\S+@\S+\.\S+$/.test(v)
              ? "Use a full email like name@example.com."
              : !el.validity.valid
                ? "Choose today or a later date."
                : "";
    $("#" + el.id + "Error").textContent = msg;
    el.setAttribute("aria-invalid", !!msg);
    return msg;
  }
  form.oninput = (e) => {
    if (e.target.getAttribute("aria-invalid") === "true") check(e.target);
    form.querySelector("output").textContent = "";
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    let first = all("form [aria-describedby]").filter(check)[0];
    if (first) return first.focus();
    let send = form.querySelector("button");
    send.disabled = true;
    form.querySelector("output").textContent = await submitRequest(
      Object.fromEntries(new FormData(form)),
    );
    send.disabled = false;
  };
}
function openPanel(html) {
  let d = $("dialog");
  $("dialog article").innerHTML = html;
  d.showModal();
  d.offsetWidth;
  d.classList.add("in");
}
function choices(el) {
  all("#" + el.parentElement.id + " button").forEach((b) =>
    b.setAttribute("aria-pressed", b === el),
  );
}
const mower = `<svg class="mower" viewBox="0 0 110 116" aria-hidden="true"><rect x="5" y="13" width="97" height="90" rx="18" fill="#13261a"/><path stroke="#090e09" stroke-width="20" stroke-dasharray="27 37" d="M10 14H105M10 102H105"/><rect x="12" y="17" width="86" height="82" fill="#ffb81c" rx="17"/><circle cx="52" cy="58" r="33" fill="#303f33" stroke="#fff4bb" stroke-width="2"/><circle cx="52" cy="58" r="22" stroke="#131f16" stroke-width="13" stroke-dasharray="2 3" fill="#1f4d2b"/><path stroke="white" stroke-width="4" d="M48 48L58 58 48 68"/></svg>`;
function compare(id, n, label) {
  return `<div class="compare" id="${id}"><div class="scene">${pic(n, true)}${pic(n + 1, true)}<div class="line">${n ? mower : "<b>↔</b>"}</div></div><label>${label}<input type="range" min="0" max="100" value="45"></label></div>`;
}
const sizes = Object.keys(c.sizes),
  freq = Object.keys(c.frequency);
const filters = (id, label, list) =>
  `<label>${label}<select id="${id}"><option value="">All</option>${options(list)}</select></label>`;
const checks = (id) =>
  `<fieldset id="${id}"><legend>${id === "extras" ? "Add to your cut" : "Services · mowing and edging included"}</legend>${Object.keys(
    c.addons,
  )
    .map((a) => `<label><input type="checkbox" name="${a}">${a}</label>`)
    .join("")}</fieldset>`;
mount(
  `<section class="split deep" id="hero">${pic(4, true)}<div><h1>${c.headline.replace(". ", ".<br>")}</h1><p>${c.intro}</p><div class="row">${button}${call}</div></div>${compare("mow", 2, "Drag to mow the lawn")}</section>` +
    section(
      "estimate",
      "Quick price",
      `<div class="split"><div class="grid">${field("size", "Yard size", sizes)}${field("often", "How often", freq)}${checks("extras")}</div><div><output id="total" aria-live="polite"></output><p>Estimated per visit with mowing and edging. We confirm the price after checking access, grass height and bed size.</p>${button}</div></div>`,
    ) +
    section(
      "services",
      "Gulf Coast calendar",
      `<table><thead><tr>${["Service", ...c.seasons].map((s) => `<th>${s}</th>`).join("")}</tr></thead><tbody>${c.services.map(([s, ...row]) => `<tr><th>${s}</th>${row.map((r, i) => `<td data-season="${c.seasons[i]}">${r}</td>`).join("")}</tr>`).join("")}</tbody></table>`,
      "deep",
    ) +
    section(
      "steps",
      "How it works",
      `<ol>${c.steps.map((x) => `<li>${x}</li>`).join("")}</ol>`,
    ) +
    section(
      "work",
      "Before & after",
      compare(
        "compare",
        0,
        "Slide between before and after · generated examples",
      ),
    ) +
    section(
      "area",
      "Our route",
      `<div class="split"><svg viewBox="0 0 420 245" role="img" aria-label="Schematic of the service area around Mobile Bay"><rect width="420" height="245" fill="#d1deb9"/><path fill="#9bcdd1" d="M195 0L220 90 Q318 123 243 245H140L185 155L201 105Z"/><path stroke="#fff" stroke-width="9" fill="none" d="M0 22L139 94L14 240M0 88L139 94L310 75L420 93M310 75L300 245"/>${c.towns.map(([name, x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#ffb81c" stroke="#14261a" stroke-width="3"/><text x="${x}" y="${y - 12}" font-family="B" text-anchor="middle">${name}</text>`).join("")}</svg><div><h3>${c.area}</h3><p>${c.towns.map((t) => t[0]).join(" · ")}</p>Near the route? Call us to check your address.<br>${call}</div></div>`,
    ) +
    reviews(
      `<div class="row">${filters(
        "townFilter",
        "Town",
        c.towns.map((t) => t[0]),
      )}${filters(
        "serviceFilter",
        "Service",
        c.services.map((s) => s[0]),
      )}</div><div id="cards" class="grid" aria-live="polite"></div>`,
    ),
  person +
    phone +
    field("street", "Street address") +
    field("town", "Town") +
    field("yard", "Yard size", sizes) +
    field("schedule", "How often", freq) +
    checks("servicesWanted") +
    field("when", "Best time to call", c.times),
);
function slide(box) {
  let r = box.querySelector("input");
  const draw = () => box.style.setProperty("--at", r.value + "%");
  let manual = false;
  r.oninput = () => {
    manual = true;
    draw();
  };
  let scene = box.querySelector(".scene");
  function drag(e) {
    let rect = scene.getBoundingClientRect();
    r.value = ((e.clientX - rect.left) * 100) / rect.width;
    r.oninput();
  }
  scene.onpointerdown = (e) => {
    scene.setPointerCapture(e.pointerId);
    drag(e);
  };
  scene.onpointermove = (e) => {
    if (scene.hasPointerCapture(e.pointerId)) drag(e);
  };
  if (box.id === "mow")
    window.addEventListener("scroll", () => {
      if (!manual && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
        r.value = 45 + scrollY / 6;
        draw();
      }
    });
  draw();
}
all(".compare").forEach(slide);
for (let id of ["size", "often"]) $("#" + id).options[0].remove();
function price(fromForm = false) {
  for (let [a, b] of [
    ["#size", "#yard"],
    ["#often", "#schedule"],
  ]) {
    if (fromForm && $(b).value) $(a).value = $(b).value;
    if (!fromForm) $(b).value = $(a).value;
  }
  let total = c.sizes[$("#size").value] * c.frequency[$("#often").value];
  all("#extras input").forEach((el, i) => {
    let other = all("#servicesWanted input")[i];
    if (fromForm) el.checked = other.checked;
    else other.checked = el.checked;
    if (el.checked) total += c.addons[el.name];
  });
  $("#total").textContent =
    "from $" + Math.round(total) + " – $" + Math.ceil(total * 1.32);
}
$("#estimate").onchange = () => price();
$("form").onchange = () => price(true);
price();
if (show) {
  function render() {
    let rows = c.reviews
      .filter((r) => !$("#townFilter").value || r[1] === $("#townFilter").value)
      .filter(
        (r) => !$("#serviceFilter").value || r[4] === $("#serviceFilter").value,
      );
    $("#cards").innerHTML =
      rows.map(quote).join("") || "No matches. Choose All to see more reviews.";
  }
  $("#reviews").onchange = render;
  render();
}
