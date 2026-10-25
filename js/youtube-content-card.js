/**
 * YouTube Content Card Component
 * Version: 1.0.0
 * Description: Card component for displaying Persian HipHop YouTube content.
 */

export class YouTubeContentCard {
    constructor(contentData) {
        // Initialize with content data
        this.data = this.initializeData(contentData);

        // Build card structure
        this.element = this.createCard();

        // Setup initial events
        this.setupEventListeners();
        
        // Set innerHTML for date content to render HTML tags
        this.setupDateContent();
    }

    /**
     * Initialize data with default values
     */
    initializeData(data) {
        return {
            id: data.id || '',
            title: data.title || 'Untitled Video',
            artist: data.artist || 'Unknown Artist',
            channel: data.channel || 'Unknown Channel',
            contentType: data.contentType || 'Music Video', // Music Video, Interview, Behind the Scenes, Live Performance
            releaseDate: data.releaseDate || '',
            duration: data.duration || '',
            viewCount: data.viewCount || 0,
            thumbnail: data.thumbnail || 'assets/images/default-youtube-thumbnail.jpg',
            youtubeUrl: data.youtubeUrl || '',
            description: data.description || '',
            tags: data.tags || [],
            category: data.category || 'persian-hiphop',
            isExplicit: data.isExplicit || false,
            featured: data.featured || false
        };
    }

    /**
     * Create the YouTube content card with both grid and list layouts
     */
    createCard() {
        const card = document.createElement('div');
        card.className = 'youtube-content-card';
        card.setAttribute('data-content-id', this.data.id);

        // Format the release date with relative time
        const releaseDate = this.formatDateWithRelativeTime(this.data.releaseDate);
        
        // Format view count
        const viewCount = this.formatViewCount(this.data.viewCount);

        // Create inner HTML with both grid and list views
        card.innerHTML = `
            <!-- Grid View (YouTube-like) -->
            <div class="card-grid-view">
                <div class="card-image">
                    <img src="${this.data.thumbnail}" alt="${this.data.title}" loading="lazy" onerror="this.src='assets/images/default-youtube-thumbnail.jpg'">
                    <div class="card-overlay">
                        <div class="youtube-content">
                            <div class="play-icon">
                                <i class="fab fa-youtube"></i>
                            </div>
                            
                            <div class="youtube-buttons">
                                <button class="youtube-btn minimal-btn">
                                    <i class="fas fa-play"></i>
                                    <span>WATCH</span>
                                </button>
                                <button class="youtube-btn minimal-btn info-btn">
                                    <i class="fas fa-info-circle"></i>
                                    <span>INFO</span>
                                </button>
                            </div>
                            
                            ${this.data.duration ? `<div class="video-duration">${this.data.duration}</div>` : ''}
                        </div>
                    </div>
                </div>
                <div class="card-info">
                    <div class="artist-name">${this.data.artist}</div>
                    <h3 class="content-title">${this.data.title}</h3>
                    <div class="channel-info">Channel: ${this.data.channel}</div>
                    
                    <div class="content-type">
                        <i class="fab fa-youtube"></i> ${this.data.contentType}
                    </div>
                    
                    <div class="release-date">
                        <i class="fa fa-calendar"></i> <span class="date-content">${releaseDate}</span>
                    </div>
                    
                    ${viewCount ? `<div class="view-count">
                        <i class="fas fa-eye"></i> ${viewCount} views
                    </div>` : ''}
                </div>
            </div>

            <!-- List View (Compact Style) -->
            <div class="card-list-view">
                <div class="list-view-image">
                    <img src="${this.data.thumbnail}" alt="${this.data.title}" loading="lazy" onerror="this.src='assets/images/default-youtube-thumbnail.jpg'">
                    <div class="list-view-click-indicator">
                        <div class="click-indicator-icon">
                            <i class="fab fa-youtube"></i>
                        </div>
                    </div>
                    ${this.data.duration ? `<div class="list-duration">${this.data.duration}</div>` : ''}
                </div>
                <div class="list-view-content">
                    <div class="list-view-header">
                        <h3 class="content-title">${this.data.title}</h3>
                        <div class="artist-name">${this.data.artist}</div>
                    </div>
                    <div class="list-view-details">
                        <div class="list-view-info">
                            <span class="list-view-channel">Channel: ${this.data.channel}</span>
                            <span class="list-view-type"><i class="fab fa-youtube"></i> ${this.data.contentType}</span>
                            <span class="list-view-date"><span class="date-content">${releaseDate}</span></span>
                            ${viewCount ? `<span class="list-view-views"><i class="fas fa-eye"></i> ${viewCount}</span>` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;

        return card;
    }

    /**
     * Format view count in a readable format
     */
    formatViewCount(viewCount) {
        if (!viewCount || viewCount === 0) return '';
        
        if (viewCount >= 1000000) {
            return `${(viewCount / 1000000).toFixed(1)}M`;
        } else if (viewCount >= 1000) {
            return `${(viewCount / 1000).toFixed(1)}K`;
        }
        
        return viewCount.toString();
    }

    /**
     * Calculate relative time from a date
     */
    calculateRelativeTime(dateString) {
        if (!dateString) return '';
        
        try {
            const releaseDate = new Date(dateString);
            const today = new Date();
            
            // Set both dates to midnight for accurate day comparison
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

    /**
     * Format date with relative time in a readable format
     */
    formatDateWithRelativeTime(dateString) {
        if (!dateString) return '';
        
        try {
            const date = new Date(dateString);
            const formattedDate = date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            
            const relativeTime = this.calculateRelativeTime(dateString);
            
            if (relativeTime) {
                return `${formattedDate}   <span class="relative-time">${relativeTime}</span>`;
            }
            
            return formattedDate;
        } catch (error) {
            console.warn('Invalid date format:', dateString);
            return dateString; // Return original string if parsing fails
        }
    }

    /**
     * Setup date content with proper HTML rendering
     */
    setupDateContent() {
        const dateElements = this.element.querySelectorAll('.date-content');
        dateElements.forEach(element => {
            const dateString = this.formatDateWithRelativeTime(this.data.releaseDate);
            element.innerHTML = dateString;
        });
    }

    /**
     * Setup event listeners for the card
     */
    setupEventListeners() {
        this.element.addEventListener('click', (event) => {
            // Check if the container is in drag mode
            const container = this.element.closest('.youtube-content-container');
            if (container && container.classList.contains('active-drag')) {
                event.preventDefault();
                event.stopPropagation();
                return;
            }
            
            event.preventDefault();
            
            // Open YouTube video in new tab
            if (this.data.youtubeUrl) {
                console.log(`Opening YouTube video: ${this.data.title} by ${this.data.artist}`);
                window.open(this.data.youtubeUrl, '_blank');
            } else {
                console.log(`No YouTube URL available for: ${this.data.title}`);
            }
        });
    }

    /**
     * Create a URL-friendly slug from title
     */
    createSlug(title) {
        return title.toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^\w\-]+/g, '');
    }

    /**
     * Get content type icon
     */
    getContentTypeIcon(contentType) {
        const iconMap = {
            'Music Video': 'fas fa-video',
            'Interview': 'fas fa-microphone',
            'Behind the Scenes': 'fas fa-camera',
            'Live Performance': 'fas fa-music',
            'Documentary': 'fas fa-film',
            'Podcast': 'fas fa-podcast'
        };
        
        return iconMap[contentType] || 'fab fa-youtube';
    }
}