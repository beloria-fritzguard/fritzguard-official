/* Copy for the new visit components; the existing reservation controller stays unchanged. */
(() => {
  const copy = {
    en: {
      findUs: 'Find us', reserveShort: 'Book a table', nearby: 'Near the Bourse & Grand-Place', city: '1000 Brussels',
      locationTitle: 'Your table in the heart of Brussels',
      locationIntro: 'Belgian fries, burgers and beers, near the Bourse and Grand-Place.',
      visitTitle: 'Come for the fries. Stay for the moment.', terrace: 'Heated terrace',
      directions: 'Get directions', directionsShort: 'Directions', showMap: 'View the map',
      quickActions: 'Visit Fritzguard', facadeAlt: 'The illuminated Fritzguard façade and terrace'
    },
    fr: {
      findUs: 'Nous trouver', reserveShort: 'Réserver', nearby: 'Près de la Bourse et de la Grand-Place', city: '1000 Bruxelles',
      locationTitle: 'Votre table au cœur de Bruxelles',
      locationIntro: 'Frites, burgers et bières belges, près de la Bourse et de la Grand-Place.',
      visitTitle: 'Une pause gourmande, un moment à partager.', terrace: 'Terrasse chauffée',
      directions: 'Voir l’itinéraire', directionsShort: 'Itinéraire', showMap: 'Afficher la carte',
      quickActions: 'Venir chez Fritzguard', facadeAlt: 'La façade et la terrasse éclairées de Fritzguard'
    },
    nl: {
      findUs: 'Vind ons', reserveShort: 'Reserveer', nearby: 'Vlak bij de Beurs en de Grote Markt', city: '1000 Brussel',
      locationTitle: 'Jouw tafel in hartje Brussel',
      locationIntro: 'Frietjes, burgers en Belgische bieren, vlak bij de Beurs en de Grote Markt.',
      visitTitle: 'Kom voor de frietjes. Blijf voor het moment.', terrace: 'Verwarmd terras',
      directions: 'Route bekijken', directionsShort: 'Route', showMap: 'Kaart bekijken',
      quickActions: 'Bezoek Fritzguard', facadeAlt: 'De verlichte gevel en het terras van Fritzguard'
    }
  };
  function render(language) {
    const current = language || (window.i18n && window.i18n.getLanguage()) || document.documentElement.lang;
    const values = copy[current] || copy.en;
    document.querySelectorAll('[data-visit-text]').forEach(element => {
      const value = values[element.getAttribute('data-visit-text')];
      if (value) element.textContent = value;
    });
    [['data-visit-alt', 'alt'], ['data-visit-label', 'aria-label']].forEach(([key, attribute]) => {
      document.querySelectorAll('[' + key + ']').forEach(element => {
        const value = values[element.getAttribute(key)];
        if (value) element.setAttribute(attribute, value);
      });
    });
  }
  window.addEventListener('languageChanged', event => render(event.detail && event.detail.language));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => render());
  else render();
})();
