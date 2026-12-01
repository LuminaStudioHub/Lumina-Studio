/* Lumina Studio — aplicación principal (sin dependencias, compatible con GitHub Pages) */
(function () {
    "use strict";

    /* ==================== Configuración ==================== */
    const SITE = {
        // Cifras del perfil de CurseForge (actualizadas el 30/11/2026)
        totalDownloads: "298K+",
        publishedProjects: 27,
        followers: 44,
        // Opcional: clave de https://web3forms.com para que el formulario envíe el correo directamente
        // sin abrir la app de correo del visitante. Déjalo vacío para usar el modo "mailto".
        web3formsKey: "",
        socials: [
            { id: "youtube", name: "YouTube", handle: "@Nic_DeLas", url: "https://www.youtube.com/@Nic_DeLas", color: "#CA3636" },
            { id: "discord", name: "Discord", handle: "sr.random1677", copy: "sr.random1677", color: "#5865F2" },
            { id: "curseforge", name: "CurseForge", handle: "NicDeLas", url: "https://www.curseforge.com/members/nicdelas/projects", color: "#F16436" },
            { id: "mcpedl", name: "MCPEDL", handle: "nic-delas", url: "https://mcpedl.com/user/nic-delas/", color: "#3C8527" },
            { id: "planet", name: "Planet Minecraft", handle: "nic_delas", url: "https://www.planetminecraft.com/member/nic_delas/", color: "#2E6BE5" },
            { id: "modbay", name: "ModBay", handle: "nicdelas", url: "https://modbay.org/user/nicdelas/", color: "#7345E5" },
            { id: "mail", name: "Correo", handle: "Envíame un mensaje", contact: true, color: "#48494A" },
        ],
    };

    // Dirección de contacto ofuscada: no aparece en el HTML ni en texto plano en este archivo.
    const _m = [109, 111, 99, 46, 108, 105, 97, 109, 103, 64, 54, 53, 49, 115, 97, 108, 111, 99, 105, 110, 122, 101, 118, 97, 104, 99];
    const contactAddress = () => String.fromCharCode(..._m.slice().reverse());

    const TYPES = {
        addon: { label: "Add-On", plural: "Add-Ons", route: "addons", get: "OBTENER ADD-ON" },
        texture: { label: "Textura", plural: "Texturas", route: "texturas", get: "OBTENER TEXTURAS", featured: "Texturas destacadas" },
        map: { label: "Mapa", plural: "Mapas", route: "mapas", get: "OBTENER MAPA" },
    };
    const TAGS = {
        utilidad: "Para utilidad", herramientas: "Herramientas", supervivencia: "Para supervivencia",
        construccion: "Para construcción", vanilla: "Vanilla+", multijugador: "Multijugador",
        diversion: "Diversión", criaturas: "Criaturas", fantasia: "Fantasía", recetas: "Recetas",
        reto: "Reto", tematico: "Temático", x16: "x16", medieval: "Medieval",
        skyblock: "SkyBlock", aventura: "Aventura",
    };
    const MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
    const MONTHS_ES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

    /* ==================== Utilidades ==================== */
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const sound = (n) => window.LuminaSound && window.LuminaSound.play(n);
    const parseDate = (s) => { const m = /(\w{3}) (\d+), (\d{4})/.exec(s || ""); return m ? new Date(+m[3], MONTHS[m[1]], +m[2]) : new Date(0); };
    const fmtDate = (d) => `${d.getDate()} ${MONTHS_ES[d.getMonth()]} ${d.getFullYear()}`;
    const dlNum = (s) => { const n = parseFloat(s); return /k/i.test(s) ? n * 1000 : n; };
    const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

    const PROJECTS = (window.LUMINA_PROJECTS || []).map((p) => ({ ...p, date: parseDate(p.updated), dl: dlNum(p.downloads) }));
    const bySlug = Object.fromEntries(PROJECTS.map((p) => [p.slug, p]));
    const NEWEST = Math.max(...PROJECTS.map((p) => +p.date));
    const isRecent = (p) => NEWEST - p.date <= 1000 * 60 * 60 * 24 * 21;

    const ICON_DL = '<svg class="icon-svg" style="width:14px;height:14px" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M7 1h2v8h2l-3 3-3-3h2zM2 12h2v2h8v-2h2v4H2z"/></svg>';
    const ICON_FILE = '<svg class="dl-row__icon" viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path fill="#fff" d="M3 1h7l3 3v11H3zM4 2v12h8V5H9V2z"/><path fill="#fff" d="M6 7h4v1H6zM6 9h4v1H6zM6 11h3v1H6z"/></svg>';

    /* ==================== Componentes ==================== */
    const tag = (key, extra = "") => `<span class="tag tag--${esc(key)} ${extra}">${esc(TAGS[key] || TYPES[key]?.label || key)}</span>`;

    const sectionHead = (title, id = "") => `
        <div class="section__head"${id ? ` id="${id}"` : ""}>
            <h2 class="section__title">${esc(title)}</h2><span class="section__line"></span>
        </div>`;

    const card = (p, opts = {}) => `
        <a class="card" href="#/p/${esc(p.slug)}">
            <div class="card__media">
                <img src="${esc(p.banner)}" alt="" loading="lazy">
                ${opts.badge && isRecent(p) ? '<span class="card__badge tag tag--new">Actualizado recientemente</span>' : ""}
            </div>
            <div class="card__body">
                <div class="card__title" translate="no">${esc(p.name)}</div>
                <div class="card__meta">
                    ${tag(p.tags[0] || p.type)}
                    <span class="card__dl">${ICON_DL}${esc(p.downloads)}</span>
                </div>
            </div>
        </a>`;

    const SOCIAL_SVG = {
        youtube: '<path fill="#fff" d="M2 4h12v8H2z"/><path fill="#CA3636" d="M6 6v4l4-2z"/>',
        discord: '<path fill="#fff" d="M3 4h10v1h1v6h-2v1h-2v-1H6v1H4v-1H2V5h1z"/><path fill="#5865F2" d="M5 7h2v2H5zM9 7h2v2H9z"/>',
        curseforge: '<path fill="#fff" d="M1 4h10v2h4v1h-3v2h-1v1h1v2H5v-2h1V9H4V7H2z"/>',
        mcpedl: '<path fill="#fff" d="M2 3h3l3 4 3-4h3v10h-3V8l-3 4-3-4v5H2z"/>',
        planet: '<path fill="#fff" d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2z"/><path fill="#2E6BE5" d="M4 6h3v2H4zM9 9h3v2H9zM8 4h2v1H8z"/>',
        modbay: '<path fill="#fff" d="M2 4h2v1h1v1h1V5h1V4h2v8H7V8H6v1H5V8H4v4H2zM10 4h3v1h1v2h-1v1h1v3h-1v1h-3z"/><path fill="#7345E5" d="M11 5h1v2h-1zM11 9h1v2h-1z"/>',
        mail: '<path fill="#fff" d="M1 3h14v10H1z"/><path fill="#48494A" d="M3 5v6h10V5L8 8.5z"/>',
    };
    const socials = () => `<div class="socials">${SITE.socials.map((s) => {
        const inner = `<span class="social__icon" style="background:${s.color}"><svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${SOCIAL_SVG[s.id]}</svg></span>
            <span><b>${esc(s.name)}</b><small>${esc(s.handle)}</small></span>`;
        if (s.url) return `<a class="social" href="${esc(s.url)}" target="_blank" rel="noopener">${inner}</a>`;
        if (s.copy) return `<button class="social" data-copy="${esc(s.copy)}" data-copy-label="Usuario de Discord copiado">${inner}</button>`;
        return `<button class="social" data-open="contact" data-sound="none">${inner}</button>`;
    }).join("")}</div>`;

    /* ---------- Explorador (buscador + filtros + paginación) ---------- */
    function explorer(container, list, { perPage = 8, placeholder = "Buscar proyectos…", typeChips = false } = {}) {
        const state = { q: "", filter: "all", page: 1 };
        const filters = typeChips
            ? Object.keys(TYPES).filter((t) => list.some((p) => p.type === t))
            : [...new Set(list.flatMap((p) => p.tags))];

        container.innerHTML = `
            <div class="panel search">
                <label class="sr-only" for="q">${esc(placeholder)}</label>
                <input class="field" id="q" type="search" placeholder="${esc(placeholder)}" autocomplete="off">
                <div class="chips" role="group" aria-label="Filtros">
                    <button class="chip chip--all" data-f="all" aria-pressed="true">Todos</button>
                    ${filters.map((f) => `<button class="chip tag tag--${esc(f)}" data-f="${esc(f)}" aria-pressed="false">${esc(typeChips ? TYPES[f].plural : TAGS[f] || f)}</button>`).join("")}
                </div>
            </div>
            <div class="grid" style="margin-top:22px" data-results></div>
            <nav class="pager" aria-label="Páginas" data-pager></nav>`;

        const results = $("[data-results]", container);
        const pager = $("[data-pager]", container);

        function render() {
            const q = norm(state.q.trim());
            const items = list.filter((p) =>
                (state.filter === "all" || p.type === state.filter || p.tags.includes(state.filter)) &&
                (!q || norm(`${p.name} ${p.cfTitle} ${p.summary} ${p.summaryEn} ${p.tags.map((t) => TAGS[t]).join(" ")}`).includes(q)));
            const pages = Math.max(1, Math.ceil(items.length / perPage));
            state.page = Math.min(state.page, pages);
            const slice = items.slice((state.page - 1) * perPage, state.page * perPage);
            results.innerHTML = slice.length ? slice.map((p) => card(p)).join("")
                : `<div class="empty panel" style="grid-column:1/-1"><img src="assets/icons/EmptyStates.png" alt="">No se encontraron proyectos con esa búsqueda.</div>`;
            pager.innerHTML = pages < 2 ? "" : `
                <button class="btn btn--icon" data-p="prev" aria-label="Página anterior" ${state.page === 1 ? "disabled" : ""}><img src="assets/icons/arrowLeft.png" alt=""></button>
                <div class="pager__pages">${Array.from({ length: pages }, (_, i) => `<button class="pager__page" data-p="${i + 1}" aria-current="${state.page === i + 1}">${i + 1}</button>`).join("")}</div>
                <button class="btn btn--icon" data-p="next" aria-label="Página siguiente" ${state.page === pages ? "disabled" : ""}><img src="assets/icons/arrowRight.png" alt=""></button>`;
        }

        $("#q", container).addEventListener("input", (e) => { state.q = e.target.value; state.page = 1; render(); });
        container.addEventListener("click", (e) => {
            const chip = e.target.closest("[data-f]");
            if (chip) {
                state.filter = chip.dataset.f; state.page = 1;
                $$("[data-f]", container).forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
                render();
            }
            const pg = e.target.closest("[data-p]");
            if (pg && !pg.disabled) {
                const v = pg.dataset.p;
                state.page = v === "prev" ? state.page - 1 : v === "next" ? state.page + 1 : +v;
                render();
                container.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
        render();
    }

    /* ==================== Vistas ==================== */
    const app = $("#app");

    function viewHome() {
        const top = [...PROJECTS].sort((a, b) => b.dl - a.dl).slice(0, 3);
        const recent = [...PROJECTS].sort((a, b) => b.date - a.date).slice(0, 4);
        app.innerHTML = `
            <section class="section panel hero">
                <img class="hero__logo" src="assets/img/lumina-logo.jpg" alt="Logo de Lumina Studio">
                <div>
                    <div class="hero__kicker">✦ ESTUDIO DE CONTENIDO PARA MINECRAFT BEDROCK ✦</div>
                    <h1 class="hero__title" translate="no">LUMINA STUDIO</h1>
                    <p class="hero__text">Add-ons, paquetes de texturas y mapas creados por <strong>NicDeLas</strong>.
                        Contenido pensado para añadir lo que me gustaría ver en el juego base: más utilidad, más aventura y más diversión, sin perder el estilo vanilla.</p>
                    <div class="hero__actions">
                        <a class="btn btn--green btn--lg" href="#explorar" data-scroll>VER PROYECTOS</a>
                        <a class="btn btn--lg" href="#/sobre-mi">Sobre mí</a>
                    </div>
                    <div class="stats">
                        <div class="stat"><b>${SITE.totalDownloads}</b><span>descargas en CurseForge</span></div>
                        <div class="stat"><b>${PROJECTS.length}</b><span>proyectos para descargar</span></div>
                        <div class="stat"><b>${SITE.followers}</b><span>seguidores</span></div>
                    </div>
                </div>
            </section>
            <section class="section">${sectionHead("Más descargados")}<div class="grid grid--3">${top.map((p) => card(p)).join("")}</div></section>
            <section class="section">${sectionHead("Actualizado recientemente")}<div class="grid">${recent.map((p) => card(p, { badge: true })).join("")}</div></section>
            <section class="section">${sectionHead("Explorar", "explorar")}<div data-explorer></div></section>
            <section class="section">${sectionHead("Redes sociales")}${socials()}</section>`;
        explorer($("[data-explorer]", app), [...PROJECTS].sort((a, b) => b.date - a.date), { typeChips: true });
    }

    function viewType(type) {
        const T = TYPES[type];
        const list = PROJECTS.filter((p) => p.type === type).sort((a, b) => b.date - a.date);
        const featured = [...list].sort((a, b) => b.dl - a.dl).slice(0, 3);
        app.innerHTML = `
            <section class="section">${sectionHead(T.featured || `${T.plural} destacados`)}<div class="grid grid--3">${featured.map((p) => card(p, { badge: true })).join("")}</div></section>
            <section class="section">${sectionHead("Buscar")}<div data-explorer></div></section>`;
        explorer($("[data-explorer]", app), list, { placeholder: `Buscar ${T.plural.toLowerCase()}…` });
    }

    function viewProject(slug) {
        const p = bySlug[slug];
        if (!p) return viewNotFound();
        const T = TYPES[p.type];
        const shots = p.screenshots.slice(0, 10);
        const more = PROJECTS.filter((x) => x.slug !== p.slug && x.type === p.type).sort((a, b) => b.dl - a.dl);
        const moreList = (more.length >= 4 ? more : more.concat(PROJECTS.filter((x) => x.slug !== p.slug && x.type !== p.type))).slice(0, 4);

        app.innerHTML = `
            <div class="detail-top">
                <div class="detail-banner"><img src="${esc(p.banner)}" alt="Portada de ${esc(p.name)}"></div>
                <aside class="panel detail-info">
                    <div class="detail-info__title">
                        ${p.icon ? `<img src="${esc(p.icon)}" alt="">` : ""}
                        <h1 translate="no">${esc(p.name.toUpperCase())}</h1>
                    </div>
                    <div class="detail-tags">
                        <span class="tag tag--author">Por <span translate="no">NicDeLas</span></span>
                        ${tag(p.type)}
                        ${p.tags.map((t) => tag(t)).join("")}
                    </div>
                    <div class="detail-meta">
                        <span>${fmtDate(p.date)}</span>
                        <span>Versión ${esc(p.version)}</span>
                        <span>${ICON_DL} ${esc(p.downloads)} descargas</span>
                    </div>
                    <div class="detail-actions">
                        <a class="btn btn--sm" href="${esc(p.curseforge)}" target="_blank" rel="noopener">Ver en CurseForge <img src="assets/icons/ExternalLink.png" alt=""></a>
                        <button class="btn btn--sm" data-copy="${esc(location.href)}" data-copy-label="Enlace copiado">Compartir <img src="assets/icons/copy.png" alt=""></button>
                    </div>
                    <div class="getbox">
                        <div class="getbox__title">DESCARGAR AHORA</div>
                        ${p.files.length === 1
                            ? `<a class="btn btn--aqua btn--lg" href="${esc(p.files[0].src)}" download data-download="${esc(p.name)}">${ICON_DL} ${T.get}</a>`
                            : `<a class="btn btn--aqua btn--lg" href="#descargas" data-scroll>${ICON_DL} ${T.get}</a>`}
                    </div>
                </aside>
            </div>
            <p class="panel detail-summary">${esc(p.summary)}</p>

            <div class="detail-body">
                ${shots.length ? `<section class="section">${sectionHead("Imágenes destacadas")}<div data-featured></div></section>` : ""}

                <section class="section">${sectionHead("Descripción")}
                    <article class="panel desc" data-desc>
                        <div class="desc__note"><img src="assets/icons/info_white.png" alt="">Descripción original publicada en CurseForge (en inglés).</div>
                        <div lang="en">${p.descriptionHtml}</div>
                    </article>
                </section>

                ${p.gameVersions.length ? `<section class="section">${sectionHead("Versiones compatibles")}
                    <div class="panel compat">${p.gameVersions.map((v) => `<div class="compat__item">Minecraft Bedrock ${esc(v)} <img src="assets/icons/check_white.png" alt="compatible"></div>`).join("")}</div>
                </section>` : ""}

                <section class="section">${sectionHead("Descargas", "descargas")}
                    <div class="panel downloads">
                        ${p.files.map((f) => `
                            <div class="dl-row">
                                ${ICON_FILE}
                                <div class="dl-row__text"><b>${esc(f.kind)} · ${esc(p.name)}</b><small>${esc(f.label)} · Versión ${esc(p.version)}</small></div>
                                <a class="btn btn--green" href="${esc(f.src)}" download data-download="${esc(p.name)}">${ICON_DL} DESCARGAR ${esc(f.kind)}</a>
                            </div>`).join("")}
                    </div>
                </section>

                <section class="section">${sectionHead(`Más ${T.plural}`)}<div class="grid">${moreList.map((x) => card(x)).join("")}</div></section>
            </div>`;

        if (shots.length) {
            $("[data-featured]", app).replaceWith(LuminaCarousel.create(shots, { thumbs: true, label: `Imágenes destacadas de ${p.name}`, onOpen: lightbox.open }));
        }
        const desc = $("[data-desc]", app);
        LuminaCarousel.groupImages($("[lang=en]", desc), { onOpen: lightbox.open });
        if (desc.scrollHeight > 2400) {
            desc.classList.add("is-collapsed");
            desc.insertAdjacentHTML("afterend", '<div class="desc-more"><button class="btn btn--dark" data-expand>Mostrar descripción completa</button></div>');
        }
    }

    function viewAbout() {
        app.innerHTML = `
            <div class="page--narrow" style="margin:0 auto">
                <section class="section">${sectionHead("Sobre mí")}
                    <div class="about">
                        <aside class="panel about__card">
                            <img class="about__avatar" src="assets/img/avatar-nicdelas.png" alt="Avatar de NicDeLas">
                            <div class="about__name" translate="no">NICDELAS</div>
                            <div class="about__role">Nicolás · “Nick”<br>Creador de Lumina Studio</div>
                            <div class="detail-tags" style="justify-content:center">
                                <span class="tag tag--addon">Add-Ons</span><span class="tag tag--map">Mapas</span><span class="tag tag--texture">Texturas</span>
                            </div>
                            <div class="stats" style="justify-content:center;margin-top:18px">
                                <div class="stat" style="min-width:0;flex:1"><b>${SITE.publishedProjects}</b><span>proyectos</span></div>
                                <div class="stat" style="min-width:0;flex:1"><b>${SITE.totalDownloads}</b><span>descargas</span></div>
                            </div>
                        </aside>
                        <article class="panel about__text">
                            <p>¡Hola! ¿Qué tal? Soy <strong>Nicolás</strong>, pero puedes llamarme <strong>Nick</strong>. Desde pequeño he estado obsesionado con la programación. Empecé con los <strong>bloques de comandos a los 10 años</strong>, haciendo mapas básicos en mi iPad Mini que jugaba con mis hermanos (eran sencillos, pero nos divertíamos). Pasaron los años y me volví bueno con los bloques de comandos.</p>
                            <p>A los <strong>16</strong> hice mis primeros mapas, y fue entonces cuando me interesó convertirme en <strong>MapMaker de Minecraft Bedrock</strong>. Cada día creaba más y más contenido: a veces descartaba ideas y otras las exprimía al máximo.</p>
                            <p>Sin embargo, Minecraft Bedrock es limitado en cuanto a programación con bloques de comandos, y sentí que necesitaba hacer más. A los <strong>17</strong> entré en el mundo de la programación y creé mi primer add-on. No le fue muy bien, pero estaba orgulloso de mi primera creación.</p>
                            <p>No digo que sea el mejor programando ni creando contenido para MCPE. Lo hago por diversión, añadiendo lo que me gustaría ver en el juego base, y sé que a otras personas les gustaría lo mismo; por eso publico mi contenido.</p>
                            <p>Si te gusta lo que hago, ¡genial! Si no, no pasa nada: no te obligo a descargar mi contenido, y mucho menos a darme una buena valoración. Eres libre de criticar; eso me ayuda mucho, porque todavía soy un joven principiante.</p>
                        </article>
                    </div>
                </section>

                <section class="section">${sectionHead("Mi camino")}
                    <ol class="timeline">
                        <li class="panel"><b>10 años</b><br>Primeros pasos con bloques de comandos en un iPad Mini, creando mapas para jugar con mis hermanos.</li>
                        <li class="panel"><b>16 años</b><br>Mis primeros mapas publicados y el objetivo de convertirme en MapMaker de Minecraft Bedrock.</li>
                        <li class="panel"><b>17 años</b><br>Salto a la programación de verdad: mi primer add-on.</li>
                        <li class="panel is-now"><b>Hoy</b><br>Lumina Studio: ${SITE.publishedProjects} proyectos publicados en CurseForge y más de ${SITE.totalDownloads.replace("+", "")} descargas.</li>
                    </ol>
                </section>

                <section class="section">${sectionHead("Preguntas frecuentes")}
                    <div class="faq">
                        <details class="panel"><summary>¿Cómo descargo tu contenido?</summary>
                            <p>Estás en el sitio correcto. Arriba tienes las categorías Add-Ons, Texturas y Mapas. Entra en el proyecto que quieras y pulsa el botón de descarga.</p></details>
                        <details class="panel"><summary>¿Cómo instalo los archivos?</summary>
                            <p>Abre el archivo descargado (.mcaddon, .mcpack o .mcworld) y Minecraft Bedrock lo importará solo. Después actívalo en los ajustes de tu mundo (paquetes de comportamiento y de recursos). Algunos add-ons necesitan activar las “API beta” en los experimentos del mundo; lo indico en su descripción.</p></details>
                        <details class="panel"><summary>¿Para qué versiones es tu contenido?</summary>
                            <p>Mi contenido está hecho para las últimas versiones de Minecraft Bedrock. En cada proyecto verás sus versiones compatibles. Si encuentras alguna incompatibilidad, no dudes en contactarme.</p></details>
                        <details class="panel"><summary>¿Puedo subir tu contenido a mis redes?</summary>
                            <p>¡Claro! Solo no olvides mencionarme. Si haces una reseña en video de alguno de mis proyectos, te pido que NO pongas el enlace de descarga directa, sino el enlace a esta página.</p></details>
                    </div>
                    <div class="warn panel" style="margin-top:14px">⚠ Publico mi contenido en esta web, CurseForge, MCPEDL, Planet Minecraft y ModBay. Si ves mis proyectos en otro sitio, ten cuidado: no los publiqué yo.</div>
                </section>

                <section class="section">${sectionHead("Redes sociales")}${socials()}</section>
            </div>`;
    }

    function viewNotFound() {
        app.innerHTML = `<div class="panel empty" style="padding:60px 20px">
            <img src="assets/icons/NotFound.png" alt="">
            <h1 style="font-family:var(--font-title);font-size:32px;margin-bottom:8px">PÁGINA NO ENCONTRADA</h1>
            <p>Este bloque no existe en este mundo.</p>
            <a class="btn btn--green" href="#/">VOLVER AL INICIO</a></div>`;
    }

    /* ==================== Visor de imágenes ==================== */
    const lightbox = (() => {
        const root = $("#lightbox"), img = $("img", root), count = $(".lightbox__count", root);
        let list = [], i = 0;
        const show = (n) => { i = (n + list.length) % list.length; img.src = list[i]; count.textContent = `${i + 1} / ${list.length}`; };
        const open = (l, n) => { list = l; show(n); root.classList.add("is-open"); sound("pop"); $(".lightbox__close", root).focus(); };
        const close = () => { root.classList.remove("is-open"); sound("hide"); };
        root.addEventListener("click", (e) => {
            const b = e.target.closest("[data-lb]");
            if (b) { b.dataset.lb === "close" ? close() : show(i + (b.dataset.lb === "next" ? 1 : -1)); }
            else if (e.target === root) close();
        });
        document.addEventListener("keydown", (e) => {
            if (!root.classList.contains("is-open")) return;
            if (e.key === "Escape") close();
            if (e.key === "ArrowRight") show(i + 1);
            if (e.key === "ArrowLeft") show(i - 1);
        });
        return { open, isOpen: () => root.classList.contains("is-open") };
    })();

    /* ==================== YouTube ligero ==================== */
    function hydrateVideos(scope) {
        $$(".yt-lite[data-yt]", scope).forEach((el) => {
            const id = el.dataset.yt;
            el.style.backgroundImage = `url("https://i.ytimg.com/vi/${id}/hqdefault.jpg")`;
            el.setAttribute("role", "button");
            el.setAttribute("tabindex", "0");
            el.setAttribute("aria-label", "Reproducir video");
            el.innerHTML = '<span class="yt-lite__play"></span>';
            const play = () => {
                sound("button");
                el.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="Video de YouTube" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
                el.removeAttribute("role"); el.removeAttribute("tabindex");
            };
            el.addEventListener("click", play, { once: true });
            el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); play(); } }, { once: true });
        });
    }

    /* ==================== Router ==================== */
    function route() {
        const hash = location.hash;
        if (hash && !hash.startsWith("#/")) return; // anclas internas
        const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
        const [r, arg] = parts;
        if (typeof closeModal === "function" && openPanel) closeModal(true);
        let nav = "home", title = "Lumina Studio · Add-ons, texturas y mapas para Minecraft Bedrock";
        if (!r) viewHome();
        else if (r === "addons") { viewType("addon"); nav = r; title = "Add-Ons · Lumina Studio"; }
        else if (r === "texturas") { viewType("texture"); nav = r; title = "Texturas · Lumina Studio"; }
        else if (r === "mapas") { viewType("map"); nav = r; title = "Mapas · Lumina Studio"; }
        else if (r === "sobre-mi") { viewAbout(); nav = r; title = "Sobre mí · Lumina Studio"; }
        else if (r === "p" && bySlug[arg]) { viewProject(arg); nav = TYPES[bySlug[arg].type].route; title = `${bySlug[arg].name} · Lumina Studio`; }
        else { viewNotFound(); nav = ""; }
        document.title = title;
        $$("[data-route]").forEach((a) => a.dataset.route === nav ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
        hydrateVideos(app);
        app.classList.remove("view-enter"); void app.offsetWidth; app.classList.add("view-enter");
        window.scrollTo({ top: 0, behavior: "instant" });
        $("#mainNav").classList.remove("is-open");
        $("#menuBtn").setAttribute("aria-expanded", "false");
    }

    /* ==================== Modales y ajustes ==================== */
    const overlay = $("#overlay");
    let openPanel = null;
    function openModal(id) {
        closeModal(true);
        openPanel = $("#" + id);
        openPanel.classList.add("is-open");
        overlay.classList.add("is-open");
        sound(id === "settings" ? "open" : "pop");
        if (id === "settings") $("#settingsBtn").setAttribute("aria-expanded", "true");
        const f = $("input, button:not([data-close])", openPanel) || $("[data-close]", openPanel);
        f && f.focus();
    }
    function closeModal(silent) {
        if (!openPanel) return;
        const wasSettings = openPanel.id === "settings";
        openPanel.classList.remove("is-open");
        overlay.classList.remove("is-open");
        if (wasSettings) $("#settingsBtn").setAttribute("aria-expanded", "false");
        if (!silent) sound(wasSettings ? "close" : "hide");
        openPanel = null;
    }
    overlay.addEventListener("click", () => closeModal());
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !lightbox.isOpen()) closeModal(); });
    $("#settingsBtn").addEventListener("click", () => (openPanel && openPanel.id === "settings" ? closeModal() : openModal("settings")));

    // Tema
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    function applyTheme() {
        const pref = localStorage.getItem("lumina.theme") || "night";
        const t = pref === "system" ? (mq.matches ? "night" : "day") : pref;
        document.documentElement.dataset.theme = t;
        $$("[data-theme-opt]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.themeOpt === pref)));
    }
    mq.addEventListener("change", applyTheme);
    $$("[data-theme-opt]").forEach((b) => b.addEventListener("click", () => { localStorage.setItem("lumina.theme", b.dataset.themeOpt); applyTheme(); }));

    // Sonido
    function syncSoundUI() {
        const on = LuminaSound.store.enabled;
        $("#soundSwitch").setAttribute("aria-checked", String(on));
        $("#soundWaves").style.display = on ? "" : "none";
        $("#soundMute").style.display = on ? "none" : "";
        $("#volume").value = Math.round(LuminaSound.store.volume * 100);
    }
    const toggleSound = () => { LuminaSound.store.enabled = !LuminaSound.store.enabled; syncSoundUI(); sound("click"); };
    $("#soundSwitch").addEventListener("click", toggleSound);
    $("#soundBtn").addEventListener("click", toggleSound);
    $("#volume").addEventListener("input", (e) => { LuminaSound.store.volume = e.target.value / 100; });
    $("#volume").addEventListener("change", () => sound("click"));

    // Menú móvil
    $("#menuBtn").addEventListener("click", () => {
        const nav = $("#mainNav"), open = !nav.classList.contains("is-open");
        nav.classList.toggle("is-open", open);
        $("#menuBtn").setAttribute("aria-expanded", String(open));
        sound(open ? "open" : "close");
    });

    /* ==================== Toasts ==================== */
    function toast(title, text, icon = "assets/img/lumina-logo.jpg") {
        const t = document.createElement("div");
        t.className = "toast";
        t.innerHTML = `<img src="${esc(icon)}" alt=""><div><b>${esc(title)}</b>${esc(text)}</div>`;
        $("#toasts").appendChild(t);
        sound("toast");
        setTimeout(() => { t.classList.add("is-leaving"); setTimeout(() => t.remove(), 220); }, 3200);
    }

    /* ==================== Formulario de contacto ==================== */
    $("#contactForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const form = e.target, data = Object.fromEntries(new FormData(form));
        if (data.botcheck) return;
        const bad = $$("[required]", form).find((f) => !f.value.trim() || (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value)));
        if (bad) { bad.focus(); toast("Falta información", " Revisa los campos del formulario.", "assets/icons/info_white.png"); return; }
        sound("button");

        if (SITE.web3formsKey) {
            const btn = $("button[type=submit]", form);
            btn.disabled = true;
            try {
                const res = await fetch("https://api.web3forms.com/submit", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Accept: "application/json" },
                    body: JSON.stringify({ access_key: SITE.web3formsKey, from_name: "Lumina Studio Web", name: data.name, email: data.email, subject: `[Lumina Studio] ${data.subject}`, message: data.message }),
                }).then((r) => r.json());
                if (!res.success) throw new Error(res.message);
                form.reset(); closeModal(true);
                toast("¡Mensaje enviado!", " Gracias, te responderé pronto.");
            } catch (_) {
                toast("No se pudo enviar", " Inténtalo de nuevo más tarde.", "assets/icons/info_white.png");
            } finally { btn.disabled = false; }
            return;
        }

        const body = `${data.message}\n\n— ${data.name} (${data.email})`;
        location.href = `mailto:${contactAddress()}?subject=${encodeURIComponent("[Lumina Studio] " + data.subject)}&body=${encodeURIComponent(body)}`;
        closeModal(true);
        toast("Abriendo tu correo…", " Revisa tu app de correo para terminar de enviar el mensaje.");
    });

    /* ==================== Clics globales (sonidos y acciones) ==================== */
    document.addEventListener("click", (e) => {
        const el = e.target.closest("a, button");
        if (!el) return;

        const opener = el.closest("[data-open]");
        if (opener) { e.preventDefault(); openModal(opener.dataset.open); return; }
        if (el.matches("[data-close]")) { closeModal(); return; }

        if (el.matches("[data-copy]")) {
            const text = el.dataset.copy.startsWith("http") ? location.href : el.dataset.copy;
            (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
                () => toast(el.dataset.copyLabel || "Copiado", " " + text),
                () => toast("Copia manual", " " + text));
            return;
        }
        if (el.matches("[data-download]")) {
            sound("xp");
            setTimeout(() => toast("¡Descarga iniciada!", ` ${el.dataset.download}. ¡Gracias por jugar mi contenido!`), 150);
            return;
        }
        if (el.matches("[data-scroll]")) {
            e.preventDefault();
            sound("button");
            const t = $(el.getAttribute("href"));
            t && t.scrollIntoView({ behavior: "smooth", block: "start" });
            return;
        }
        if (el.matches("[data-expand]")) {
            sound("open");
            $("[data-desc]").classList.remove("is-collapsed");
            el.parentElement.remove();
            return;
        }
        // Imágenes de la descripción → visor
        const s = el.dataset.sound;
        if (s === "none") return;
        if (s) return sound(s);
        if (el.matches(".btn--green, .btn--aqua, .btn--red, .btn--gold")) sound("button");
        else if (el.matches(".btn, .card, .chip, .social, .opt, .pager__page, .lcar__thumb, .lcar__dot, .lcar__zoom, .topbar__logo, summary")) sound("click");
    });
    document.addEventListener("click", (e) => {
        const SINGLE = ".desc img:not(.desc__note img):not(.lcar img)";
        const img = e.target.closest(SINGLE);
        if (!img) return;
        const all = $$(SINGLE);
        lightbox.open(all.map((i) => i.getAttribute("src")), all.indexOf(img));
    });
    document.addEventListener("toggle", (e) => { if (e.target.matches("details")) sound("click"); }, true);

    /* ==================== Cielo ==================== */
    // Noche: estrellas tenues + motas de luz que ascienden (la "luz" de Lumina).
    // Día: nubes de bloques. Siempre: horizonte de colinas pixeladas con paralaje al hacer scroll.
    function sky() {
        const c = $("#sky"), ctx = c.getContext("2d");
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const rnd = (a, b) => a + Math.random() * (b - a);
        const PALETTE = {
            night: { far: "#1D1934", farTop: "#2B2550", near: "#120F21", nearTop: "#2E2747", motes: ["#FFE27A", "#FFE27A", "#AC90F3", "#FFFFFF"] },
            day: { far: "#8DAFE0", farTop: "#A9C4EC", near: "#4F7F4A", nearTop: "#6CC349", motes: ["#FFFFFF"] },
        };
        let W, H, stars, motes, clouds, hills;

        // Colinas: alturas suaves por columnas de bloques
        function ridge(block, base, amp, seed) {
            const cols = Math.ceil(W / block) + 40;
            const out = [];
            let h = base;
            for (let i = 0; i < cols; i++) {
                const target = base + amp * (Math.sin(i * 0.21 + seed) * 0.6 + Math.sin(i * 0.07 + seed * 2) * 0.4);
                h += Math.sign(target - h) * (Math.random() < 0.55 ? 1 : 0) * block;
                out.push(Math.max(block, h));
            }
            return out;
        }

        function resize() {
            W = c.width = innerWidth;
            H = c.height = innerHeight;
            const area = W * H;
            stars = Array.from({ length: Math.round(area / 16000) }, () => ({ x: rnd(0, W), y: rnd(0, H * 0.62), s: Math.random() < 0.12 ? 2 : 1, p: rnd(0, 6.28) }));
            motes = Array.from({ length: Math.round(area / 30000) }, () => newMote(true));
            clouds = Array.from({ length: 7 }, () => ({ x: rnd(-200, W), y: rnd(H * 0.05, H * 0.45), w: rnd(5, 12) | 0, v: rnd(0.08, 0.22) }));
            hills = { far: ridge(16, H * 0.13, H * 0.05, 1.3), near: ridge(24, H * 0.07, H * 0.04, 4.1) };
        }
        function newMote(anywhere) {
            return { x: rnd(0, W), y: anywhere ? rnd(0, H) : H + rnd(0, 40), s: Math.random() < 0.25 ? 3 : 2, vy: rnd(0.12, 0.42), sway: rnd(0, 6.28), c: Math.random() };
        }

        function drawHills(cols, block, color, top, shift) {
            const off = -((shift % block) + block) ;
            const start = Math.floor(shift / block);
            for (let i = 0; i < cols.length - 20; i++) {
                const h = cols[(i + start + cols.length) % cols.length];
                const x = off + i * block;
                ctx.fillStyle = color;
                ctx.fillRect(x, H - h, block, h);
                ctx.fillStyle = top;
                ctx.fillRect(x, H - h, block, Math.max(3, block / 5));
            }
        }

        function draw(t) {
            const day = document.documentElement.dataset.theme === "day";
            const pal = day ? PALETTE.day : PALETTE.night;
            ctx.clearRect(0, 0, W, H);

            if (day) {
                ctx.fillStyle = "rgba(255,255,255,.85)";
                for (const cl of clouds) {
                    const b = 14;
                    ctx.fillRect(cl.x, cl.y, cl.w * b, b * 2);
                    ctx.fillRect(cl.x + b * 2, cl.y - b, (cl.w - 4) * b, b);
                    if (!still) { cl.x += cl.v; if (cl.x > W + 50) cl.x = -cl.w * b - 50; }
                }
            } else {
                ctx.fillStyle = "#fff";
                for (const st of stars) {
                    ctx.globalAlpha = still ? 0.45 : 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(st.p + t / 1400));
                    ctx.fillRect(st.x | 0, st.y | 0, st.s, st.s);
                }
                ctx.globalAlpha = 1;
            }

            // Motas de luz (solo de noche)
            if (!day) {
                for (const m of motes) {
                    const lifeAlpha = Math.min(1, m.y / (H * 0.35));
                    ctx.globalAlpha = 0.55 * lifeAlpha;
                    ctx.fillStyle = pal.motes[(m.c * pal.motes.length) | 0];
                    const x = m.x + Math.sin(m.sway + t / 1800) * 6;
                    ctx.fillRect(x | 0, m.y | 0, m.s, m.s);
                    if (m.s === 3) { ctx.globalAlpha *= 0.25; ctx.fillRect((x - 2) | 0, (m.y - 2) | 0, 7, 7); }
                    if (!still) { m.y -= m.vy; if (m.y < -10) Object.assign(m, newMote(false)); }
                }
                ctx.globalAlpha = 1;
            }

            // Horizonte con paralaje según el scroll
            const sy = scrollY;
            drawHills(hills.far, 16, pal.far, pal.farTop, sy * 0.04 + (still ? 0 : t / 400));
            drawHills(hills.near, 24, pal.near, pal.nearTop, sy * 0.1 + (still ? 0 : t / 160));

            requestAnimationFrame(draw);
        }

        resize();
        addEventListener("resize", resize);
        requestAnimationFrame(draw);
    }

    // Botón del dock que alterna: "Bajar" (arriba del todo) ↔ "Volver arriba" (tras hacer scroll)
    const topBtn = $("#topBtn"), topIcon = $("img", topBtn);
    let goesUp = null;
    function syncTop() {
        const up = scrollY > 400;
        if (up === goesUp) return;
        goesUp = up;
        const label = up ? "Volver arriba" : "Bajar";
        topBtn.classList.add("is-swapping");
        setTimeout(() => {
            topIcon.src = `assets/icons/${up ? "arrowUp" : "arrowDown"}_white.png`;
            topBtn.classList.remove("is-swapping");
        }, 120);
        topBtn.setAttribute("aria-label", label);
        topBtn.title = label;
    }
    addEventListener("scroll", syncTop, { passive: true });
    topBtn.addEventListener("click", () => {
        if (goesUp) return window.scrollTo({ top: 0, behavior: "smooth" });
        // En la portada baja hasta "Explorar"; en el resto de páginas, una pantalla
        const target = $("#explorar");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        else window.scrollBy({ top: innerHeight * 0.8, behavior: "smooth" });
    });
    syncTop();

    /* ==================== Inicio ==================== */
    $("#year").textContent = new Date().getFullYear();
    applyTheme();
    syncSoundUI();
    sky();
    addEventListener("hashchange", route);
    route();
})();
