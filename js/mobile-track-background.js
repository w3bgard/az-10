/*
 * Mobile Track Background Module
 * Sets #main-container background to track cover images on mobile view.
 * Provides smooth scrolling and overlay track info display.
 * Author: Auto-generated
 */

const MOBILE_MAX_WIDTH = 768;

function initializeMobileTrackBackground() {
  if (window.innerWidth > MOBILE_MAX_WIDTH) {
    return; // Only activate on small screens
  }

  const mainContainer = document.getElementById('main-container');
  const appContent = document.getElementById('app-content');

  if (!mainContainer || !appContent) return;

  // Ensure smooth scrolling in the main content area
  appContent.style.scrollBehavior = 'smooth';

  // Create or select overlay element for displaying basic track info
  let infoOverlay = document.getElementById('mobile-track-info-overlay');
  if (!infoOverlay) {
    infoOverlay = document.createElement('div');
    infoOverlay.id = 'mobile-track-info-overlay';
    Object.assign(infoOverlay.style, {
      position: 'absolute',
      bottom: '1.5rem',
      left: '0',
      right: '0',
      padding: '0 1rem',
      textAlign: 'center',
      color: '#ffffff',
      textShadow: '0 2px 4px rgba(0,0,0,0.6)',
      pointerEvents: 'none',
      zIndex: '3',
    });
    mainContainer.appendChild(infoOverlay);
  }

  /**
   * Updates #main-container background and overlay info.
   * @param {HTMLElement} trackCard
   */
  function updateBackgroundAndInfo(trackCard) {
    if (!trackCard) return;

    const img = trackCard.querySelector('img');
    if (!img || !img.src) return;

    // Skip placeholder images
    if (img.src.includes('placeholder') || img.src.includes('default-cover')) {
      return;
    }

    // Update background
    mainContainer.style.backgroundImage = `url("${img.src}")`;
    mainContainer.style.backgroundSize = 'cover';
    mainContainer.style.backgroundPosition = 'center';
    mainContainer.style.backgroundRepeat = 'no-repeat';
    mainContainer.style.transition = 'background-image 0.6s ease-in-out';

    // Extract text info
    const artist = trackCard.querySelector('.track-artist')?.textContent || '';
    const title = trackCard.querySelector('.track-title')?.textContent || '';

    infoOverlay.innerHTML = `
      <span style="display:block;font-size:0.9rem;font-weight:400;opacity:0.9">${artist}</span>
      <span style="display:block;font-size:1.1rem;font-weight:600;margin-top:0.2rem">${title}</span>
    `;
  }

  // Intersection Observer setup to detect which track card is predominantly visible
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          updateBackgroundAndInfo(entry.target);
        }
      });
    },
    {
      root: appContent,
      threshold: 0.6, // Trigger when 60% of the card is visible
    }
  );

  function observeExistingCards() {
    // Disconnect previous observations to avoid duplicates
    observer.disconnect();

    const cards = document.querySelectorAll('.track-card');
    cards.forEach((card) => observer.observe(card));

    // Immediately set background based on first card if available
    if (cards.length) {
      updateBackgroundAndInfo(cards[0]);
    }
  }

  // Observe initial cards
  observeExistingCards();

  // Re-observe whenever the SPA content changes
  document.addEventListener('contentChanged', () => {
    // Small delay to ensure new elements are in the DOM
    setTimeout(observeExistingCards, 200);
  });
}

// Initialize once DOM is fully loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeMobileTrackBackground);
} else {
  initializeMobileTrackBackground();
}
