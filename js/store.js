// LUNA CITY - GLOBAL STORE ENGINE
const Store = {
    settings: JSON.parse(localStorage.getItem('lc_settings')) || {
        hero_text: "LUNA CITY",
        hero_sub: "LUJO URBANO NOCTURNO",
        ig_handle: "@_.lunacity._",
        whatsapp: "3325933748"
    },

    init() {
        console.log("LUNA CITY Engine Online.");
        this.applySettings();
    },

    applySettings() {
        // Apply dynamic frontend content from settings
        const heroTitle = document.querySelector('.hero h1');
        const heroSub = document.querySelector('.hero p');
        const igText = document.querySelector('#gallery p');

        if (heroTitle && this.settings.hero_text) heroTitle.innerText = this.settings.hero_text;
        if (heroSub && this.settings.hero_sub) heroSub.innerText = this.settings.hero_sub;
        if (igText && this.settings.ig_handle) igText.innerHTML = `${this.settings.ig_handle} • Inspiración Urbana`;
    },

    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        localStorage.setItem('lc_settings', JSON.stringify(this.settings));
        this.applySettings();
    }
};

window.Store = Store;
document.addEventListener('DOMContentLoaded', () => Store.init());
