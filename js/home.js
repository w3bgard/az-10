// Home page functionality
export class HomePage {
  constructor() {
    this.isLoaded = false;
    this.initialized = false;
  }

  async loadContent() {
    try {
      const response = await fetch('components/home.html', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Failed to load home content: ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      console.error('Error loading home content:', error);
      return this.getFallbackContent();
    }
  }

  getFallbackContent() {
    return `
      <div class="home-page">
        <p class="home-feed-error">Failed to load home. Please refresh.</p>
      </div>
    `;
  }

  initializeInteractions() {
    if (this.initialized) return;
    const hasHomeShell =
      document.getElementById('persian-hiphop-featured') ||
      document.getElementById('persian-hiphop-list');
    if (!hasHomeShell) return;

    this.initialized = true;
    this.loadPersianHipHopTracks();
    this.loadYouTubeContent();
  }

  resetInitialization() {
    this.initialized = false;
  }

  async loadPersianHipHopTracks() {
    const featuredEl = document.getElementById('persian-hiphop-featured');
    const listEl = document.getElementById('persian-hiphop-list');
    if (!featuredEl || !listEl) return;

    try {
      const response = await fetch('data/tracks.json', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const sorted = data.tracks
        .filter((track) => track.basicInfo?.category === 'persian-hiphop')
        .sort((a, b) => {
          const dateA = new Date(a.basicInfo?.releaseDate || 0).getTime();
          const dateB = new Date(b.basicInfo?.releaseDate || 0).getTime();
          return dateB - dateA;
        });

      const selection = sorted.slice(0, 6);
      const [featured, ...listTracks] = selection;

      featuredEl.innerHTML = featured
        ? this.createFeaturedTrackHTML(featured)
        : '<p class="home-feed-empty">No tracks yet.</p>';
      listEl.innerHTML = listTracks.length
        ? listTracks.map((track, index) => this.createListTrackHTML(track, index + 2)).join('')
        : '<p class="home-feed-empty home-feed-empty--inline">Nothing else in the queue.</p>';

      this.bindTrackNavigation(featuredEl);
      this.bindTrackNavigation(listEl);
    } catch (error) {
      console.error('Error loading tracks:', error);
      this.showTrackLoadError(featuredEl, listEl);
    }
  }

  async loadYouTubeContent() {
    const featuredEl = document.getElementById('youtube-content-featured');
    const listEl = document.getElementById('youtube-content-list');
    if (!featuredEl || !listEl) return;

    try {
      const response = await fetch('data/youtube-content.json', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const sorted = data.youtubeContent
        .filter((content) => content.featured)
        .sort((a, b) => {
          const dateA = new Date(a.releaseDate || 0).getTime();
          const dateB = new Date(b.releaseDate || 0).getTime();
          return dateB - dateA;
        });

      const selection = sorted.slice(0, 4);
      const [featured, ...listItems] = selection;

      featuredEl.innerHTML = featured
        ? this.createFeaturedContentHTML(featured)
        : '<p class="home-feed-empty">No featured videos yet.</p>';
      listEl.innerHTML = listItems.length
        ? listItems.map((item, index) => this.createListContentHTML(item, index + 2)).join('')
        : '';

      this.bindContentNavigation(featuredEl);
      this.bindContentNavigation(listEl);
    } catch (error) {
      console.error('Error loading YouTube content:', error);
      this.showYouTubeContentLoadError(featuredEl, listEl);
    }
  }

  escapeHtml(text) {
    if (text == null) return '';
    const div = document.createElement('div');
    div.textContent = String(text);
    return div.innerHTML;
  }

  formatRating(stats) {
    const rating = stats?.communityRating || 0;
    const votes = stats?.numberOfVotes || 0;

    if (!rating || !votes) {
      return {
        display: 'NR',
        votesLabel: 'Not rated yet',
        hasRating: false,
      };
    }

    const ratingOutOf10 =
      rating <= 5 ? (rating * 2).toFixed(1) : Number(rating).toFixed(1);

    return {
      display: ratingOutOf10,
      votesLabel: `${votes} vote${votes === 1 ? '' : 's'}`,
      hasRating: true,
    };
  }

  renderRatingBadge(stats) {
    const { display, hasRating } = this.formatRating(stats);
    if (!hasRating) {
      return `<div class="home-rating-badge home-rating-badge--nr" aria-label="Not rated yet"><span>NR</span></div>`;
    }
    return `
      <div class="home-rating-badge" aria-label="Rating ${display} out of 10">
        <span class="home-rating-badge-value">${display}</span>
        <span class="home-rating-badge-scale">/10</span>
      </div>
    `;
  }

  renderRatingInline(stats, compact = false) {
    const { display, votesLabel, hasRating } = this.formatRating(stats);
    const mod = compact ? ' home-rating-pill--compact' : '';

    if (!hasRating) {
      return `<span class="home-rating-pill home-rating-pill--nr${mod}">NR</span>`;
    }

    return `
      <span class="home-rating-pill${mod}">
        <strong>${display}</strong><span class="home-rating-pill-scale">/10</span>
        <span class="home-rating-pill-votes">${this.escapeHtml(votesLabel)}</span>
      </span>
    `;
  }

  getProducerName(track) {
    const productionCredits = track.productionCredits;

    if (
      Array.isArray(productionCredits?.music?.beatProducers) &&
      productionCredits.music.beatProducers.length > 0
    ) {
      const producers = productionCredits.music.beatProducers;
      if (producers.length > 2) {
        return `${producers.slice(0, 2).join(', ')} +${producers.length - 2}`;
      }
      return producers.join(', ');
    }

    if (productionCredits?.music?.beatProducer) {
      return Array.isArray(productionCredits.music.beatProducer)
        ? productionCredits.music.beatProducer.join(', ')
        : productionCredits.music.beatProducer;
    }

    if (productionCredits?.music?.musicProducer) {
      return productionCredits.music.musicProducer;
    }

    if (productionCredits?.music?.producer) {
      return productionCredits.music.producer;
    }

    return 'Unknown';
  }

  calculateRelativeTime(dateString) {
    if (!dateString) return '';

    try {
      const releaseDate = new Date(dateString);
      const today = new Date();
      const releaseDateMidnight = new Date(
        releaseDate.getFullYear(),
        releaseDate.getMonth(),
        releaseDate.getDate()
      );
      const todayMidnight = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      );
      const diffDays = Math.floor(
        (todayMidnight - releaseDateMidnight) / (1000 * 60 * 60 * 24)
      );

      if (diffDays === 0) return 'today';
      if (diffDays === 1) return '1 day ago';
      if (diffDays > 1) return `${diffDays} days ago`;
      if (diffDays === -1) return 'tomorrow';
      if (diffDays < -1) return `in ${Math.abs(diffDays)} days`;
      return '';
    } catch {
      return '';
    }
  }

  formatRelativeDate(dateString) {
    const relativeTime = this.calculateRelativeTime(dateString);
    if (relativeTime) {
      return `<span class="relative-time">${relativeTime}</span>`;
    }

    if (!dateString) return '';

    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  }

  formatViewCount(viewCount) {
    if (!viewCount) return '';
    if (viewCount >= 1000000) return `${(viewCount / 1000000).toFixed(1)}M`;
    if (viewCount >= 1000) return `${(viewCount / 1000).toFixed(1)}K`;
    return `${viewCount}`;
  }

  createFeaturedTrackHTML(track) {
    const { basicInfo, media, stats } = track;
    const producer = this.getProducerName(track);
    const releaseDate = this.formatRelativeDate(basicInfo.releaseDate);
    const cover = this.escapeHtml(media.coverArt);
    const typeLabel = media.hasVideo ? 'Music Video' : basicInfo.trackType;

    return `
      <article class="home-spotlight-card" data-track-id="${this.escapeHtml(track.id)}" tabindex="0">
        <div class="home-spotlight-visual">
          <div class="home-spotlight-backdrop" style="--cover-url: url('${cover}')"></div>
          <div class="home-spotlight-cover">
            <img src="${cover}" alt="${this.escapeHtml(basicInfo.title)}" loading="eager" onerror="this.src='assets/images/default-cover.jpg'">
            ${this.renderRatingBadge(stats)}
          </div>
        </div>
        <div class="home-spotlight-body">
          <span class="home-spotlight-tag">Fresh</span>
          <h3 class="home-spotlight-artist">${this.escapeHtml(basicInfo.artist)}</h3>
          <p class="home-spotlight-track">${this.escapeHtml(basicInfo.title)}</p>
          <p class="home-spotlight-credit">Prod. ${this.escapeHtml(producer)}</p>
          <div class="home-spotlight-footer">
            <span class="home-spotlight-meta">
              <i class="fas ${media.hasVideo ? 'fa-play-circle' : 'fa-music'}" aria-hidden="true"></i>
              ${this.escapeHtml(typeLabel)} · ${releaseDate}
            </span>
            <span class="home-spotlight-cta">Review &amp; rate <i class="fas fa-arrow-right" aria-hidden="true"></i></span>
          </div>
        </div>
      </article>
    `;
  }

  createListTrackHTML(track, queueIndex) {
    const { basicInfo, media, stats } = track;
    const releaseDate = this.formatRelativeDate(basicInfo.releaseDate);
    const indexLabel = String(queueIndex).padStart(2, '0');

    return `
      <article class="home-queue-item" data-track-id="${this.escapeHtml(track.id)}" role="listitem" tabindex="0">
        <span class="home-queue-index" aria-hidden="true">${indexLabel}</span>
        <div class="home-queue-cover">
          <img src="${this.escapeHtml(media.coverArt)}" alt="" loading="lazy" onerror="this.src='assets/images/default-cover.jpg'">
        </div>
        <div class="home-queue-copy">
          <span class="home-queue-artist">${this.escapeHtml(basicInfo.artist)}</span>
          <span class="home-queue-title">${this.escapeHtml(basicInfo.title)}</span>
          <span class="home-queue-date">${releaseDate}</span>
        </div>
        ${this.renderRatingInline(stats, true)}
      </article>
    `;
  }

  createFeaturedContentHTML(content) {
    const releaseDate = this.formatRelativeDate(content.releaseDate);
    const views = this.formatViewCount(content.viewCount);
    const thumb = this.escapeHtml(content.thumbnail);

    return `
      <article class="home-cinema-card" data-content-url="${this.escapeHtml(content.youtubeUrl)}" tabindex="0">
        <div class="home-cinema-media">
          <div class="home-cinema-backdrop" style="--thumb-url: url('${thumb}')"></div>
          <div class="home-cinema-thumb">
            <img src="${thumb}" alt="${this.escapeHtml(content.title)}" loading="eager" onerror="this.src='assets/images/default-youtube-thumbnail.jpg'">
            <span class="home-cinema-play" aria-hidden="true"><i class="fas fa-play"></i></span>
          </div>
        </div>
        <div class="home-cinema-body">
          <span class="home-cinema-tag">${this.escapeHtml(content.contentType)}</span>
          <h3 class="home-cinema-title">${this.escapeHtml(content.title)}</h3>
          <p class="home-cinema-channel">${this.escapeHtml(content.artist)} · ${this.escapeHtml(content.channel)}</p>
          <div class="home-cinema-footer">
            <span class="home-cinema-meta">${releaseDate}${views ? ` · ${views} views` : ''}</span>
            <span class="home-cinema-cta">Watch <i class="fas fa-external-link-alt" aria-hidden="true"></i></span>
          </div>
        </div>
      </article>
    `;
  }

  createListContentHTML(content, queueIndex) {
    const releaseDate = this.formatRelativeDate(content.releaseDate);
    const indexLabel = String(queueIndex).padStart(2, '0');

    return `
      <article class="home-watch-item" data-content-url="${this.escapeHtml(content.youtubeUrl)}" role="listitem" tabindex="0">
        <span class="home-watch-index" aria-hidden="true">${indexLabel}</span>
        <div class="home-watch-thumb">
          <img src="${this.escapeHtml(content.thumbnail)}" alt="" loading="lazy" onerror="this.src='assets/images/default-youtube-thumbnail.jpg'">
        </div>
        <div class="home-watch-copy">
          <span class="home-watch-title">${this.escapeHtml(content.title)}</span>
          <span class="home-watch-meta">${this.escapeHtml(content.artist)} · ${releaseDate}</span>
        </div>
        <i class="fas fa-play home-watch-icon" aria-hidden="true"></i>
      </article>
    `;
  }

  bindTrackNavigation(container) {
    if (!container) return;

    const navigate = (el) => {
      const trackId = el.getAttribute('data-track-id');
      if (trackId) {
        window.location.hash = `#track/${trackId}`;
      }
    };

    container.querySelectorAll('[data-track-id]').forEach((el) => {
      el.addEventListener('click', () => navigate(el));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate(el);
        }
      });
    });
  }

  bindContentNavigation(container) {
    if (!container) return;

    const open = (el) => {
      const url = el.getAttribute('data-content-url');
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    };

    container.querySelectorAll('[data-content-url]').forEach((el) => {
      el.addEventListener('click', () => open(el));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open(el);
        }
      });
    });
  }

  showTrackLoadError(featuredEl, listEl) {
    const message = '<p class="home-feed-error">Could not load tracks.</p>';
    if (featuredEl) featuredEl.innerHTML = message;
    if (listEl) listEl.innerHTML = '';
  }

  showYouTubeContentLoadError(featuredEl, listEl) {
    const message = '<p class="home-feed-error">Could not load videos.</p>';
    if (featuredEl) featuredEl.innerHTML = message;
    if (listEl) listEl.innerHTML = '';
  }
}

export const homePage = new HomePage();
