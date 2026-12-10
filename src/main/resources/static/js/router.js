/**
 * Client-side screen router for Drone Dash's 8-screen architecture.
 */
const ROUTE_BY_SCREEN = {
    home: "/",
    game: "/play",
    levels: "/levels",
    instructions: "/instructions",
    settings: "/settings",
    about: "/about",
    pause: "/play",
    gameover: "/play"
};

const SCREEN_BY_PATH = {
    "/": "home",
    "/index.html": "home",
    "/html/index.html": "home",
    "/play": "game",
    "/levels": "levels",
    "/instructions": "instructions",
    "/settings": "settings",
    "/about": "about"
};

/**
 * Determines whether the current environment should use hash routes (#/play)
 * instead of root-relative HTML5 history paths (/play), preserving subpath static hosting.
 */
function shouldDefaultToHashRouting() {
    if (window.location.hash.startsWith("#/")) {
        return true;
    }
    if (window.location.protocol === "file:" || window.location.hostname.endsWith(".github.io")) {
        return true;
    }
    const normalizedPath = window.location.pathname.replace(/\/+$/, "") || "/";
    return !Object.prototype.hasOwnProperty.call(SCREEN_BY_PATH, normalizedPath);
}

export class ScreenRouter {
    constructor(onScreenChange) {
        this.onScreenChange = onScreenChange;
        this.currentScreen = "home";
        this.previousScreen = "home";
        this.useHashRouting = shouldDefaultToHashRouting();
        this.screens = new Map();

        document.querySelectorAll("[data-screen]").forEach((section) => {
            this.screens.set(section.getAttribute("data-screen"), section);
        });

        const handleRouteChange = () => {
            const target = this.resolveInitialScreen();
            if (target === this.currentScreen && this.screens.get(target)?.classList.contains("screen-active")) {
                return;
            }
            this.navigate(target, { pushHistory: false });
        };

        window.addEventListener("popstate", handleRouteChange);
        window.addEventListener("hashchange", handleRouteChange);
    }

    setHashMode(enabled) {
        this.useHashRouting = Boolean(enabled);
    }

    resolveInitialScreen() {
        const rawHash = window.location.hash || "";
        if (rawHash.startsWith("#/")) {
            const normalizedHashPath = rawHash.slice(1).split("?")[0].replace(/\/+$/, "") || "/";
            if (SCREEN_BY_PATH[normalizedHashPath]) {
                return SCREEN_BY_PATH[normalizedHashPath];
            }
        }
        const normalizedPath = window.location.pathname.replace(/\/+$/, "") || "/";
        return SCREEN_BY_PATH[normalizedPath] || "home";
    }

    navigate(targetScreen, { pushHistory = true, preservePrevious = false } = {}) {
        if (!this.screens.has(targetScreen)) {
            return;
        }
        const prev = this.currentScreen;
        if (!preservePrevious && prev !== targetScreen) {
            this.previousScreen = prev;
        }

        this.screens.forEach((section, name) => {
            const isTarget = name === targetScreen;
            section.classList.toggle("screen-active", isTarget);
            section.setAttribute("aria-hidden", String(!isTarget));
        });

        this.currentScreen = targetScreen;

        if (pushHistory) {
            const targetPath = ROUTE_BY_SCREEN[targetScreen] || "/";
            if (this.useHashRouting) {
                const targetHash = `#${targetPath}`;
                if (window.location.hash !== targetHash) {
                    window.location.hash = targetHash;
                }
            } else if (window.location.pathname !== targetPath) {
                window.history.pushState({ screen: targetScreen }, "", targetPath);
            }
        }

        if (typeof this.onScreenChange === "function") {
            this.onScreenChange(targetScreen, prev);
        }
    }
}
