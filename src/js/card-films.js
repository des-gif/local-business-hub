/* card-films.js
 *
 * HOW TO ADD A FILM FOR A WIDE CARD:
 *   1. Drop the mp4 into /src/video/your-film.mp4 (same session as a deploy).
 *   2. Add a line below mapping the card's data-card-id to the mp4 path:
 *        'finance-hub': '/video/care-finance-hub.mp4',
 *   3. Deploy via bash /tmp/deploy-shop.sh "...". The lime "Watch the film"
 *      button + a small play-badge on the card's photo appear automatically;
 *      both open the existing film lightbox (js/film-lightbox.js).
 *   4. Cards without an entry here stay quiet — no empty button.
 *
 * Keep the row-level "Watch the film (2 min)" pills as they are.
 */
(function () {
  'use strict';

  var CARD_FILMS = {
    // 'finance-hub': '/video/care-finance-hub.mp4',
    // 'setup-registration-planner': '/video/care-setup-registration.mp4',
    // 'safe-home-compliance-tracker': '/video/care-safe-home.mp4',
    // 'care-consultancy': '/video/care-consultancy.mp4',
    // 'safer-recruitment': '/video/care-safer-recruitment.mp4',
    // 'simplicity': '/video/care-simplicity.mp4',
    // 'l3-physical-intervention': '/video/care-l3-pi.mp4',
    // 'manager-ri-interview-prep': '/video/care-manager-ri.mp4',
  };

  function wire() {
    var cards = document.querySelectorAll('.wide-card[data-card-id]');
    cards.forEach(function (card) {
      var id = card.getAttribute('data-card-id');
      var url = CARD_FILMS[id];
      if (!url) return;
      card.setAttribute('data-film', url);
      var btn = card.querySelector('.wide-card__film-btn');
      if (btn) {
        btn.setAttribute('data-video', url);
        btn.hidden = false;
      }
      var badge = card.querySelector('.wide-card__photo-play');
      if (badge) {
        badge.setAttribute('data-video', url);
        badge.hidden = false;
      }
    });
    // film-lightbox.js auto-wires .wd-watch-film-btn — call its wire() if available
    // (but it already runs once at DOMContentLoaded; our buttons exist at load time,
    // and our data-video is set before lightbox wires them in most cases via DOMContentLoaded
    // order. If order differs, re-trigger by dispatching a click handler attach — simplest:
    // the lightbox's wire() reads all .wd-watch-film-btn each load, so we rely on its initial wiring
    // after our DOMContentLoaded handler runs. Load order: card-films.js listed BEFORE film-lightbox.js.)
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wire);
  } else {
    wire();
  }
})();
