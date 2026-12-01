/* Translate only the local festive additions; leave shared dictionaries and media timing intact. */
(() => {
  const copy = {
    en: {
      badge: 'Heated terrace',
      hook: 'A delicious break for the festive season.',
      terraceTitle: 'Warmth in the heart of Brussels',
      terraceBody: 'Fries, burgers and Belgian beers, near the Bourse and Grand-Place.',
      terraceAlt: 'Fritzguard’s illuminated façade with guests on the terrace'
    },
    fr: {
      badge: 'Terrasse chauffée',
      hook: 'Les fêtes ont aussi leur pause gourmande.',
      terraceTitle: 'Au chaud, au cœur de Bruxelles',
      terraceBody: 'Frites, burgers et bières belges, près de la Bourse et de la Grand-Place.',
      terraceAlt: 'La façade éclairée de Fritzguard avec des clients en terrasse'
    },
    nl: {
      badge: 'Verwarmd terras',
      hook: 'Een lekkere pauze tijdens de feestdagen.',
      terraceTitle: 'Warmte in hartje Brussel',
      terraceBody: 'Frietjes, burgers en Belgische bieren, vlak bij de Beurs en de Grote Markt.',
      terraceAlt: 'De verlichte gevel van Fritzguard met gasten op het terras'
    }
  };

  function render(language) {
    const current = language || (window.i18n && window.i18n.getLanguage()) || document.documentElement.lang;
    const values = copy[current] || copy.en;
    document.querySelectorAll('[data-festive-text]').forEach(element => {
      const value = values[element.getAttribute('data-festive-text')];
      if (value) element.textContent = value;
    });
    document.querySelectorAll('[data-festive-alt]').forEach(element => {
      const value = values[element.getAttribute('data-festive-alt')];
      if (value) element.setAttribute('alt', value);
    });
    document.querySelectorAll('[data-festive-label]').forEach(element => {
      const value = values[element.getAttribute('data-festive-label')];
      if (value) element.setAttribute('aria-label', value);
    });
  }

  window.addEventListener('languageChanged', event => {
    render(event.detail && event.detail.language);
  });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => render());
  } else {
    render();
  }
})();
