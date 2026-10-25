import { YouTubeContentCard } from './youtube-content-card.js';

// Discover catalog listing (tracks + YouTube content)
export class TracksListingPage {
  constructor() {
    this.isLoaded = false;
    this.allTracks = [];
    this.catalogItems = [];
    this.filteredItems = [];
    this.displayedItems = [];
    this.itemsPerPage = 12;
    this.currentPage = 1;
    this.searchTerm = '';
    this.currentSort = 'newest';
    this.currentFilter = 'all';
    this.viewMode = 'large';
    this.trackGridClickBound = false;
    this.controlsBound = false;
  }

  async loadContent() {
    try {
      const response = await fetch('components/tracks-listing.html');
      if (!response.ok) {
        throw new Error(`Failed to load tracks listing content: ${response.status}`);
      }

      const tracksListingHtml = await response.text();
      return tracksListingHtml;
    } catch (error) {
      console.error('Error loading tracks listing content:', error);
      return this.getFallbackContent();
    }
  }

  getFallbackContent() {
    return `
      <div class="tracks-listing-page">
        <div class="page-header">
          <div class="header-content">
            <h1>Discover</h1>
            <p>Failed to load catalog. Please refresh the page.</p>
          </div>
        </div>
      </div>
    `;
  }

  async initializeInteractions() {
    this.trackGridClickBound = false;
    this.controlsBound = false;
    this.currentPage = 1;
    this.displayedItems = [];
    await this.loadCatalog();
    this.setupEventListeners();
    this.filterAndDisplayItems();
  }

  async loadCatalog() {
    try {
      const [tracksResponse, contentResponse] = await Promise.all([
        fetch('data/tracks.json'),
        fetch('data/youtube-content.json')
      ]);

      if (!tracksResponse.ok) {
        throw new Error(`Failed to load tracks: ${tracksResponse.status}`);
      }

      const tracksData = await tracksResponse.json();
      this.allTracks = tracksData.tracks || [];

      let youtubeContent = [];
      if (contentResponse.ok) {
        const contentData = await contentResponse.json();
        youtubeContent = contentData.youtubeContent || [];
      }

      const trackItems = this.allTracks.map(track => this.normalizeTrackItem(track));
      const contentItems = youtubeContent.map(content => this.normalizeContentItem(content));
      this.catalogItems = [...trackItems, ...contentItems];
    } catch (error) {
      console.error('Error loading catalog:', error);
      this.catalogItems = [];
      this.showError('Failed to load catalog. Please try again later.');
    }
  }

  normalizeTrackItem(track) {
    return {
      kind: 'track',
      id: track.id,
      title: track.basicInfo?.title || '',
      artist: track.basicInfo?.artist || '',
      releaseDate: track.basicInfo?.releaseDate || '',
      trackType: track.basicInfo?.trackType || '',
      hasVideo: Boolean(track.media?.hasVideo),
      contentType: '',
      track,
      content: null
    };
  }

  normalizeContentItem(content) {
    return {
      kind: 'content',
      id: content.id,
      title: content.title || '',
      artist: content.artist || '',
      releaseDate: content.releaseDate || '',
      trackType: '',
      hasVideo: true,
      contentType: content.contentType || '',
      track: null,
      content
    };
  }

