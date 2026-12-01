/* Lumina Studio — consentimiento de cookies (RGPD / CNIL)
 * Google Analytics solo se carga si el visitante lo acepta. La elección se guarda 6 meses
 * en localStorage ("lumina.consent"); pasado ese plazo se vuelve a preguntar.
 * Se carga en <head> sin defer: la parte de Analytics corre al instante y el aviso
 * se monta cuando el documento está listo. */
(function () {
    "use strict";

    const GTM_ID = "GTM-K4TVPHGP";           // etiqueta de Google de la propiedad "Lumina Studio"
    const KEY = "lumina.consent";
    const MAX_AGE = 1000 * 60 * 60 * 24 * 182; // 6 meses
    const COOKIE_EXPIRES = 60 * 60 * 24 * 395; // 13 meses (límite recomendado por la CNIL)

    /* ---------- Google Analytics (modo de consentimiento básico) ---------- */
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag("consent", "default", {
        analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    });
    gtag("set", { cookie_expires: COOKIE_EXPIRES });

    function read() {
        try {
            const c = JSON.parse(localStorage.getItem(KEY));
            if (c && typeof c.analytics === "boolean" && Date.now() - c.date < MAX_AGE) return c;
        } catch (_) { /* valor corrupto: se vuelve a preguntar */ }
        return null;
    }

    let loaded = false;
    function loadAnalytics() {
        gtag("consent", "update", { analytics_storage: "granted" });
        if (loaded) return;
        loaded = true;
        gtag("js", new Date());
        const s = document.createElement("script");
        s.async = true;
        s.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
        document.head.appendChild(s);
    }

    function clearAnalyticsCookies() {
        const host = location.hostname;
        const domains = ["", host, "." + host, "." + host.split(".").slice(-2).join(".")];
        document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => /^_ga/.test(n)).forEach((name) => {
            domains.forEach((d) => {
                document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? "; domain=" + d : ""}`;
            });
        });
    }

    const initial = read();
    if (initial && initial.analytics) loadAnalytics();

    /* ---------- Aviso ---------- */
    // Galleta pixelada 16×16 (con mordisco opcional)
    const COOKIE_SVG = `
        <svg class="cc__cookie" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
            <path fill="#5A3A1E" d="M5 1h6v1h2v2h1v2h1v4h-1v2h-1v2h-2v1H5v-1H3v-2H2v-2H1V6h1V4h1V2h2z"/>
            <path fill="#C98B4B" d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2z"/>
            <path fill="#E0A865" d="M5 2h6v1H5zM3 4h2v1H3zM2 6h1v2H2z"/>
            <path fill="#3B2210" d="M5 5h2v2H5zM10 4h2v2h-2zM8 8h2v2H8zM4 10h2v2H4zM11 10h1v2h-1zM7 12h2v1H7z"/>
            <path class="cc__bite" fill="var(--cc-bg)" d="M11 1h5v1h-1v1h1v2h-1v1h-2V5h-1V3h-1z"/>
        </svg>`;

    let root = null;

    function build() {
        root = document.createElement("section");
        root.className = "cc";
        root.id = "cookieConsent";
        root.setAttribute("role", "dialog");
        root.setAttribute("aria-labelledby", "ccTitle");
        root.setAttribute("aria-describedby", "ccText");
        root.innerHTML = `
            <span class="cc__crumbs" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
            <div class="cc__head">
                <div class="cc__icon">${COOKIE_SVG}</div>
                <h2 id="ccTitle">¿UNA GALLETA?</h2>
            </div>
            <div class="cc__main">
                <p id="ccText">Uso cookies de <b>Google Analytics</b> solo si me das permiso, para saber cuántas personas visitan la web y qué proyectos gustan más. Nada de publicidad. Puedes cambiar de opinión cuando quieras desde <b>Cookies</b>, al pie de la página.</p>
                <div class="cc__prefs" hidden>
                    <div class="setting-row">
                        <span><b>Necesarias</b><small>Recuerdan tu tema, el sonido y esta elección. Siempre activas.</small></span>
                        <button class="switch" role="switch" aria-checked="true" aria-label="Cookies necesarias" disabled></button>
                    </div>
                    <div class="setting-row">
                        <span><b>Estadísticas</b><small>Google Analytics: visitas anónimas, sin publicidad.</small></span>
                        <button class="switch" role="switch" data-cc-switch aria-checked="false" aria-label="Cookies de estadísticas"></button>
                    </div>
                </div>
                <div class="cc__actions">
                    <button class="btn btn--dark" data-cc="reject" data-sound="none">RECHAZAR</button>
                    <button class="btn btn--green" data-cc="accept" data-sound="none">ACEPTAR</button>
                </div>
                <div class="cc__more">
                    <button class="cc__link" data-cc="customize" data-sound="none">Personalizar</button>
                    <a class="cc__link" href="#/privacidad" data-cc="policy">Política de privacidad</a>
                </div>
            </div>`;
        document.body.appendChild(root);

        root.addEventListener("click", (e) => {
            const b = e.target.closest("[data-cc], [data-cc-switch]");
            if (!b) return;
            if (b.matches("[data-cc-switch]")) {
                b.setAttribute("aria-checked", String(b.getAttribute("aria-checked") !== "true"));
                play("click");
                return;
            }
            const act = b.dataset.cc;
            if (act === "accept") choose(true);
            else if (act === "reject") choose(false);
            else if (act === "save") choose($switch().getAttribute("aria-checked") === "true");
            else if (act === "customize") toggleCustomize();
        });
    }

    const $switch = () => root.querySelector("[data-cc-switch]");
    const play = (n) => window.LuminaSound && window.LuminaSound.play(n);

    function toggleCustomize(force) {
        const prefs = root.querySelector(".cc__prefs");
        const open = force ?? prefs.hidden;
        prefs.hidden = !open;
        root.classList.toggle("is-custom", open);
        const accept = root.querySelector('[data-cc="accept"], [data-cc="save"]');
        accept.dataset.cc = open ? "save" : "accept";
        accept.textContent = open ? "GUARDAR" : "ACEPTAR";
        root.querySelector('[data-cc="customize"]').textContent = open ? "Volver" : "Personalizar";
        play(open ? "open" : "close");
    }

    function show() {
        if (!root) build();
        const c = read();
        $switch().setAttribute("aria-checked", String(!!(c && c.analytics)));
        if (root.classList.contains("is-custom")) toggleCustomize(false);
        root.classList.remove("is-leaving", "is-eaten");
        root.hidden = false;
        void root.offsetWidth;
        root.classList.add("is-open");
        play("pop");
    }

    function hide() {
        root.classList.add("is-leaving");
        setTimeout(() => { root.hidden = true; root.classList.remove("is-open", "is-leaving", "is-eaten"); }, 380);
    }

    function choose(analytics) {
        const before = read();
        localStorage.setItem(KEY, JSON.stringify({ analytics, date: Date.now() }));
        if (analytics) {
            loadAnalytics();
            root.classList.add("is-eaten"); // ¡ñam! mordisco a la galleta
            play("xp");
            setTimeout(hide, 420);
        } else {
            gtag("consent", "update", { analytics_storage: "denied" });
            clearAnalyticsCookies();
            play("hide");
            hide();
            // Si Analytics ya estaba funcionando, se recarga para detenerlo del todo
            if (loaded && before && before.analytics) setTimeout(() => location.reload(), 420);
        }
    }

    window.LuminaConsent = { open: show, get: read };

    function init() {
        document.addEventListener("click", (e) => {
            const b = e.target.closest("[data-cookies]");
            if (b) { e.preventDefault(); show(); }
        });
        if (!read()) setTimeout(show, 700); // pequeño retraso para que la página aparezca primero
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();
