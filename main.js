const $ = (s) => document.querySelector(s);
const FIRST = 12;
let lenis;

/* ---------- catalogue ---------- */
const priceText = (p) => (p.price ? `₹${p.price.toLocaleString("en-IN")}` : "Ask for price");
let cat = "all";
let showAll = false;

function card(p) {
  const li = document.createElement("li");
  li.innerHTML = `<button class="card" type="button"><span class="card__photo"><img loading="lazy" width="512" height="683" alt=""></span><span class="card__name"></span><span class="price"></span></button>`;
  li.querySelector("img").src = `img/${p.img}.webp`;
  li.querySelector(".card__name").textContent = p.name;
  li.querySelector(".price").textContent = priceText(p);
  li.firstChild.addEventListener("click", () => openGift(p));
  return li;
}

function render() {
  const all = PRODUCTS.filter((p) => cat === "all" || p.cat === cat);
  const list = cat === "all" && !showAll ? all.slice(0, FIRST) : all;
  $(".grid").replaceChildren(...list.map(card));
  $(".more").hidden = list.length === all.length;
  $(".more").textContent = `Show all ${all.length} gifts`;
  $("#count").textContent = `Showing ${list.length} of ${all.length} gifts`;
  document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.cat === cat));
  window.ScrollTrigger?.refresh(); // the page height changed, so the pinned letters move
}

for (const [id, label] of [["all", "All gifts"], ...Object.entries(CATEGORIES)]) {
  const b = document.createElement("button");
  b.className = "chip";
  b.type = "button";
  b.dataset.cat = id;
  b.textContent = label;
  b.addEventListener("click", () => { cat = id; render(); });
  $(".chips").append(b);
}
$(".more").addEventListener("click", () => {
  showAll = true;
  render();
  $(`.grid li:nth-child(${FIRST + 1}) button`).focus({ preventScroll: true });
});
render();

/* ---------- gifts by occasion ---------- */
function pickOccasion(name) {
  $(".occasions__gifts").replaceChildren(...OCCASIONS[name].map((img) => card(PRODUCTS.find((p) => p.img === img))));
  document.querySelectorAll(".occasion").forEach((b) => b.setAttribute("aria-pressed", b.textContent === name));
}
for (const name of Object.keys(OCCASIONS)) {
  const b = document.createElement("button");
  b.className = "occasion";
  b.type = "button";
  b.textContent = name;
  b.addEventListener("click", () => pickOccasion(name));
  $(".occasions__list").append(b);
}
pickOccasion(Object.keys(OCCASIONS)[0]);

/* ---------- menu on small screens ---------- */
const toggle = $(".nav__toggle");
function setMenu(open) {
  $("#menu").classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", open);
  toggle.textContent = open ? "Close" : "Menu";
}
toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
$("#menu").addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("#menu").classList.contains("open")) { setMenu(false); toggle.focus(); }
});

/* ---------- gift sheet ---------- */
const sheet = $(".sheet");
const HINT = $("#d-hint").textContent;

function openGift(p) {
  $("#d-img").src = `img/${p.img}.webp`;
  $("#d-img").alt = p.name;
  $("#d-name").textContent = p.name;
  $("#d-price").textContent = priceText(p);
  $("#d-about").textContent = p.about;
  $("#d-msg").value = `Hi Eva! I'd like to order the ${p.name}.\nName to put on it: \nOccasion: \nNeeded by: \nMy budget: `;
  $("#d-hint").textContent = HINT;
  sheet.showModal();
  sheet.scrollTop = 0;
  lenis?.stop();
}
sheet.addEventListener("close", () => lenis?.start());
sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
$(".close").addEventListener("click", () => sheet.close());
// Instagram links can't carry a message, so it is copied for the customer to paste.
$("#d-send").addEventListener("click", () => {
  const failed = () => { $("#d-hint").textContent = "Couldn't copy it. Select the message above and copy it yourself."; };
  if (!navigator.clipboard) return failed();
  navigator.clipboard.writeText($("#d-msg").value).then(() => { $("#d-hint").textContent = "Copied. Paste it into the chat."; }, failed);
});

/* ---------- motion: the page is complete without it ---------- */
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    if (window.Lenis) {
      lenis = new Lenis({ anchors: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.lagSmoothing(0);
    }
    const raf = (t) => lenis?.raf(t * 1000);
    gsap.ticker.add(raf);

    // hero: words rise, gifts drop in, then float
    gsap.timeline({ defaults: { ease: "power3.out" } })
      .from(".line > span", { yPercent: 110, duration: 0.9, stagger: 0.09 })
      .from(".hero__foot", { y: 20, autoAlpha: 0, duration: 0.5 }, "-=0.45")
      .from(".cut img", { y: -120, rotation: () => gsap.utils.random(-28, 28), scale: 0.6, autoAlpha: 0, duration: 1, ease: "back.out(1.5)", stagger: 0.08 }, 0.25)
      .add(() => gsap.utils.toArray(".cut img").forEach((el, i) =>
        gsap.to(el, { y: i % 2 ? 12 : -12, rotation: i % 2 ? 2.5 : -2.5, duration: 2.6 + i * 0.3, ease: "sine.inOut", yoyo: true, repeat: -1 })));

    // each gift leaves at its own speed as the hero scrolls away
    gsap.utils.toArray(".cut").forEach((el, i) =>
      gsap.to(el, { yPercent: -25 - i * 14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } }));

    gsap.utils.toArray(".reveal").forEach((el) =>
      gsap.from(el, { clipPath: "inset(0 0 100% 0)", y: 40, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } }));

    gsap.utils.toArray(".order__photo img").forEach((el) =>
      gsap.fromTo(el, { scale: 1.16 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom 60%", scrub: true } }));

    return () => { gsap.ticker.remove(raf); lenis?.destroy(); lenis = undefined; };
  });

  // letters slide sideways while the section holds; phones (either way up) and reduced motion swipe instead
  mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px) and (min-height: 600px)", () => {
    const track = $(".letters__track");
    const view = $(".letters__view");
    const far = () => track.scrollWidth - view.clientWidth;
    view.style.overflowX = "clip";
    view.removeAttribute("tabindex");
    gsap.to(track, { x: () => -far(), ease: "none", scrollTrigger: { trigger: ".letters", start: "top top", end: () => `+=${far()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true } });
    return () => { view.style.overflowX = ""; view.tabIndex = 0; };
  });

  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