  setupEventListeners() {
    if (this.controlsBound) return;
    this.controlsBound = true;

    const searchInput = document.getElementById('tracks-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchTerm = e.target.value.toLowerCase().trim();
        this.currentPage = 1;
        this.filterAndDisplayItems();
      });
    }

    const sortSelect = document.getElementById('tracks-sort');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.currentSort = e.target.value;
        this.currentPage = 1;
        this.filterAndDisplayItems();
      });
    }

    const filterSelect = document.getElementById('tracks-filter');
    if (filterSelect) {
      filterSelect.addEventListener('change', (e) => {
        this.currentFilter = e.target.value;
        this.currentPage = 1;
        this.filterAndDisplayItems();
      });
    }

    const viewModeButtons = document.querySelectorAll('.view-mode-btn');
    viewModeButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        const mode = e.currentTarget.getAttribute('data-mode');
        this.setViewMode(mode);
      });
    });

    const loadMoreBtn = document.getElementById('load-more-btn');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        this.currentPage++;
        this.filterAndDisplayItems(true);
      });
    }
  }

  setViewMode(mode) {
    this.viewMode = mode;

    const viewModeButtons = document.querySelectorAll('.view-mode-btn');
    viewModeButtons.forEach(btn => {
      btn.classList.remove('active');
      if (btn.getAttribute('data-mode') === mode) {
        btn.classList.add('active');
      }
    });

    const tracksGrid = document.getElementById('tracks-grid');
    if (tracksGrid) {
      tracksGrid.setAttribute('data-view-mode', mode);
    }

    this.itemsPerPage = mode === 'small' ? 24 : 12;
    this.currentPage = 1;
    this.filterAndDisplayItems();
  }

  filterAndDisplayItems(append = false) {
    this.showLoading();

    let filtered = this.catalogItems.filter(item => {
      const searchMatch = !this.searchTerm || this.itemMatchesSearch(item);
      const filterMatch = this.itemMatchesFilter(item);
      return searchMatch && filterMatch;
    });

    filtered = this.sortItems(filtered);
    this.filteredItems = filtered;

    const endIndex = this.currentPage * this.itemsPerPage;
    const itemsToShow = filtered.slice(0, endIndex);
    const previousDisplayedCount = this.displayedItems.length;

    this.displayedItems = itemsToShow;

    this.hideLoading();
    this.displayItems(append, append ? previousDisplayedCount : 0);
    this.updateLoadMoreButton();
  }

  itemMatchesSearch(item) {
    const term = this.searchTerm;

    if (item.kind === 'track' && item.track) {
      const track = item.track;
      const fields = [
        track.basicInfo?.title,
        track.basicInfo?.artist,
        track.basicInfo?.label,
        this.getProducerName(track)
      ];
      return fields.some(value => value && String(value).toLowerCase().includes(term));
    }

    if (item.kind === 'content' && item.content) {
      const content = item.content;
      const tagText = Array.isArray(content.tags) ? content.tags.join(' ') : '';
      const fields = [
        content.title,
        content.artist,
        content.channel,
        content.description,
        tagText
      ];
      return fields.some(value => value && String(value).toLowerCase().includes(term));
    }

    return false;
  }

  itemMatchesFilter(item) {
    switch (this.currentFilter) {
      case 'all':
        return true;
      case 'tracks':
        return item.kind === 'track';
      case 'contents':
        return item.kind === 'content';
      case 'video':
        return item.kind === 'track' && item.hasVideo;
      case 'Podcast':
        return item.kind === 'content' && item.contentType === 'Podcast';
      case 'Single':
      case 'Album':
        return item.kind === 'track' && item.trackType === this.currentFilter;
      default:
        return true;
    }
  }

  sortItems(items) {
    const sorted = [...items];

    switch (this.currentSort) {
      case 'newest':
        return sorted.sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));
      case 'oldest':
        return sorted.sort((a, b) => new Date(a.releaseDate) - new Date(b.releaseDate));
      case 'title':
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      case 'artist':
        return sorted.sort((a, b) => a.artist.localeCompare(b.artist));
      default:
        return sorted;
    }
  }

  displayItems(append = false, sliceFrom = 0) {
    const grid = document.getElementById('tracks-grid');
    if (!grid) return;

    if (this.displayedItems.length === 0) {
      grid.innerHTML = '';
      this.showEmptyState();
      return;
    }

    this.hideEmptyState();

    const itemsToRender = append
      ? this.displayedItems.slice(sliceFrom)
      : this.displayedItems;

    if (!append) {
      grid.innerHTML = '';
    }

    itemsToRender.forEach(item => {
      if (item.kind === 'track' && item.track) {
        grid.insertAdjacentHTML('beforeend', this.createTrackCardHTML(item.track));
      } else if (item.kind === 'content' && item.content) {
        const card = new YouTubeContentCard(item.content);
        card.element.classList.add('discover-grid-card');
        grid.appendChild(card.element);
      }
    });

    this.setupDateContentHTML();
    this.setupTrackCardHandlers();
  }

  createTrackCardHTML(track) {
    const releaseDate = this.formatDate(track.basicInfo.releaseDate);
    const producer = this.getProducerName(track);

    if (this.viewMode === 'small') {
      return `
        <div class="track-card track-card-small" data-track-id="${track.id}">
          <div class="track-cover">
            <img src="${track.media.coverArt}" alt="${track.basicInfo.title}" 
                 onerror="this.src='assets/images/default-cover.jpg'">
            <div class="track-overlay">
              <button class="play-btn">
                <i class="fas ${track.media.hasVideo ? 'fa-play' : 'fa-music'}"></i>
              </button>
            </div>
          </div>
          <div class="track-info">
            <div class="track-main-info">
              <div class="track-artist-title-group">
                <div class="track-artist">${track.basicInfo.artist}</div>
                <div class="track-title">${track.basicInfo.title}</div>
              </div>
              <div class="track-producer">Prod. by ${producer}</div>
            </div>
            <div class="track-meta-info">
              <div class="track-type ${track.media.hasVideo ? 'music-video' : ''}">
                <i class="fas ${track.media.hasVideo ? 'fa-play-circle' : 'fa-music'}"></i>
                <span>${track.media.hasVideo ? 'Music Video' : track.basicInfo.trackType}</span>
              </div>
              <div class="track-date"><span class="date-content">${releaseDate}</span></div>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="track-card track-card-large" data-track-id="${track.id}">
        <div class="track-cover">
          <img src="${track.media.coverArt}" alt="${track.basicInfo.title}" 
               onerror="this.src='assets/images/default-cover.jpg'">
          <div class="track-overlay">
            <button class="play-btn">
              <i class="fas ${track.media.hasVideo ? 'fa-play' : 'fa-music'}"></i>
            </button>
          </div>
        </div>
        <div class="track-info">
          <div class="track-artist">${track.basicInfo.artist}</div>
          <div class="track-title">${track.basicInfo.title}</div>
          <div class="track-producer">Prod. by ${producer}</div>
          <div class="track-type ${track.media.hasVideo ? 'music-video' : ''}">
            <i class="fas ${track.media.hasVideo ? 'fa-play-circle' : 'fa-music'}"></i>
            <span>${track.media.hasVideo ? 'Music Video' : track.basicInfo.trackType}</span>
          </div>
          <div class="track-date"><span class="date-content">${releaseDate}</span></div>
        </div>
      </div>
    `;
  }

  setupTrackCardHandlers() {
    const grid = document.getElementById('tracks-grid');
    if (!grid || this.trackGridClickBound) return;

    grid.addEventListener('click', (e) => {
      const card = e.target.closest('.track-card');
      if (!card) return;
      this.handleTrackClick(card.dataset.trackId);
    });
    this.trackGridClickBound = true;
  }

  setupDateContentHTML() {
    const dateElements = document.querySelectorAll('.date-content');
    dateElements.forEach(() => {});
  }

  handleTrackClick(trackId) {
    const track = this.allTracks.find(t => t.id === trackId);
    if (track) {
      window.location.hash = `#track/${track.id}`;
    }
  }

  updateLoadMoreButton() {
    const loadMoreContainer = document.getElementById('load-more-container');
    if (!loadMoreContainer) return;

    const hasMore = this.displayedItems.length < this.filteredItems.length;
    loadMoreContainer.style.display = hasMore ? 'block' : 'none';
  }

  getProducerName(track) {
    const credits = track.productionCredits;
    if (credits?.music?.beatProducer) {
      return Array.isArray(credits.music.beatProducer)
        ? credits.music.beatProducer.join(', ')
        : credits.music.beatProducer;
    }
    return credits?.music?.producer || 'Unknown';
  }

  calculateRelativeTime(dateString) {
    if (!dateString) return '';

    try {
      const releaseDate = new Date(dateString);
      const today = new Date();

      const releaseDateMidnight = new Date(releaseDate.getFullYear(), releaseDate.getMonth(), releaseDate.getDate());
      const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());

      const diffTime = todayMidnight - releaseDateMidnight;
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        return 'today';
      } else if (diffDays === 1) {
        return '1 day ago';
      } else if (diffDays > 1) {
        return `${diffDays} days ago`;
      } else if (diffDays === -1) {
        return 'tomorrow';
      } else if (diffDays < -1) {
        return `in ${Math.abs(diffDays)} days`;
      }

      return '';
    } catch (error) {
      console.warn('Error calculating relative time:', error);
      return '';
    }
  }

  formatDate(dateString) {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      const formattedDate = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });

      const relativeTime = this.calculateRelativeTime(dateString);

      if (relativeTime) {
        return `<span class="relative-time">${relativeTime}</span><br/><span class="gregorian-date">${formattedDate}</span>`;
      }

      return formattedDate;
    } catch (error) {
      return dateString;
    }
  }

  showLoading() {
    const loading = document.getElementById('tracks-loading');
    if (loading) loading.style.display = 'block';
  }

  hideLoading() {
    const loading = document.getElementById('tracks-loading');
    if (loading) loading.style.display = 'none';
  }

  showEmptyState() {
    const empty = document.getElementById('tracks-empty');
    if (empty) empty.style.display = 'block';
  }

  hideEmptyState() {
    const empty = document.getElementById('tracks-empty');
    if (empty) empty.style.display = 'none';
  }

  showError(message) {
    const grid = document.getElementById('tracks-grid');
    if (grid) {
      grid.innerHTML = `
        <div class="error-state">
          <div class="error-icon">
            <i class="fas fa-exclamation-triangle"></i>
          </div>
          <h3>Error Loading Catalog</h3>
          <p>${message}</p>
        </div>
      `;
    }
  }
}

export const tracksListingPage = new TracksListingPage();
