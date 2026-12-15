const i18n = {
    currentLang: 'ru',
    translations: {},

    async init() {
        const saved = localStorage.getItem('lang');
        this.currentLang = saved || (navigator.language.startsWith('ru') ? 'ru' : 'en');
        await this.load(this.currentLang);
        this.apply();
        this.updateToggle();
    },

    async load(lang) {
        const res = await fetch(`locales/${lang}.json`);
        this.translations = await res.json();
    },

    apply() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const text = this.translations[key];
            if (text !== undefined) {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = text;
                } else {
                    el.innerHTML = text;
                }
            }
        });
        document.documentElement.lang = this.currentLang;

        document.dispatchEvent(new CustomEvent('i18n:changed', {
            detail: { lang: this.currentLang }
        }));
    },

    async setLanguage(lang) {
        this.currentLang = lang;
        localStorage.setItem('lang', lang);
        await this.load(lang);
        this.apply();
        this.updateToggle();
    },

    updateToggle() {
        document.querySelectorAll('.lang-option').forEach(el => {
            el.classList.toggle('active', el.dataset.lang === this.currentLang);
        });
    }
};