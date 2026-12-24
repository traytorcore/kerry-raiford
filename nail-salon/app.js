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
        .pop();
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
        el.id === "day" && v && c.closedDays.includes(new Date(v).getUTCDay())
          ? "Pick a day within " + c.bookingDays + "."
          : !v && el.required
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
const shades = Object.keys(c.shades),
  tones = ["#ffd5bb", "#df996e", "#ae6846", "#713c2a", "#46261c"];
const hand = `<svg viewBox="0 0 430 390" role="img" aria-label="Illustrated hand previewing the selected polish">
<defs><linearGradient id="gloss"><stop stop-color="#000" stop-opacity=".22"/><stop offset=".34" stop-color="white" stop-opacity=".3"/><stop offset=".7" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient><path id="tip" d="M-17 0Q-16-35 0-43Q16-35 17 0Q16 17 0 17Q-16 17-17 0"/></defs>
<g fill="var(--skin)" stroke="#481520" stroke-width="2.3" transform="rotate(-13 210 215)">
<path d="M134 420L138 345Q85 317 75 248L37 182Q25 151 47 146Q61 143 76 161L118 213L116 90Q115 58 138 58Q160 58 161 90L170 177L178 59Q182 32 201 34Q222 34 222 59L220 175L244 75Q251 50 270 57Q292 62 285 93L268 196L300 135Q313 112 330 120Q350 130 337 158L307 245Q296 306 261 343L258 420Z"/>
${[
  [52, 170, -35],
  [139, 88, -4],
  [200, 62, 4],
  [263, 84, 12],
  [316, 148, 24],
]
  .map(
    ([x, y, r], i) =>
      `<g transform="translate(${x} ${y}) rotate(${r})"><use href="#tip" class="nail" style="transition-delay:${i * 70}ms"/><use href="#tip" fill="url(#gloss)" opacity=".26"/><path d="M-8-6Q-8-20 0-28" fill="none" stroke="white" stroke-linecap="round" stroke-width="4"/></g>`,
  )
  .join("")}
<path d="M160 136l-43 1M174 110l47 2M235 134l41 8" stroke="#ffdf8c" stroke-width="9"/></g></svg>`;
const swatch = (name, i) =>
  `<button aria-label="${name}" title="${name}" style="--shade:${c.shades[name]}" data-index="${i}"></button>`;
