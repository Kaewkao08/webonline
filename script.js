'use strict'

const addEventOnElem = function (elem, type, callback, options) {
  if (elem instanceof NodeList || Array.isArray(elem)) {
    elem.forEach(el => el.addEventListener(type, callback, options));
  } else if (elem) {
    elem.addEventListener(type, callback, options);
  }
}

/* ---------- mobile drawer ---------- */
const navTogglers = document.querySelectorAll("[data-nav-toggler]");
const navbar = document.querySelector("[data-navbar]");
const navbarLinks = document.querySelectorAll("[data-nav-link]");
const overlay = document.querySelector("[data-overlay]");

const toggleNavbar = function () {
  navbar.classList.toggle("active");
  overlay.classList.toggle("active");
  document.body.classList.toggle("nav-open", navbar.classList.contains("active"));
}

const closeNavbar = function () {
  navbar.classList.remove("active");
  overlay.classList.remove("active");
  document.body.classList.remove("nav-open");
}

addEventOnElem(navTogglers, "click", toggleNavbar);
addEventOnElem(navbarLinks, "click", closeNavbar);
addEventOnElem(document, "keydown", e => { if (e.key === "Escape") closeNavbar(); });
// resizing up to desktop: make sure the drawer is not left open
addEventOnElem(window, "resize", () => { if (window.innerWidth >= 1200) closeNavbar(); });

/* ---------- sticky header (shadow when scrolled, hide on scroll down) ---------- */
const header = document.querySelector("[data-header]");
let lastScrollPos = 0;

const headerScroll = function () {
  const y = Math.max(window.scrollY, 0);   // iOS rubber-band can go negative
  header.classList.toggle("active", y > 150);
  if (Math.abs(y - lastScrollPos) < 8) return;   // ignore tiny moves so the header doesn't flicker on touch
  header.classList.toggle("header-hide", y > 150 && y > lastScrollPos);
  lastScrollPos = y;
}

addEventOnElem(window, "scroll", headerScroll, { passive: true });

/* ---------- scroll reveal ---------- */
const sections = document.querySelectorAll("[data-section]");

if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });
  sections.forEach(s => io.observe(s));
} else {
  sections.forEach(s => s.classList.add("active"));
}

/* ---------- hero slider (auto + swipe) ---------- */
const heroSlider = document.querySelector(".hero-slider");
const heroSlides = document.querySelectorAll(".hero-slider .scrollbar-item");
let heroIndex = 0;

const showSlide = function (i) {
  heroIndex = (i + heroSlides.length) % heroSlides.length;
  heroSlider.style.transform = `translateX(-${heroIndex * 100}%)`;
}

if (heroSlider && heroSlides.length > 1) {
  let timer = setInterval(() => showSlide(heroIndex + 1), 4000);
  let startX = 0;

  heroSlider.addEventListener("touchstart", e => {
    startX = e.touches[0].clientX;
    clearInterval(timer);
  }, { passive: true });

  heroSlider.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) showSlide(heroIndex + (dx < 0 ? 1 : -1));
    timer = setInterval(() => showSlide(heroIndex + 1), 4000);
  }, { passive: true });
}
