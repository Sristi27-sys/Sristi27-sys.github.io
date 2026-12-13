const header = document.getElementById("siteHeader");
const nav = document.getElementById("siteNav");
const navToggle = document.getElementById("navToggle");
const navLinks = nav.querySelectorAll("a");

// Header border once the page scrolls
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Mobile menu
const setMenu = (open) => {
    nav.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
};
navToggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
navLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// Reveal sections as they enter the viewport
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach((el, i) => {
        el.style.transitionDelay = `${(i % 3) * 70}ms`;
        revealObserver.observe(el);
    });

    // Highlight the nav link for the section in view
    const sections = [...navLinks].map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`));
        });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => navObserver.observe(s));
} else {
    reveals.forEach((el) => el.classList.add("visible"));
}

// ParkPulse demo: loads and plays only while on screen, and never by itself for reduced motion.
// Once the visitor pauses it, it stays paused.
const demo = document.getElementById("parkpulseDemo");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (demo && !reduceMotion && "IntersectionObserver" in window) {
    let pausedByVisitor = false;
    let autoPausing = false;
    demo.addEventListener("pause", () => { if (!autoPausing) pausedByVisitor = true; autoPausing = false; });
    demo.addEventListener("play", () => { pausedByVisitor = false; });
    new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !pausedByVisitor) {
            demo.play().catch(() => {});
        } else if (!entry.isIntersecting && !demo.paused) {
            autoPausing = true;
            demo.pause();
        }
    }, { threshold: 0.4 }).observe(demo);
}

// Copy email to clipboard
const copyBtn = document.getElementById("copyEmail");
copyBtn.addEventListener("click", async () => {
    const label = copyBtn.querySelector(".copy-label");
    try {
        await navigator.clipboard.writeText(copyBtn.dataset.email);
        label.textContent = "Copied ✓";
    } catch {
        label.textContent = copyBtn.dataset.email;
    }
    setTimeout(() => { label.textContent = "Copy email"; }, 2200);
});

document.getElementById("year").textContent = new Date().getFullYear();
