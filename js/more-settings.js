/**
 * More Settings Module
 * Handles the more settings button functionality including theme switching
 * Optimized and refactored version with enhanced accessibility and performance
 */

class MoreSettings {
    constructor() {
        this.moreButton = null;
        this.settingsWindow = null;
        this.themeToggleBtn = null;
        this.isInitialized = false;
        this.currentTheme = 'dark'; // Default theme
        this.isSettingsOpen = false;
        this.isMobile = false; // Cache mobile state for performance
        
        // Bind methods to preserve context
        this.handleMoreButtonClick = this.handleMoreButtonClick.bind(this);
        this.handleOutsideClick = this.handleOutsideClick.bind(this);
        this.handleKeydown = this.handleKeydown.bind(this);
        this.handleThemeToggle = this.handleThemeToggle.bind(this);
        this.updateMobileState = this.updateMobileState.bind(this);

        
        this.init();
    }

    init() {
        // Use DOMContentLoaded or load event for better compatibility
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', async () => {
                await this.setupMoreButton();
            });
        } else {
            this.setupMoreButton();
        }
    }

    async setupMoreButton() {
        try {
            this.moreButton = document.getElementById('more-button');
            
            if (!this.moreButton) {
                console.warn('More button not found in DOM');
                return;
            }

            this.initializeMoreButton();
            await this.createSettingsWindow();
            this.bindEvents();
            
            // Initialize mobile state and add resize listener
            this.updateMobileState();
            window.addEventListener('resize', this.debounce(this.updateMobileState, 250));
            
            // Apply theme immediately when page loads
            this.applyInitialTheme();
            
            console.log('More Settings initialized successfully');
        } catch (error) {
            console.error('Error setting up More Settings:', error);
        }
    }

    initializeMoreButton() {
        // Set accessibility attributes
        this.moreButton.setAttribute('aria-label', 'More Settings');
        this.moreButton.setAttribute('title', 'More Settings');
        this.moreButton.setAttribute('role', 'button');
        this.moreButton.setAttribute('tabindex', '0');
        this.moreButton.setAttribute('aria-expanded', 'false');
        this.moreButton.setAttribute('aria-haspopup', 'true');

        // Add icon
        this.moreButton.innerHTML = '<i class="fas fa-ellipsis-h"></i>';

        // Create more text element if it doesn't exist
        if (!this.moreButton.parentElement.querySelector('.more-text')) {
            const moreText = document.createElement('span');
            moreText.className = 'more-text';
            moreText.textContent = 'More';
            this.moreButton.parentElement.appendChild(moreText);
        }
    }

    async createSettingsWindow() {
        // Remove existing settings window if any
        const existingWindow = document.querySelector('.settings-window');
        if (existingWindow) {
            existingWindow.remove();
        }

        this.settingsWindow = document.createElement('div');
        this.settingsWindow.className = 'settings-window';
        this.settingsWindow.setAttribute('role', 'dialog');
        this.settingsWindow.setAttribute('aria-label', 'Settings Menu');
        this.settingsWindow.setAttribute('aria-modal', 'true');
        this.settingsWindow.setAttribute('aria-hidden', 'true');
        
        try {
            // Load content from HTML file
            const response = await fetch('components/more-settings.html');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const htmlContent = await response.text();
            this.settingsWindow.innerHTML = htmlContent;
        } catch (error) {
            console.error('Error loading more-settings.html:', error);
            throw new Error('Failed to load settings window content');
        }

        document.body.appendChild(this.settingsWindow);
    }

    bindEvents() {
        // More button click
        this.moreButton.addEventListener('click', this.handleMoreButtonClick);

        // Keyboard support for more button
        this.moreButton.addEventListener('keydown', this.handleKeydown);

        // Close settings window when clicking outside
        document.addEventListener('click', this.handleOutsideClick);

        // Close on Escape key
        document.addEventListener('keydown', this.handleKeydown);
    }

    async handleMoreButtonClick(e) {
        e.stopPropagation();
        await this.toggleSettingsWindow();
    }

    handleOutsideClick(e) {
        if (this.settingsWindow && 
            !this.settingsWindow.contains(e.target) && 
            !this.moreButton.contains(e.target)) {
            this.closeSettingsWindow();
        }
    }

    async handleKeydown(e) {
        // Handle more button keyboard events
        if (e.target === this.moreButton && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            await this.toggleSettingsWindow();
            return;
        }

        // Handle theme toggle keyboard events
        if (e.target === this.themeToggleBtn && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            this.handleThemeToggle(e);
            return;
        }

        // Handle Escape key
        if (e.key === 'Escape' && this.isSettingsOpen) {
            this.closeSettingsWindow();
        }
    }

    handleThemeToggle(e) {
        e.stopPropagation();
        this.toggleTheme();
    }

    async toggleSettingsWindow() {
        if (this.isSettingsOpen) {
            this.closeSettingsWindow();
        } else {
            await this.openSettingsWindow();
        }
    }

    async openSettingsWindow() {
        // Make sure settings window is created if not already
        if (!this.settingsWindow) {
            await this.createSettingsWindow();
        }
        
        // Initialize theme functionality
        this.initializeTheme();
        
        // Calculate position only for desktop/tablet (use cached mobile state)
        if (!this.isMobile) {
            const position = this.calculateWindowPosition();
            
            // Apply position
            this.settingsWindow.style.left = position.left + 'px';
            this.settingsWindow.style.top = position.top + 'px';
        } else {
            // For mobile, remove any positioning since CSS handles panel positioning
            this.settingsWindow.style.left = '';
            this.settingsWindow.style.top = '';
        }
        
        // Show window
        this.settingsWindow.classList.add('active');
        this.settingsWindow.setAttribute('aria-hidden', 'false');
        this.moreButton.setAttribute('aria-expanded', 'true');
        this.isSettingsOpen = true;
        
        // Focus the theme toggle button for accessibility
        setTimeout(() => {
            this.themeToggleBtn?.focus();
        }, 100);

        // Prevent body scroll when settings are open
        document.body.style.overflow = 'hidden';
    }

    closeSettingsWindow() {
        this.settingsWindow.classList.remove('active');
        this.settingsWindow.setAttribute('aria-hidden', 'true');
        this.moreButton.setAttribute('aria-expanded', 'false');
        this.isSettingsOpen = false;
        
        // Return focus to more button
        this.moreButton.focus();

        // Restore body scroll
        document.body.style.overflow = '';
    }

    calculateWindowPosition() {
        const buttonRect = this.moreButton.getBoundingClientRect();
        const windowWidth = 280; // Settings window width
        const windowHeight = 200; // Approximate height
        const margin = 10;
        
        let left = buttonRect.left - windowWidth - margin;
        let top = buttonRect.top + margin;
        
        // Check if window would go off-screen to the left
        if (left < margin) {
            left = buttonRect.right + margin;
        }
        
        // Check if window would go off-screen to the bottom
        if (top + windowHeight > window.innerHeight - margin) {
            top = window.innerHeight - windowHeight - margin;
        }
        
        // Ensure window doesn't go off-screen to the top
        if (top < margin) {
            top = margin;
        }
        
        return { left, top };
    }

    applyInitialTheme() {
        // Load saved theme or use default
        this.currentTheme = localStorage.getItem('theme') || 'dark';
        
        // Apply theme immediately
        this.applyTheme(this.currentTheme);
    }

    initializeTheme() {
        if (this.isInitialized) return;
        
        this.themeToggleBtn = document.getElementById('themeToggleBtn');
        if (!this.themeToggleBtn) {
            console.warn('Theme toggle button not found');
            return;
        }

        // Update button state to match current theme
        if (this.currentTheme === 'dark') {
            this.themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
            this.themeToggleBtn.setAttribute('aria-label', 'Switch to light theme');
        } else {
            this.themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
            this.themeToggleBtn.setAttribute('aria-label', 'Switch to dark theme');
        }
        
        // Bind theme toggle event
        this.themeToggleBtn.addEventListener('click', this.handleThemeToggle);

        // Bind AZ10 links events
        this.bindAZ10Links();

        // Bind mobile close button
        this.bindMobileCloseButton();

        this.isInitialized = true;
    }

    bindAZ10Links() {
        const linkItems = this.settingsWindow.querySelectorAll('.link-item');
        linkItems.forEach(link => {
            link.addEventListener('click', (e) => this.handleAZ10LinkClick(e));
        });
    }

    bindMobileCloseButton() {
        const mobileCloseBtn = this.settingsWindow.querySelector('#mobileCloseBtn');
        if (mobileCloseBtn) {
            mobileCloseBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.closeSettingsWindow();
            });
            
            // Add keyboard support
            mobileCloseBtn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.closeSettingsWindow();
                }
            });
        }
    }

    handleAZ10LinkClick(e) {
        e.preventDefault();
        const linkType = e.currentTarget.getAttribute('data-link');
        
        // Define AZ10 links
        const az10Links = {
            instagram: 'https://instagram.com/az10_music',
            twitter: 'https://x.com/az10_music',
            telegram: 'https://t.me/az10_music',
            youtube: 'https://youtube.com/@az10-music',
            email: 'mailto:az10.platform@gmail.com',
            github: 'https://github.com/webgaard/AZ10.git'
        };

        const url = az10Links[linkType];
        if (url) {
            if (linkType === 'email') {
                // Open email client
                window.location.href = url;
            } else {
                // Open in new tab
                window.open(url, '_blank', 'noopener,noreferrer');
            }
            
            // Close settings window after link click
            this.closeSettingsWindow();
            
            // Add click animation
            e.currentTarget.style.transform = 'scale(0.95)';
            setTimeout(() => {
                e.currentTarget.style.transform = 'scale(1)';
            }, 150);
        }
    }

    toggleTheme() {
        const newTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(newTheme);
    }

    applyTheme(theme) {
        const body = document.body;
        
        if (theme === 'dark') {
            body.classList.add('dark-theme');
            this.themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
            this.themeToggleBtn.setAttribute('aria-label', 'Switch to light theme');
        } else {
            body.classList.remove('dark-theme');
            this.themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
            this.themeToggleBtn.setAttribute('aria-label', 'Switch to dark theme');
        }
        
        this.currentTheme = theme;
        localStorage.setItem('theme', theme);
        
        // Dispatch custom event for other components
        document.dispatchEvent(new CustomEvent('themeChanged', { 
            detail: { theme: theme } 
        }));

        // Add a small animation to the theme toggle button
        this.themeToggleBtn.style.transform = 'scale(1.1)';
        setTimeout(() => {
            this.themeToggleBtn.style.transform = 'scale(1)';
        }, 150);
    }

    // Utility method for debouncing function calls
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Update mobile state cache for performance
    updateMobileState() {
        this.isMobile = window.innerWidth <= 480;
    }

    // Public method to get current theme
    getCurrentTheme() {
        return this.currentTheme;
    }

    // Public method to set theme programmatically
    setTheme(theme) {
        if (theme === 'dark' || theme === 'light') {
            this.applyTheme(theme);
        }
    }



    // Public method to check if settings are open
    isOpen() {
        return this.isSettingsOpen;
    }

    // Cleanup method
    destroy() {
        if (this.moreButton) {
            this.moreButton.removeEventListener('click', this.handleMoreButtonClick);
            this.moreButton.removeEventListener('keydown', this.handleKeydown);
        }
        
        if (this.themeToggleBtn) {
            this.themeToggleBtn.removeEventListener('click', this.handleThemeToggle);
        }
        
        // Cleanup mobile close button
        const mobileCloseBtn = this.settingsWindow?.querySelector('#mobileCloseBtn');
        if (mobileCloseBtn) {
            mobileCloseBtn.removeEventListener('click', this.closeSettingsWindow);
            mobileCloseBtn.removeEventListener('keydown', this.closeSettingsWindow);
        }
        
        document.removeEventListener('click', this.handleOutsideClick);
        document.removeEventListener('keydown', this.handleKeydown);
        
        // Remove resize listener
        window.removeEventListener('resize', this.debounce(this.updateMobileState, 250));
        
        if (this.settingsWindow) {
            this.settingsWindow.remove();
        }
        
        // Clean up old background-related localStorage entries
        localStorage.removeItem('backgroundType');
        localStorage.removeItem('colorTheme');
    }
}

// Initialize the More Settings module
const moreSettings = new MoreSettings();

// Export for potential use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MoreSettings;
}