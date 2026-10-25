document.addEventListener('DOMContentLoaded', function() {
  // Load main menu header
  fetch('components/main-menu.html')
    .then(response => response.text())
    .then(data => {
      const mainMenuContainer = document.createElement('div');
      mainMenuContainer.id = 'main-menu-container';
      mainMenuContainer.innerHTML = data;
      document.body.insertBefore(mainMenuContainer, document.body.firstChild);
      
      // Menu components loaded
      console.log('Menu components loaded successfully');
    })
    .then(() => {
      // Initialize main navigation after all components are loaded
      initializeMainNav();
      
      // Try initializing mobile nav immediately, then retry if needed
      const mobileInitSuccess = initializeMobileNav();
      if (!mobileInitSuccess) {
        // Retry mobile nav initialization after a short delay
        setTimeout(() => {
          console.log('Retrying mobile navigation initialization...');
          initializeMobileNav();
        }, 200);
      }
      
      // Ensure functions are available globally immediately
      window.updateMainNav = updateMainNav;
      window.updateMobileNav = updateMobileNav;
      window.updateSubMenuNav = updateSubMenuNav;
      
      console.log('Menu navigation initialized');
    })
    .catch(error => console.error('Error loading menu components:', error));
});

// Function to initialize main navigation
function initializeMainNav() {
  const mainNavLinks = document.querySelectorAll('#main-menu-container .main-nav a');
  console.log(`Found ${mainNavLinks.length} main navigation items`);
  
  if (mainNavLinks.length === 0) {
    console.warn('No main navigation items found. Menu may not be loaded yet.');
    return;
  }
  
  mainNavLinks.forEach((link, index) => {
    console.log(`Initializing main nav item ${index + 1}:`, link.getAttribute('href'));
    
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const section = this.getAttribute('href').substring(1);
      console.log('Main nav clicked:', section);
      
      // Update main nav active state
      updateMainNav(section);
      
      // Update mobile nav active state too
      updateMobileNav(section);
      
      // Load content for the section
      if (window.loadContent) {
        window.loadContent(section, '');
      } else {
        console.warn('loadContent function not available');
      }
      
      window.location.hash = `#${section}`;
    });
  });
}

// Function to initialize mobile navigation
function initializeMobileNav() {
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-item');
  console.log(`Found ${mobileNavLinks.length} mobile navigation items`);
  
  if (mobileNavLinks.length === 0) {
    console.warn('No mobile navigation items found. Menu may not be loaded yet.');
    return false;
  }
  
  mobileNavLinks.forEach((link, index) => {
    console.log(`Initializing mobile nav item ${index + 1}:`, link.getAttribute('data-section'));
    
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const section = this.getAttribute('data-section');
      console.log('Mobile nav clicked:', section);
      
      // Update mobile nav active state
      updateMobileNav(section);
      
      // Update main nav active state too
      updateMainNav(section);
      
      // Load content for the section
      if (window.loadContent) {
        window.loadContent(section, '');
      } else {
        console.warn('loadContent function not available');
      }
      
      window.location.hash = `#${section}`;
    });
    
    // Add touch event support for better mobile responsiveness
    link.addEventListener('touchstart', function() {
      this.style.transform = 'scale(0.95)';
    });
    
    link.addEventListener('touchend', function() {
      this.style.transform = 'scale(1)';
    });
  });
  
  return true; // Successfully initialized
}

// Function to update main navigation active state
function updateMainNav(section) {
  const mainNavLinks = document.querySelectorAll('#main-menu-container .main-nav a');
  mainNavLinks.forEach(link => {
    if (link.getAttribute('href') === `#${section}`) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Function to update mobile navigation active state
function updateMobileNav(section) {
  console.log('Updating mobile nav for section:', section);
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-item');
  mobileNavLinks.forEach(link => {
    if (link.getAttribute('data-section') === section) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Placeholder function for loadSubMenu (currently not implemented)
window.loadSubMenu = function(section) {
  console.log(`Loading submenu for section: ${section}`);
  // This can be implemented later if submenus are needed
}

// Placeholder function for updateSubMenuNav (currently not implemented)
function updateSubMenuNav(subsection) {
  console.log(`Updating submenu nav for subsection: ${subsection}`);
  // This can be implemented later if submenus are needed
}

// Export functions for external use - set in initialization above
// Functions are made available globally during menu initialization 