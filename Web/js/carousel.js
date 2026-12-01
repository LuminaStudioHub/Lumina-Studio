/* Lumina Studio — carrusel de imágenes reutilizable (estilo Ore UI)
 *
 *   LuminaCarousel.create(images, { thumbs, label, onOpen }) → HTMLElement
 *   LuminaCarousel.groupImages(container, { min, onOpen })  → agrupa imágenes apiladas en carruseles
 */
(function () {
    "use strict";

    const MAX_DOTS = 12;
    const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    function create(images, opts = {}) {
        const { thumbs = false, label = "Galería de imágenes", onOpen } = opts;
        const n = images.length;
        let i = 0;

        const root = document.createElement("div");
        root.className = "lcar" + (thumbs ? " lcar--thumbs" : "");
        root.tabIndex = 0;
        root.setAttribute("role", "region");
        root.setAttribute("aria-roledescription", "carrusel");
        root.setAttribute("aria-label", label);
        root.innerHTML = `
            <div class="lcar__stage">
                <img class="lcar__img" alt="" draggable="false">
                <button class="btn btn--icon lcar__nav lcar__nav--prev" data-lcar="prev" aria-label="Imagen anterior"><img src="assets/icons/arrowLeft.png" alt=""></button>
                <button class="btn btn--icon lcar__nav lcar__nav--next" data-lcar="next" aria-label="Imagen siguiente"><img src="assets/icons/arrowRight.png" alt=""></button>
                <span class="lcar__count" aria-live="polite"></span>
                <button class="lcar__zoom" data-lcar="zoom" aria-label="Ver en grande">⤢</button>
            </div>
            ${n <= MAX_DOTS
                ? `<div class="lcar__dots" role="tablist">${images.map((_, k) => `<button class="lcar__dot" role="tab" data-lcar-go="${k}" aria-label="Imagen ${k + 1}"></button>`).join("")}</div>`
                : `<div class="lcar__bar"><span class="lcar__fill"></span></div>`}
            ${thumbs ? `<div class="lcar__thumbs">${images.map((src, k) => `<button class="lcar__thumb" data-lcar-go="${k}" aria-label="Ver imagen ${k + 1}"><img src="${esc(src)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}`;

        const img = root.querySelector(".lcar__img");
        const count = root.querySelector(".lcar__count");
        const fill = root.querySelector(".lcar__fill");
        const marks = [...root.querySelectorAll("[data-lcar-go]")];

        function show(k) {
            i = (k + n) % n;
            img.classList.remove("is-in");
            img.src = images[i];
            void img.offsetWidth;
            img.classList.add("is-in");
            count.textContent = `${i + 1} / ${n}`;
            if (fill) fill.style.width = `${((i + 1) / n) * 100}%`;
            marks.forEach((m) => m.setAttribute("aria-selected", String(+m.dataset.lcarGo === i)));
            const t = root.querySelector(`.lcar__thumb[data-lcar-go="${i}"]`);
            if (t) t.parentElement.scrollTo({ left: t.offsetLeft - t.parentElement.clientWidth / 2 + t.clientWidth / 2, behavior: "smooth" });
            // Precarga de las vecinas
            [i + 1, i - 1].forEach((j) => { const p = new Image(); p.src = images[(j + n) % n]; });
        }

        root.addEventListener("click", (e) => {
            const b = e.target.closest("[data-lcar], [data-lcar-go]");
            if (b && b.dataset.lcarGo !== undefined) return show(+b.dataset.lcarGo);
            if (b && b.dataset.lcar === "zoom") return onOpen && onOpen(images, i);
            if (b) return show(i + (b.dataset.lcar === "next" ? 1 : -1));
            if (e.target === img && onOpen) onOpen(images, i);
        });
        root.addEventListener("keydown", (e) => {
            if (e.key === "ArrowRight") { e.preventDefault(); show(i + 1); }
            if (e.key === "ArrowLeft") { e.preventDefault(); show(i - 1); }
        });

        // Deslizar en pantallas táctiles
        let x0 = null;
        const stage = root.querySelector(".lcar__stage");
        stage.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") x0 = e.clientX; });
        stage.addEventListener("pointerup", (e) => {
            if (x0 === null) return;
            const dx = e.clientX - x0; x0 = null;
            if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
        });

        if (n < 2) root.classList.add("lcar--single");
        show(0);
        return root;
    }

    /* Agrupa en carruseles las imágenes que aparecen apiladas sin texto entre ellas. */
    function groupImages(container, { min = 2, onOpen, skip = ".desc__note" } = {}) {
        const isImageOnly = (el) =>
            el.tagName === "IMG" ||
            (el.querySelector("img") && !el.textContent.trim() && !el.querySelector("iframe, .yt-lite, .lcar"));

        let made = 0;
        (function walk(parent) {
            let run = [];
            const flush = () => {
                const imgs = run.flatMap((el) => (el.tagName === "IMG" ? [el] : [...el.querySelectorAll("img")]));
                if (imgs.length >= min) {
                    const car = create(imgs.map((im) => im.getAttribute("src")), { label: `Galería (${imgs.length} imágenes)`, onOpen });
                    car.classList.add("lcar--inline");
                    run[0].before(car);
                    run.forEach((el) => el.remove());
                    made++;
                }
                run = [];
            };
            for (const el of [...parent.children]) {
                if (el.matches(skip)) { flush(); continue; }
                if (isImageOnly(el)) run.push(el);
                else { flush(); if (el.tagName === "DIV") walk(el); }
            }
            flush();
        })(container);
        return made;
    }

    window.LuminaCarousel = { create, groupImages };
})();
