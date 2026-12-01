/* Lumina Studio — sonidos de interfaz (archivos OreUI en assets/sounds) */
(function () {
    const FILES = {
        click: "assets/sounds/click.ogg",
        button: "assets/sounds/button.ogg",
        pop: "assets/sounds/pop.ogg",
        hide: "assets/sounds/hide.ogg",
        open: "assets/sounds/drawer_open.ogg",
        close: "assets/sounds/drawer_close.ogg",
        toast: "assets/sounds/toast.ogg",
        xp: "assets/sounds/xp.ogg",
    };

    const store = {
        get enabled() { return localStorage.getItem("lumina.sound") !== "off"; },
        set enabled(v) { localStorage.setItem("lumina.sound", v ? "on" : "off"); },
        get volume() { const v = parseFloat(localStorage.getItem("lumina.volume")); return isNaN(v) ? 0.6 : v; },
        set volume(v) { localStorage.setItem("lumina.volume", String(v)); },
    };

    const cache = {};
    function get(name) {
        if (!cache[name]) {
            cache[name] = new Audio(FILES[name]);
            cache[name].preload = "auto";
        }
        return cache[name];
    }

    function play(name) {
        if (!store.enabled || !FILES[name]) return;
        try {
            const a = get(name).cloneNode();
            a.volume = store.volume;
            a.play().catch(() => {});
        } catch (_) { /* sin audio disponible */ }
    }

    // Precarga tras la primera interacción (evita bloqueo de autoplay)
    window.addEventListener("pointerdown", () => Object.keys(FILES).forEach(get), { once: true });

    window.LuminaSound = { play, store };
})();
