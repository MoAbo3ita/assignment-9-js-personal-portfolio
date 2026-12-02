// ^ Write your JavaScript code here
"use strict";

const html = document.documentElement;
const body = document.body;

const navLinksBox = document.getElementById("nav-links");
const mobileMenuBtn = document.getElementById("mobile-menu-btn");

function setMenuOpen(open) {
  navLinksBox.classList.toggle("active", open);
  mobileMenuBtn.setAttribute("aria-expanded", String(open));
  mobileMenuBtn.querySelector("i").className = open ? "fa-solid fa-xmark" : "fa-solid fa-bars";
}

mobileMenuBtn.addEventListener("click", () => {
  setMenuOpen(!navLinksBox.classList.contains("active"));
});

const navLinks = document.querySelectorAll(".nav-links a[href^='#']");
const header = document.getElementById("header");

const sections = [...navLinks]
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

function updateActiveLink() {
  const offset = header.offsetHeight + 100;
  let currentId = sections[0].id;

  sections.forEach((section) => {
    if (window.scrollY + offset >= section.offsetTop) {
      currentId = section.id;
    }
  });

  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2) {
    currentId = sections[sections.length - 1].id;
  }

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
  });
}

navLinks.forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));

const themeToggleBtn = document.getElementById("theme-toggle-button");

function applyTheme(theme) {
  if (theme === "dark") {
    html.classList.add("dark");
  } else {
    html.classList.remove("dark");
  }
  themeToggleBtn.setAttribute("aria-pressed", String(theme === "dark"));
}

applyTheme(localStorage.getItem("theme") || "dark");

themeToggleBtn.addEventListener("click", () => {
  const newTheme = html.classList.contains("dark") ? "light" : "dark";
  applyTheme(newTheme);
  localStorage.setItem("theme", newTheme);
});

const filterButtons = document.querySelectorAll(".portfolio-filter");
const portfolioItems = document.querySelectorAll(".portfolio-item");

const ACTIVE_FILTER = ["active", "bg-linear-to-r", "from-primary", "to-secondary", "text-white", "hover:shadow-lg", "hover:shadow-primary/50"];
const NORMAL_FILTER = ["bg-white", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300", "hover:bg-slate-100", "dark:hover:bg-slate-700", "border", "border-slate-300", "dark:border-slate-700"];

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => {
      btn.classList.remove(...ACTIVE_FILTER);
      btn.classList.add(...NORMAL_FILTER);
      btn.setAttribute("aria-pressed", "false");
    });
    button.classList.remove(...NORMAL_FILTER);
    button.classList.add(...ACTIVE_FILTER);
    button.setAttribute("aria-pressed", "true");

    const filter = button.dataset.filter;
    portfolioItems.forEach((item) => {
      const show = filter === "all" || item.dataset.category === filter;
      item.classList.toggle("hidden", !show);
    });
  });
});

const track = document.getElementById("testimonials-carousel");
const cards = track.querySelectorAll(".testimonial-card");
const nextBtn = document.getElementById("next-testimonial");
const prevBtn = document.getElementById("prev-testimonial");
const indicatorsBox = document.querySelector(".carousel-indicator").parentElement;
const indicatorTemplate = document.querySelector(".carousel-indicator").cloneNode();

let currentSlide = 0;
let autoPlayTimer = null;

function getCardsPerView() {
  if (window.matchMedia("(min-width: 1024px)").matches) return 3;
  if (window.matchMedia("(min-width: 640px)").matches) return 2;
  return 1;
}

function getMaxSlide() {
  return Math.max(0, cards.length - getCardsPerView());
}

function buildIndicators() {
  indicatorsBox.innerHTML = "";
  for (let i = 0; i <= getMaxSlide(); i++) {
    const dot = indicatorTemplate.cloneNode();
    dot.dataset.index = i;
    dot.setAttribute("aria-label", `التوصية ${i + 1}`);
    dot.addEventListener("click", () => {
      goToSlide(i);
      restartAutoPlay();
    });
    indicatorsBox.appendChild(dot);
  }
}

function updateIndicators() {
  indicatorsBox.querySelectorAll(".carousel-indicator").forEach((dot, i) => {
    const isActive = i === currentSlide;
    dot.classList.toggle("bg-accent", isActive);
    dot.classList.toggle("w-8", isActive);
    dot.classList.toggle("w-3", !isActive);
    dot.classList.toggle("bg-slate-400", !isActive);
    dot.setAttribute("aria-selected", String(isActive));
  });
}

function goToSlide(index) {
  const max = getMaxSlide();
  if (index > max) index = 0;
  if (index < 0) index = max;
  currentSlide = index;

  const cardWidth = 100 / getCardsPerView();
  track.style.transform = `translateX(${currentSlide * cardWidth}%)`;
  updateIndicators();
}

function startAutoPlay() {
  autoPlayTimer = setInterval(() => goToSlide(currentSlide + 1), 5000);
}

function restartAutoPlay() {
  clearInterval(autoPlayTimer);
  startAutoPlay();
}

nextBtn.addEventListener("click", () => {
  goToSlide(currentSlide + 1);
  restartAutoPlay();
});

prevBtn.addEventListener("click", () => {
  goToSlide(currentSlide - 1);
  restartAutoPlay();
});

track.addEventListener("mouseenter", () => clearInterval(autoPlayTimer));
track.addEventListener("mouseleave", restartAutoPlay);