const campaigns = {
  signature: "Four hands spell Marlowe with cobalt French almonds, short square hibiscus nails, mint chrome stilettos and pink pearl coffin nails",
  night: "Marlowe in chrome hearts, violet thorns, silver stars and gold ribbons",
  coast: "Marlowe in blue waves, hibiscus, silver ripples and pearls",
  garden: "Marlowe in lily stems, red bows, golden rays and blue blossoms",
  cherry: "Four sets spell Marlowe in silver chrome, cherry stems, green cat-eye waves and daisy vines",
  flame: "Marlowe in red jelly flames, chocolate vines, blue aura and silver pearl swirls",
  ribbon: "Marlowe in gold rays, black thorns, blue porcelain flowers and a pink ribbon"
};
const variant = new URLSearchParams(location.search).get("hero");
const hero = Object.hasOwn(campaigns, variant) ? variant : "signature";
const messages = {
  night: ["Three weeks is<br>too long to hate<br>your nails.", "Too pointy? A little too dark? Tell us while you’re in the chair. We’ll adjust the shape and shade together."],
  coast: ["Love them on<br>the first look.", "Bring your saved photos. We’ll try the color on one nail so you can see it against your skin before you commit."],
  garden: ["No more waiting<br>for them to<br>grow out.", "Shorter tips, a softer curve, a finer line. Show us what you’d change about your last set and we’ll start there."]
};
const [headline, intro] = messages[hero === "signature" ? "night" : hero] || ["No more<br>“&#8202;it’s fine.”", "Show us your inspo. We’ll check the shape, length and color with you before we finish the set."];
mount(
  `<section class="campaign ${hero}">
<div class="opening">
<h1>${headline}</h1>
<div><small>✦　${c.area}</small>
<p>${intro}</p>
<a href="#looks">Explore the sets　↘</a></div>
</div>
<img src="assets/${hero}.jpg" alt="${campaigns[hero]}">
</section>` +
    section(
      "looks",
      "Every set, <i>its own.</i>",
      `<div id="filters" class="row">${["All", ...new Set(c.styles)].map((x) => `<button>${x}</button>`).join("")}</div><p>Concept looks for inspiration</p><div class="mosaic">${c.photos
        .slice(0, c.styles.length)
        .map((_, i) => `<button>${pic(i)}</button>`)
        .join("")}</div>`,
    ) +
    section("spin", "Can’t pick?<br><i>Spin for it.</i>",
      `<div class="machine"><div class="reels" aria-hidden="true">${"<div></div>".repeat(5)}</div>
      <output id="result" aria-live="polite">Five fingers. One surprise palette.</output>
      <button class="cta" id="roll">Spin ✦</button> <a id="keep" hidden href="#request">Book this set ↗</a></div>`) +
  `<section id="wall"><div><h2>${c.headline.replace("your polish.", "your&nbsp;polish.")}</h2><p>${c.intro}</p>${button}</div><div class="studio">${pic(c.styles.length, true)}<div class="hand">${hand}<span aria-hidden="true">✦</span></div></div>
<div class="rack"><div><strong>Try a shade</strong> <output id="shadeName"></output><div id="colors">${shades.map(swatch).join("")}</div></div><div>Skin tone<div id="tones">${tones.map((v, i) => `<button style="--shade:${v}" aria-label="Skin tone ${i + 1} of 5"></button>`).join("")}</div></div></div></section>` +
    section(
      "services",
      "The menu",
      Object.entries(c.services)
        .map(
          ([title, list]) =>
            `<div><h3>${title}</h3>${list.map(([s, p, m]) => `<p>${s} <span>${m} min · from $${p}</span></p>`).join("")}</div>`,
        )
        .join(""),
      "grid",
    ) +
    section(
      "care",
      "Clean & careful",
      c.care.map((x) => `<p>${x}</p>`).join(""),
      "deep",
    ) +
    reviews(
      `<div class="swatches">${c.reviews.map((r) => `<button style="--shade:${Object.values(c.shades)[r[6]]}"><b>${shades[r[6]]}</b>${r[0]} · ${r[2]} ★</button>`).join("")}</div>`,
    ),
  field(
    "service",
    "Service",
    Object.values(c.services)
      .flat()
      .map((s) => s[0]),
  ) +
    field("shade", "I want this shade", shades) +
    field("day", "Day (" + c.bookingDays + ")", "date") +
    field("time", "Time", c.times) +
    person +
    phone +
    note,
  section("visit", "Come see us", `<p>${c.area} · ${c.hours}</p>${c.parking}`),
);
all("#colors button").forEach(
  (b, i) =>
    (b.onclick = () => {
      $("#shade").value = shades[i];
      $("#shadeName").textContent = shades[i];
      $("#wall").style.setProperty("--paint", c.shades[shades[i]]);
      choices(b);
    }),
);
$("#shade").onchange = (e) => {
  if (e.target.value) all("#colors button")[e.target.selectedIndex - 1].click();
};
all("#tones button").forEach(
  (b, i) =>
    (b.onclick = () => {
      $("#wall").style.setProperty("--skin", tones[i]);
      choices(b);
    }),
);
all("#filters button").forEach(
  (b) =>
    (b.onclick = () => {
      choices(b);
      all(".mosaic button").forEach(
        (x, i) =>
          (x.hidden = b.textContent !== "All" && b.textContent !== c.styles[i]),
      );
    }),
);
all(".mosaic button").forEach(
  (b, i) => (b.onclick = () => openPanel(pic(i, true))),
);
all(".swatches button").forEach(
  (b, i) => (b.onclick = () => openPanel(quote(c.reviews[i]) + sample)),
);
$("#colors button").click();
all("#tones button")[1].click();
$("#filters button").click();
requestAnimationFrame(() =>
  requestAnimationFrame(() => $("#wall").classList.add("ready")),
);

const reels = all(".reels div");
const palettes = [[0,2,8,2,0],[5,6,7,6,5],[9,1,2,1,9],[4,3,1,3,4],[8,7,2,7,8],[0,9,0,9,0]];
let current = 0;
function paintSet() {
  reels.forEach((el,i) => {
    el.style.setProperty("--color", c.shades[shades[palettes[current][i]]]);
  });
}
paintSet();
$("#roll").onclick = async () => {
  const roll = $("#roll");
  roll.disabled = true;
  $("#keep").hidden = true;
  $("#result").textContent = "Spinning…";
  current = (current + 1 + Math.floor(Math.random()*(palettes.length-1))) % palettes.length;
  paintSet();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    await Promise.all(reels.map((el,i) => el.animate([
      {transform:"translateY(-80%)",opacity:0},
      {transform:"translateY(0)",opacity:1}
    ], {duration:160, iterations:4+i, easing:"ease-out"}).finished));
  }
  $("#result").textContent = [...new Set(palettes[current].map(i=>shades[i]))].join(" + ");
  roll.textContent = "Spin again ✦";
  roll.disabled = false;
  $("#keep").hidden = false;
};
$("#keep").onclick = () => {
  const set = palettes[current];
  all("#colors button")[set[0]].click();
  const noteField = $("#note");
  const other = noteField.value.replace(/^Spin palette: .*($|\n)/m,"");
  noteField.value = "Spin palette: " + set.map(i=>shades[i]).join(" / ") + "\n" + other;
};
