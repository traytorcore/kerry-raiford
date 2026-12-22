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
    let first = all("form [name]").filter(check)[0];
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
function plan(i) {
  const drawings = [
    "M45 30h155v45H45zM68 30v45m105 0V30M83 104h99v42H83zM231 40h50v68h-50zM29 119h25v67H29z",
    "M25 25h269v42H25zM50 25v42m40 0V25m130 0v42m-55-42v42M72 103h170v49H72zM94 162h28v21H94zM146 162h28v21h-28zM198 162h28v21h-28z",
    "M88 21h135v142H88zM93 27h58v33H93zM158 27h60v33h-60zM88 81h135M39 25h39v34H39zM233 25h39v34h-39zM252 98h40v90h-40z",
  ];
  return `<svg class="plan" role="img" aria-label="Schematic furniture plan for ${c.projects[i][0]}" viewBox="0 0 316 220" fill="none" stroke="currentColor"><path stroke-width="5" d="M90 210H10V10H306V210H151"/><path stroke-width="2" d="M90 210V150A60 60 0 0 1 150 210 M307 55v80m-6 0V55 ${drawings[i]}"/></svg>`;
}
const palette = (i) => [0, 1, 2].map((j) => pic(4 + 3 * i + j)).join("");
mount(
  `<section id="cover">${pic(0, true)}<div><h1>${c.headline}</h1>${button}</div><a href="#study">Explore the studio ↓</a></section>
<section id="study"><div class="split"><h2>One room, changing light</h2><p>Follow the light from morning to evening. Try a wall finish, wood and fabric together in this concept room.</p></div>
<div class="scene">${pic(3, true)}<div id="layers">${c.materials.map(([name, wall, wood, fabric]) => `<div class="finish" style="--wall:${wall};--wood:${wood};--fabric:${fabric}"><i></i><i></i><i></i></div>`).join("")}</div><div class="dusk"></div></div>
<div class="controls"><label>Morning — Evening<input type="range" id="light" value="12" aria-label="Daylight from morning to evening"></label><div id="materials">${c.materials.map(([name], i) => `<button><span>${palette(i)}</span>${name}</button>`).join("")}</div></div><output id="selection"></output></section>` +
    section(
      "projects",
      "Concept projects",
      c.projects
        .map(
          ([name, text], i) =>
            `<article>${pic(i)}<div><h3><small>0${i + 1} / 03</small>${name}</h3><p>${text}</p><div class="palette">${palette(i)}</div>${plan(i)}</div></article>`,
        )
        .join(""),
    ) +
    section(
      "services",
      "Design services",
      c.services
        .map(
          ([name, desc, p]) =>
            `<div><h3>${name}</h3><p>${desc}</p><span>from $${p.toLocaleString("en-US")}</span></div>`,
        )
        .join(""),
      "deep",
    ) +
    section(
      "timeline",
      "From first call to finished room",
      `<ol>${c.timeline.map(([name, desc]) => `<li><strong>${name}</strong><p>${desc}</p></li>`).join("")}</ol>`,
      "split",
    ) +
    reviews(
      `<div class="split" id="book" tabindex="0" aria-label="Reviews, use left and right arrows"><div id="view"></div><div><div aria-live="polite" id="words"></div><div class="row"><button id="prev" aria-label="Previous review">←</button><output id="page"></output><button id="next" aria-label="Next review">→</button></div></div></div>`,
    ),
  person +
    field("email", "Email", "email") +
    phone +
    field(
      "type",
      "Project type",
      c.services.map((r) => r[0]),
    ) +
    field("rooms", "Rooms") +
    field("budget", "Rough budget", c.budgets) +
    field("start", "Preferred start date", "date") +
    note,
);
$("#light").oninput = (e) => {
  $(".dusk").style.opacity = e.target.value / 100;
  e.target.setAttribute(
    "aria-valuetext",
    Math.round(8 + e.target.value * 0.12) + ":00",
  );
};
all("#materials button").forEach(
  (b, i) =>
    (b.onclick = () => {
      choices(b);
      all(".finish").forEach((el, j) => (el.style.opacity = i === j ? 1 : 0));
      $("#selection").textContent = [0, 1, 2]
        .map((j) => c.photos[4 + 3 * i + j][1])
        .join(" / ");
    }),
);
$("#materials button").click();
if (show) {
  let n = 0,
    start = 0;
  function turn(step) {
    n = (n + step + c.reviews.length) % c.reviews.length;
    let r = c.reviews[n];
    $("#view").innerHTML = pic(r[6], true);
    $("#words").innerHTML = quote(r);
    $("#page").textContent = n + 1 + " / " + c.reviews.length;
  }
  $("#prev").onclick = () => turn(-1);
  $("#next").onclick = () => turn(1);
  $("#book").onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      turn(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
  $("#book").ontouchstart = (e) => (start = e.touches[0].clientX);
  $("#book").ontouchend = (e) => {
    let dx = e.changedTouches[0].clientX - start;
    if (Math.abs(dx) > 45) turn(dx < 0 ? 1 : -1);
  };
  turn(0);
}