let touchStartX = 0;
track.addEventListener("touchstart", (e) => (touchStartX = e.touches[0].clientX), { passive: true });
track.addEventListener("touchend", (e) => {
  const diff = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(diff) < 50) return;
  goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1);
  restartAutoPlay();
});

let lastCardsPerView = getCardsPerView();
window.addEventListener("resize", () => {
  if (getCardsPerView() !== lastCardsPerView) {
    lastCardsPerView = getCardsPerView();
    buildIndicators();
  }
  goToSlide(Math.min(currentSlide, getMaxSlide()));
});

buildIndicators();
goToSlide(0);
startAutoPlay();

const settingsToggle = document.getElementById("settings-toggle");
const settingsSidebar = document.getElementById("settings-sidebar");
const closeSettingsBtn = document.getElementById("close-settings");
const resetSettingsBtn = document.getElementById("reset-settings");
const fontOptions = document.querySelectorAll(".font-option");
const colorsGrid = document.getElementById("theme-colors-grid");

const THEME_COLORS = [
  { name: "Purple Blue", primary: "#6366f1", secondary: "#8b5cf6" },
  { name: "Pink Orange", primary: "#ec4899", secondary: "#f97316" },
  { name: "Green Emerald", primary: "#10b981", secondary: "#059669" },
  { name: "Blue Cyan", primary: "#3b82f6", secondary: "#06b6d4" },
  { name: "Red Rose", primary: "#ef4444", secondary: "#f43f5e" },
  { name: "Amber Orange", primary: "#f59e0b", secondary: "#ea580c" },
];
const DEFAULT_FONT = "tajawal";
const FONT_CLASSES = ["font-alexandria", "font-tajawal", "font-cairo"];

function setSettingsOpen(open) {
  settingsSidebar.classList.toggle("translate-x-full", !open);
  settingsSidebar.classList.toggle("translate-x-0", open);
  settingsSidebar.setAttribute("aria-hidden", String(!open));
  settingsToggle.setAttribute("aria-expanded", String(open));
  settingsToggle.style.right = open ? `${settingsSidebar.offsetWidth}px` : "0";
}

settingsToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  setSettingsOpen(settingsSidebar.classList.contains("translate-x-full"));
});
closeSettingsBtn.addEventListener("click", () => setSettingsOpen(false));

document.addEventListener("click", (e) => {
  if (!settingsSidebar.contains(e.target) && !settingsToggle.contains(e.target)) {
    setSettingsOpen(false);
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    setSettingsOpen(false);
    setMenuOpen(false);
  }
});

function applyFont(font) {
  body.classList.remove(...FONT_CLASSES);
  body.classList.add(`font-${font}`);
  fontOptions.forEach((option) => {
    const isActive = option.dataset.font === font;
    option.classList.toggle("active", isActive);
    option.classList.toggle("border-primary", isActive);
    option.setAttribute("aria-checked", String(isActive));
  });
}

fontOptions.forEach((option) => {
  option.addEventListener("click", () => {
    applyFont(option.dataset.font);
    localStorage.setItem("font", option.dataset.font);
  });
});

THEME_COLORS.forEach((color) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "color-option rounded-xl transition-all";
  btn.title = color.name;
  btn.setAttribute("aria-label", color.name);
  btn.dataset.primary = color.primary;
  btn.dataset.secondary = color.secondary;
  btn.style.height = "3rem";
  btn.style.cursor = "pointer";
  btn.style.background = `linear-gradient(135deg, ${color.primary}, ${color.secondary})`;
  btn.addEventListener("click", () => {
    applyColors(color.primary, color.secondary);
    localStorage.setItem("colors", JSON.stringify({ primary: color.primary, secondary: color.secondary }));
  });
  colorsGrid.appendChild(btn);
});

function markActiveColor(primary) {
  colorsGrid.querySelectorAll(".color-option").forEach((btn) => {
    const isActive = btn.dataset.primary === primary;
    btn.style.outline = isActive ? "3px solid currentColor" : "none";
    btn.style.outlineOffset = "2px";
    btn.style.transform = isActive ? "scale(1.05)" : "none";
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

function applyColors(primary, secondary) {
  html.style.setProperty("--color-primary", primary);
  html.style.setProperty("--color-secondary", secondary);
  markActiveColor(primary);
}

function resetColors() {
  html.style.removeProperty("--color-primary");
  html.style.removeProperty("--color-secondary");
  markActiveColor(THEME_COLORS[0].primary);
}

resetSettingsBtn.addEventListener("click", () => {
  localStorage.removeItem("font");
  localStorage.removeItem("colors");
  applyFont(DEFAULT_FONT);
  resetColors();
});

applyFont(localStorage.getItem("font") || DEFAULT_FONT);
const savedColors = JSON.parse(localStorage.getItem("colors") || "null");
if (savedColors) {
  applyColors(savedColors.primary, savedColors.secondary);
} else {
  resetColors();
}

const scrollTopBtn = document.getElementById("scroll-to-top");

function toggleScrollTopBtn() {
  const show = window.scrollY > 300;
  scrollTopBtn.classList.toggle("opacity-0", !show);
  scrollTopBtn.classList.toggle("invisible", !show);
  scrollTopBtn.classList.toggle("opacity-100", show);
  scrollTopBtn.classList.toggle("visible", show);
}

scrollTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener("scroll", () => {
  updateActiveLink();
  toggleScrollTopBtn();
});

updateActiveLink();
toggleScrollTopBtn();
window.addEventListener("load", () => {
  updateActiveLink();
  toggleScrollTopBtn();
});
