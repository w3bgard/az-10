/**
 * Track Details Page Module
 * Version: 4.0.0 - Optimized
 * Description: Optimized track details handler with improved performance and code organization
 */

// Platform configuration moved outside for better performance
const PLATFORM_CONFIGS = {
    spotify: { 
        name: 'Spotify', 
        icon: 'fab fa-spotify', 
        color: '#1DB954',
        display: true 
    },
    appleMusic: { 
        name: 'Apple Music', 
        icon: 'fab fa-apple', 
        color: '#FA57C1',
        display: true 
    },
    soundcloud: { 
        name: 'SoundCloud', 
        icon: 'fab fa-soundcloud', 
        color: '#FF5500',
        display: true 
    },
    youtube: { 
        name: 'YouTube', 
        icon: 'fab fa-youtube', 
        color: '#FF0000',
        display: true 
    },
    bandcamp: { 
        name: 'Bandcamp', 
        icon: 'fab fa-bandcamp', 
        color: '#629AA0',
        display: true 
    },
    tidal: { 
        name: 'TIDAL', 
        icon: 'fas fa-music', 
        color: '#000000',
        display: false 
    }
};

export const trackDetailsPage = {
    tracksData: null,
    domCache: {},

    // Cache DOM elements for better performance
    cacheDOMElements() {
        this.domCache = {
            trackCover: document.getElementById('track-cover'),
            streamingLinksContainer: document.getElementById('streaming-links-compact'),
            mainTrackTitle: document.getElementById('main-track-title'),
            mainTrackArtist: document.getElementById('main-track-artist'),

            ratingValue: document.getElementById('track-rating-value'),
            ratingVotes: document.getElementById('track-rating-votes'),
            ratingHelp: document.querySelector('.rating-help')
        };
    },

    async loadContent() {
        try {
            const response = await fetch('components/track-details.html');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.text();
        } catch (error) {
            console.error('Error loading track details content:', error);
            return '<div class="error-state">Error loading track details</div>';
        }
    },

    async loadTracksData() {
        if (this.tracksData) return this.tracksData;

        try {
            const response = await fetch('data/tracks.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            this.tracksData = await response.json();
            return this.tracksData;
        } catch (error) {
            console.error('Error loading tracks data:', error);
            return { tracks: [] };
        }
    },

    async initializeTrackDetails(trackId) {
        console.log('Initializing track details for ID:', trackId);
        
        // Load tracks data and cache DOM elements
        await this.loadTracksData();
        this.cacheDOMElements();

        // Find the specific track
        const trackData = this.tracksData.tracks.find(track => track.id === trackId);

        if (!trackData) {
            this.showTrackNotFound();
            return;
        }

        // Populate track details
        this.populateTrackDetails(trackData);
    },

    populateTrackDetails(trackData) {
        // Destructure track data for easier access
        const {
            basicInfo = {},
            stats = {},
            productionCredits = {},
            media = {},
            metadata = {},
            streamingLinks = {}
        } = trackData;

        // Update page title
        document.title = `${basicInfo.title} - ${basicInfo.artist} | AZ10`;

        // Setup cover image
        this.setupCoverImage(media.coverArt, basicInfo.title);

        // Update main header info
        this.updateMainHeader(basicInfo.title, basicInfo.artist);

        // Populate sections
        this.populateMetadata(basicInfo, metadata, productionCredits, media);
        this.populateRating(stats);
        this.populateStreamingLinks(streamingLinks);

        this.setupEventListeners();
    },

    setupCoverImage(coverArt, title) {
        const { trackCover } = this.domCache;
        
        if (trackCover) {
            trackCover.src = coverArt || 'assets/images/tracks/placeholder.svg';
            trackCover.alt = `${title} Cover Art`;
            
            trackCover.onload = () => {
                console.log(`Cover Image Dimensions: ${trackCover.naturalWidth} x ${trackCover.naturalHeight}`);
                
                // Set max-height if image is extremely tall
                const maxHeight = window.innerHeight * 0.7;
                if (trackCover.naturalHeight > maxHeight) {
                    trackCover.style.maxHeight = `${maxHeight}px`;
                }
            };
        }
    },

    updateMainHeader(title, artist) {
        const { mainTrackTitle, mainTrackArtist } = this.domCache;
        
        if (mainTrackTitle) {
            mainTrackTitle.textContent = title || 'Unknown Track';
        }
        
        if (mainTrackArtist) {
            mainTrackArtist.textContent = artist || 'Unknown Artist';
        }
    },

    populateMetadata(basicInfo, metadata, productionCredits, media) {
        // Basic Information fields
        const basicFields = {
            'info-track-title': basicInfo.title,
            'info-track-artist': basicInfo.artist,
            'track-duration': metadata.duration,
            'track-type': basicInfo.trackType,
            'track-category': this.formatCategory(basicInfo.category),
            'track-release-date': this.formatDate(basicInfo.releaseDate),
            'track-label': basicInfo.label,
            'track-album': basicInfo.albumTitle,
            'track-number': metadata.albumTrackNumber,
            'track-explicit': metadata.explicit === true ? 'Yes' : null,
            'track-first-single': metadata.isFirstSingle === true ? 'Yes' : null
        };

        // Media Information fields
        const mediaFields = {
            'track-has-video': media.hasVideo ? 'Yes' : 'No'
        };

        // Music Production fields
        const musicProductionFields = {
            'track-music-producer': productionCredits.music?.musicProducer,
            'track-beat-producers': this.formatArrayCredit(productionCredits.music?.beatProducers),
            'track-beat-producer': productionCredits.music?.beatProducer,
            'track-executive-producer': productionCredits.music?.executiveProducer,
            'track-sound-engineer': productionCredits.music?.soundEngineer,
            'track-production-coordinator': productionCredits.music?.productionCoordinator,
            'track-production-supervisor': productionCredits.music?.productionSupervisor,
            'track-assistant-coordinator': productionCredits.music?.assistantCoordinator,
            'track-project-manager': productionCredits.music?.projectManager,
            'track-art-direction': productionCredits.music?.artDirection
        };

        // Artwork Credits fields
        const artworkCreditsFields = {
            'track-album-art-designer': productionCredits.artwork?.albumArtDesigner,
            'track-album-layout-designer': productionCredits.artwork?.albumLayoutDesigner,
            'track-artwork-color-designer': productionCredits.artwork?.artworkColorDesigner,
            'track-album-photography': productionCredits.artwork?.albumPhotography
        };

        // Video Production fields
        const videoProductionFields = {
            'track-video-directors': this.formatArrayCredit(productionCredits.video?.directors),
            'track-video-director': this.formatVideoCredit(productionCredits.video?.director),
            'track-video-dop': this.formatArrayCredit(productionCredits.video?.dop),
            'track-video-executive-producer': productionCredits.video?.executiveProducer,
            'track-video-executive-producers': this.formatArrayCredit(productionCredits.video?.executiveProducers),
            'track-video-project-manager': productionCredits.video?.projectManager,
            'track-video-editor': productionCredits.video?.editor,
            'track-video-editors': this.formatArrayCredit(productionCredits.video?.editors),
            'track-video-color-grading': this.formatArrayCredit(productionCredits.video?.colorGrading),
            'track-video-photography': productionCredits.video?.photography,
            'track-video-lighting': this.formatArrayCredit(productionCredits.video?.lighting),
            'track-video-production-manager': productionCredits.video?.productionManager,
            'track-video-production-coordinator': productionCredits.video?.productionCoordinator,
            'track-video-assistant-coordinator': productionCredits.video?.assistantCoordinator,
            'track-video-art-designer': productionCredits.video?.artDesigner,
            'track-video-vfx': productionCredits.video?.visualEffects
        };

        // Visualizer Credits fields
        const visualizerCreditsFields = {
            'track-visualizer-directors': productionCredits.visualizer?.directors,
            'track-visualizer-dop': productionCredits.visualizer?.dop,
            'track-visualizer-color-grading': productionCredits.visualizer?.colorGrading,
            'track-visualizer-lighting': productionCredits.visualizer?.lighting,
            'track-visualizer-photography': productionCredits.visualizer?.photography
        };

        // Update basic information fields
        this.updateFieldGroup(basicFields, ['info-track-title', 'info-track-artist', 'track-duration']);

        // Update media information and show/hide group
        const hasMediaInfo = this.updateFieldGroup(mediaFields);
        this.toggleGroup('media-info-group', hasMediaInfo);

        // Update music production and show/hide group
        const hasMusicProduction = this.updateFieldGroup(musicProductionFields);
        this.toggleGroup('music-production-group', hasMusicProduction);

        // Update artwork credits and show/hide group
        const hasArtworkCredits = this.updateFieldGroup(artworkCreditsFields);
        this.toggleGroup('artwork-credits-group', hasArtworkCredits);

        // Update video production and show/hide group
        const hasVideoProduction = this.updateFieldGroup(videoProductionFields);
        this.toggleGroup('video-production-group', hasVideoProduction);

        // Update visualizer credits and show/hide group
        const hasVisualizerCredits = this.updateFieldGroup(visualizerCreditsFields);
        this.toggleGroup('visualizer-credits-group', hasVisualizerCredits);
    },

    updateFieldGroup(fields, alwaysShowFields = []) {
        let hasVisibleField = false;

        Object.entries(fields).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value || 'N/A';
            }

            // Show/hide optional fields
            const itemElement = document.getElementById(`${id}-item`);
            const shouldShow = value && value !== 'N/A' || alwaysShowFields.includes(id);
            
            if (itemElement) {
                itemElement.style.display = shouldShow ? 'flex' : 'none';
                if (shouldShow) hasVisibleField = true;
            }
        });

        return hasVisibleField;
    },

    toggleGroup(groupId, show) {
        const group = document.getElementById(groupId);
        if (group) {
            group.style.display = show ? 'block' : 'none';
        }
    },

    formatCategory(category) {
        if (!category) return null;
        return category.replace('-', ' ')
                      .split(' ')
                      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                      .join(' ');
    },

    formatDate(dateString) {
        if (!dateString) return null;
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (error) {
            return dateString; // Return original if parsing fails
        }
    },

    formatVideoCredit(credit) {
        if (!credit) return null;
        if (Array.isArray(credit)) {
            return credit.join(', ');
        }
        return credit;
    },

    formatArrayCredit(credit) {
        if (!credit) return null;
        if (Array.isArray(credit)) {
            return credit.join(', ');
        }
        return credit;
    },

    populateRating(stats) {
        const { ratingValue, ratingVotes } = this.domCache;
        
        const rating = stats.communityRating || 0;
        const votes = stats.numberOfVotes || 0;

        // Convert rating to /10 scale if needed
        const ratingOutOf10 = rating <= 5 ? (rating * 2).toFixed(1) : rating.toFixed(1);
        
        if (ratingValue) ratingValue.textContent = ratingOutOf10;
        if (ratingVotes) ratingVotes.textContent = `(${votes} votes)`;
    },

    populateStreamingLinks(streamingLinks) {
        const { streamingLinksContainer } = this.domCache;
        if (!streamingLinksContainer) return;

        // Clear existing links
        streamingLinksContainer.innerHTML = '';

        // Create links for available platforms
        const linkElements = Object.entries(streamingLinks)
            .filter(([platform, url]) => url && PLATFORM_CONFIGS[platform]?.display)
            .map(([platform, url]) => {
                const config = PLATFORM_CONFIGS[platform];
                return this.createStreamingLink(url, platform, config);
            });

        if (linkElements.length > 0) {
            linkElements.forEach(link => streamingLinksContainer.appendChild(link));
        } else {
            streamingLinksContainer.innerHTML = `
                <div class="no-streaming-links">
                    <i class="fas fa-info-circle"></i>
                    <span>Streaming links will be available soon</span>
                </div>
            `;
        }
    },

    createStreamingLink(url, platform, config) {
        const linkElement = document.createElement('a');
        linkElement.href = url;
        linkElement.target = '_blank';
        linkElement.rel = 'noopener noreferrer';
        linkElement.className = 'streaming-link';
        linkElement.setAttribute('data-platform', platform);
        
        linkElement.innerHTML = `
            <i class="${config.icon}" style="color: ${config.color}"></i>
            <span>${config.name}</span>
        `;

        return linkElement;
    },



    setupEventListeners() {
        const { ratingHelp } = this.domCache;
        
        // Add click handler for rating help
        if (ratingHelp) {
            ratingHelp.addEventListener('click', this.handleRatingHelp);
        }
    },

    handleRatingHelp(e) {
        e.preventDefault();
        alert('Rating is calculated based on community votes. Scores range from 0.0 to 10.0, with 10.0 being the highest possible rating.');
    },

    showTrackNotFound() {
        const container = document.querySelector('.track-details-page');
        if (container) {
            container.innerHTML = `
                <div class="error-state">
                    <div class="error-icon">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <h2>Track Not Found</h2>
                    <p>The requested track could not be found.</p>
                    <button onclick="window.history.back()" class="back-btn">
                        <i class="fas fa-arrow-left"></i> Go Back
                    </button>
                </div>
            `;
        }
    },


};