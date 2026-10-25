// Track Cover Hover Background Functionality

class TrackCoverHover {
  constructor() {
    this.backgroundElement = null;
    this.isActive = false;
    this.init();
  }

  init() {
    // Create the fullscreen background element
    this.createBackgroundElement();
    
    // Set up event listeners using event delegation
    this.setupEventListeners();
    
    console.log('Track Cover Hover functionality initialized');
  }

  createBackgroundElement() {
    // Remove existing element if it exists
    const existing = document.querySelector('.track-cover-fullscreen-bg');
    if (existing) {
      existing.remove();
    }

    // Create new background element
    this.backgroundElement = document.createElement('div');
    this.backgroundElement.className = 'track-cover-fullscreen-bg';
    document.body.appendChild(this.backgroundElement);
  }

  setupEventListeners() {
    // Use event delegation to handle dynamic content
    document.addEventListener('mouseenter', (e) => {
      const trackCoverImg = this.findTrackCoverImage(e.target);
      if (trackCoverImg) {
        this.showFullscreenBackground(trackCoverImg.src);
      }
    }, true);

    document.addEventListener('mouseleave', (e) => {
      const trackCoverImg = this.findTrackCoverImage(e.target);
      if (trackCoverImg) {
        this.hideFullscreenBackground();
      }
    }, true);

    // Listen for content changes to reinitialize
    document.addEventListener('contentChanged', () => {
      // Small delay to ensure new content is rendered
      setTimeout(() => {
        this.createBackgroundElement();
      }, 100);
    });
  }

  findTrackCoverImage(element) {
    // Check if the element is a track cover image
    if (element.tagName === 'IMG') {
      const parent = element.closest('.track-cover, .card-image, .track-cover-container');
      if (parent || element.id === 'track-cover') {
        return element;
      }
    }

    // Check if hovering over track cover container
    const trackCover = element.closest('.track-cover, .card-image, .track-cover-container');
    if (trackCover) {
      const img = trackCover.querySelector('img');
      if (img) {
        return img;
      }
    }

    // Check if hovering over track card itself
    const trackCard = element.closest('.track-card');
    if (trackCard) {
      const img = trackCard.querySelector('.track-cover img, .card-image img, #track-cover');
      if (img) {
        return img;
      }
    }

    return null;
  }

  showFullscreenBackground(imageSrc) {
    if (this.backgroundElement && imageSrc && !this.isActive) {
      // Avoid showing fallback images or error images
      if (imageSrc.includes('default-cover') || imageSrc.includes('placeholder')) {
        return;
      }
      
      this.backgroundElement.style.backgroundImage = `url("${imageSrc}")`;
      this.backgroundElement.classList.add('active');
      this.isActive = true;
    }
  }

  hideFullscreenBackground() {
    if (this.backgroundElement && this.isActive) {
      this.backgroundElement.classList.remove('active');
      this.isActive = false;
      
      // Clear background image after transition
      setTimeout(() => {
        if (!this.isActive) {
          this.backgroundElement.style.backgroundImage = '';
        }
      }, 300);
    }
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new TrackCoverHover();
});

// Also initialize when content changes (for SPA navigation)
document.addEventListener('contentChanged', () => {
  // Small delay to ensure all components are loaded
  setTimeout(() => {
    new TrackCoverHover();
  }, 200);
});

export { TrackCoverHover };