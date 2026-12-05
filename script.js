/*
  LEAL_DOCE — ajustes rápidos
  Para ativar os botões de WhatsApp, informe o número abaixo com código do país e DDD.
  Exemplo de formato: 5511999999999 (somente números, sem +, espaços ou traços).
*/
const WHATSAPP_NUMBER = "5511969753931"; // WhatsApp comercial informado pela Alyne.

const toast = document.querySelector("#toast");
let toastTimer;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 4200);
}

function openWhatsApp(productName = "") {
  const number = String(window.LEAL_DOCE_WHATSAPP || WHATSAPP_NUMBER).replace(/\D/g, "");
  if (!number) {
    showToast("O WhatsApp ainda não foi configurado. Abra o arquivo script.js e informe o número comercial da Leal_Doce.");
    return;
  }
  const productText = productName ? ` Tenho interesse em: ${productName}.` : " Gostaria de conhecer os produtos e fazer uma encomenda.";
  const message = `Olá, Leal_Doce!${productText} Poderia me passar mais informações, valores e disponibilidade?`;
  const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

// Contact WhatsApp links share one handler so the phone number only needs to be set once.
document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    openWhatsApp();
  });
});

// Product category filters use event delegation so newly managed categories work too.
document.querySelector(".filters")?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  const filter = button.dataset.filter;
  document.querySelectorAll(".filter-button").forEach((item) => {
    const active = item === button;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-pressed", String(active));
  });
  const cards = [...document.querySelectorAll("#product-grid .product-card")];
  cards.forEach((card) => { card.hidden = filter !== "todos" && card.dataset.category !== filter; });
  if (window.gsap && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    window.gsap.fromTo(cards.filter((card) => !card.hidden), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.06, clearProps: "all" });
  }
});

// Responsive mobile navigation: full-screen panel with accessible state.
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
function closeMenu() {
  if (!menuToggle || !mainNav) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menu");
  mainNav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const opening = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(opening));
    menuToggle.setAttribute("aria-label", opening ? "Fechar menu" : "Abrir menu");
    mainNav.classList.toggle("is-open", opening);
    document.body.classList.toggle("menu-open", opening);
  });
  mainNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) closeMenu();
  });
}

// Header elevation and current year.
const header = document.querySelector(".site-header");
const updateHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 12);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });
const yearNode = document.querySelector("#current-year");
if (yearNode) yearNode.textContent = String(new Date().getFullYear());

// GSAP + ScrollTrigger: local interactions above never depend on the CDN.
// Animations start after deferred CDN scripts have had a chance to load.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function initAnimations() {
  if (window.gsap && !reduceMotion) {
    document.documentElement.classList.add("js-ready");
    if (window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);

    const heroTimeline = window.gsap.timeline({ defaults: { ease: "power3.out" } });
    heroTimeline
      .from(".hero-copy .eyebrow", { y: 18, autoAlpha: 0, duration: 0.6 })
      .from(".hero h1", { y: 28, autoAlpha: 0, duration: 0.85 }, "-=0.34")
      .from(".hero-description", { y: 18, autoAlpha: 0, duration: 0.65 }, "-=0.48")
      .from(".hero-actions > *", { y: 14, autoAlpha: 0, duration: 0.55, stagger: 0.1 }, "-=0.35")
      .from(".hero-note", { y: 12, autoAlpha: 0, duration: 0.55 }, "-=0.3")
      .from(".hero-photo-main", { scale: 0.94, y: 25, autoAlpha: 0, duration: 1 }, "-=0.75")
      .from(".hero-photo-small", { x: -22, y: 15, rotate: -9, autoAlpha: 0, duration: 0.75 }, "-=0.68")
      .from(".hero-stamp", { scale: 0.7, rotate: -8, autoAlpha: 0, duration: 0.65 }, "-=0.55");

    if (window.ScrollTrigger) {
      window.gsap.utils.toArray(".reveal").forEach((element) => {
        window.gsap.fromTo(element,
          { y: 30, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.8, ease: "power2.out", clearProps: "transform,opacity,visibility",
            scrollTrigger: { trigger: element, start: "top 88%", once: true } }
        );
      });
      window.gsap.to(".hero-photo-main", {
        yPercent: 5, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.7 }
      });
      window.gsap.to(".flourish-one", {
        rotation: 100, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 }
      });
    }
  } else if (reduceMotion) {
    document.querySelectorAll(".reveal").forEach((element) => element.classList.add("motion-reduced"));
  }
}
window.addEventListener("load", initAnimations, { once: true });
