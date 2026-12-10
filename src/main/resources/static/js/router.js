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
    "/html/index.html": "home",
    "/play": "game",
    "/levels": "levels",
    "/instructions": "instructions",
    "/settings": "settings",
    "/about": "about"
};

export class ScreenRouter {
    constructor(onScreenChange) {
        this.onScreenChange = onScreenChange;
        this.currentScreen = "home";
        this.previousScreen = "home";
        this.screens = new Map();

        document.querySelectorAll("[data-screen]").forEach((section) => {
            this.screens.set(section.getAttribute("data-screen"), section);
        });

        window.addEventListener("popstate", () => {
            const target = this.resolveInitialScreen();
            this.navigate(target, { pushHistory: false });
        });
    }

    resolveInitialScreen() {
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
            if (window.location.pathname !== targetPath) {
                window.history.pushState({ screen: targetScreen }, "", targetPath);
            }
        }

        if (typeof this.onScreenChange === "function") {
            this.onScreenChange(targetScreen, prev);
        }
    }
}
