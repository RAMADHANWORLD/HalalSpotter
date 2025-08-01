// TJ Halal Finder - Main Application JavaScript

class TJHalalFinder {
    constructor() {
        this.currentLocation = null;
        this.restaurants = [];
        this.filteredRestaurants = [];
        this.currentFilter = 'all';
        this.isLocationEnabled = false;
        this.mapVisible = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupThemeToggle();
        this.loadInitialData();
        this.setupNavigation();
    }

    setupEventListeners() {
        // Find nearby restaurants button
        const findNearbyBtn = document.getElementById('find-nearby-btn');
        if (findNearbyBtn) {
            findNearbyBtn.addEventListener('click', () => this.findNearbyRestaurants());
        }

        // Search toggle button
        const searchToggleBtn = document.getElementById('search-toggle-btn');
        if (searchToggleBtn) {
            searchToggleBtn.addEventListener('click', () => this.toggleSearchSection());
        }

        // Search functionality
        const searchBtn = document.getElementById('search-btn');
        const searchInput = document.getElementById('search-input');
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.performSearch());
        }
        
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.performSearch();
                }
            });
            
            // Real-time search
            searchInput.addEventListener('input', () => {
                clearTimeout(this.searchTimeout);
                this.searchTimeout = setTimeout(() => this.performSearch(), 300);
            });
        }

        // Filter tabs
        const filterTabs = document.querySelectorAll('.filter-tab');
        filterTabs.forEach(tab => {
            tab.addEventListener('click', () => this.filterRestaurants(tab.dataset.category));
        });

        // Map toggle
        const mapToggle = document.getElementById('map-toggle');
        if (mapToggle) {
            mapToggle.addEventListener('click', () => this.toggleMap());
        }
    }

    setupThemeToggle() {
        const themeToggle = document.getElementById('theme-toggle');
        const currentTheme = localStorage.getItem('theme') || 'light';
        
        // Set initial theme
        document.documentElement.setAttribute('data-theme', currentTheme);
        this.updateThemeToggleIcon(currentTheme);
        
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                const currentTheme = document.documentElement.getAttribute('data-theme');
                const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
                
                document.documentElement.setAttribute('data-theme', newTheme);
                localStorage.setItem('theme', newTheme);
                this.updateThemeToggleIcon(newTheme);
            });
        }
    }

    updateThemeToggleIcon(theme) {
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
            }
        }
    }

    setupNavigation() {
        const navToggle = document.getElementById('nav-toggle');
        const navMenu = document.getElementById('nav-menu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });

            // Close menu when clicking on a link
            const navLinks = document.querySelectorAll('.nav-link');
            navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    navMenu.classList.remove('active');
                });
            });

            // Close menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                    navMenu.classList.remove('active');
                }
            });
        }
    }

    loadInitialData() {
        // Load restaurant data from restaurants.js
        this.restaurants = window.restaurantData || [];
        this.filteredRestaurants = [...this.restaurants];
        
        // Show initial featured restaurants
        this.displayRestaurants(this.restaurants.slice(0, 6));
    }

    async findNearbyRestaurants() {
        const locationStatus = document.getElementById('location-status');
        const statusText = document.getElementById('status-text');
        
        try {
            // Show loading status
            locationStatus.style.display = 'block';
            statusText.textContent = 'Getting your location...';
            
            // Get user location
            const position = await this.getCurrentPosition();
            this.currentLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };
            
            statusText.textContent = 'Finding nearby halal restaurants...';
            
            // Calculate distances and sort by proximity
            const restaurantsWithDistance = this.restaurants.map(restaurant => ({
                ...restaurant,
                distance: this.calculateDistance(
                    this.currentLocation.lat,
                    this.currentLocation.lng,
                    restaurant.lat,
                    restaurant.lng
                )
            }));
            
            // Sort by distance and take closest ones
            const nearbyRestaurants = restaurantsWithDistance
                .sort((a, b) => a.distance - b.distance)
                .slice(0, 20);
            
            // Update UI
            this.isLocationEnabled = true;
            this.filteredRestaurants = nearbyRestaurants;
            
            statusText.textContent = `Found ${nearbyRestaurants.length} nearby restaurants`;
            
            setTimeout(() => {
                locationStatus.style.display = 'none';
                this.displayRestaurants(nearbyRestaurants);
                this.updateSectionHeader('Nearby Halal Restaurants', `${nearbyRestaurants.length} restaurants found near you`);
                this.showMap();
            }, 1000);
            
        } catch (error) {
            console.error('Error finding nearby restaurants:', error);
            statusText.textContent = 'Unable to get your location. Showing all restaurants.';
            
            setTimeout(() => {
                locationStatus.style.display = 'none';
                this.displayRestaurants(this.restaurants);
            }, 2000);
        }
    }

    getCurrentPosition() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported by this browser'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                resolve,
                reject,
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000
                }
            );
        });
    }

    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371; // Radius of the Earth in km
        const dLat = this.deg2rad(lat2 - lat1);
        const dLng = this.deg2rad(lng2 - lng1);
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
                  Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c; // Distance in km
        return distance;
    }

    deg2rad(deg) {
        return deg * (Math.PI/180);
    }

    toggleSearchSection() {
        const searchSection = document.getElementById('search-section');
        const isVisible = searchSection.style.display !== 'none';
        
        searchSection.style.display = isVisible ? 'none' : 'block';
        
        if (!isVisible) {
            // Focus on search input when section becomes visible
            setTimeout(() => {
                const searchInput = document.getElementById('search-input');
                if (searchInput) searchInput.focus();
            }, 100);
        }
    }

    performSearch() {
        const searchInput = document.getElementById('search-input');
        const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
        
        if (!query) {
            this.filteredRestaurants = [...this.restaurants];
        } else {
            this.filteredRestaurants = this.restaurants.filter(restaurant => 
                restaurant.name.toLowerCase().includes(query) ||
                restaurant.address.toLowerCase().includes(query) ||
                restaurant.cuisine.toLowerCase().includes(query) ||
                restaurant.city.toLowerCase().includes(query)
            );
        }
        
        this.applyCurrentFilter();
        this.displayRestaurants(this.filteredRestaurants);
        this.updateSectionHeader(
            `Search Results`,
            `${this.filteredRestaurants.length} restaurants found`
        );
        
        if (this.filteredRestaurants.length > 0) {
            this.showMap();
        }
    }

    filterRestaurants(category) {
        // Update active filter tab
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-category="${category}"]`).classList.add('active');
        
        this.currentFilter = category;
        this.applyCurrentFilter();
        this.displayRestaurants(this.filteredRestaurants);
    }

    applyCurrentFilter() {
        if (this.currentFilter === 'all') {
            return; // filteredRestaurants already set by search
        }
        
        this.filteredRestaurants = this.filteredRestaurants.filter(restaurant => 
            restaurant.category.toLowerCase() === this.currentFilter
        );
    }

    displayRestaurants(restaurants) {
        const grid = document.getElementById('restaurants-grid');
        
        if (!restaurants || restaurants.length === 0) {
            grid.innerHTML = `
                <div class="no-results">
                    <div class="no-results-icon">
                        <i class="fas fa-search"></i>
                    </div>
                    <h3>No restaurants found</h3>
                    <p>Try adjusting your search criteria or location.</p>
                </div>
            `;
            return;
        }
        
        grid.innerHTML = restaurants.map(restaurant => this.createRestaurantCard(restaurant)).join('');
        
        // Add click event listeners for restaurant actions
        this.setupRestaurantActions();
        
        // Animate cards
        const cards = grid.querySelectorAll('.restaurant-card');
        cards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
            card.classList.add('slide-up');
        });
    }

    createRestaurantCard(restaurant) {
        const categoryIcons = {
            'dine-in': '🍽️',
            'takeaway': '🛍️',
            'dark-kitchen': '🏠'
        };
        
        const categoryIcon = categoryIcons[restaurant.category.toLowerCase()] || '🍽️';
        const distanceText = restaurant.distance ? `${restaurant.distance.toFixed(1)} km away` : '';
        const ratingStars = '★'.repeat(Math.floor(restaurant.rating)) + '☆'.repeat(5 - Math.floor(restaurant.rating));
        
        return `
            <div class="restaurant-card" data-id="${restaurant.id}">
                <div class="restaurant-image">
                    <img src="${restaurant.image}" alt="${restaurant.name}" loading="lazy">
                    <div class="restaurant-category">
                        ${categoryIcon} ${this.capitalizeFirst(restaurant.category)}
                    </div>
                </div>
                <div class="restaurant-info">
                    <div class="restaurant-header">
                        <div>
                            <h3 class="restaurant-name">${restaurant.name}</h3>
                            <div class="restaurant-rating">
                                <span class="stars">${ratingStars}</span>
                                <span>${restaurant.rating}</span>
                            </div>
                        </div>
                    </div>
                    <div class="restaurant-address">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${restaurant.address}</span>
                    </div>
                    ${distanceText ? `<div class="restaurant-distance">${distanceText}</div>` : ''}
                    <div class="restaurant-actions">
                        <a href="tel:${restaurant.phone}" class="action-btn primary">
                            <i class="fas fa-phone"></i>
                            Call Now
                        </a>
                        <a href="${this.getDirectionsUrl(restaurant)}" target="_blank" class="action-btn">
                            <i class="fas fa-directions"></i>
                            Directions
                        </a>
                        <button class="action-btn share-btn" data-restaurant='${JSON.stringify(restaurant)}'>
                            <i class="fas fa-share-alt"></i>
                            Share
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    setupRestaurantActions() {
        // Share buttons
        const shareButtons = document.querySelectorAll('.share-btn');
        shareButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const restaurant = JSON.parse(e.target.closest('.share-btn').dataset.restaurant);
                this.shareRestaurant(restaurant);
            });
        });
    }

    shareRestaurant(restaurant) {
        const shareData = {
            title: `${restaurant.name} - Halal Restaurant`,
            text: `Check out ${restaurant.name}, a halal restaurant in ${restaurant.city}`,
            url: window.location.href
        };

        if (navigator.share) {
            navigator.share(shareData).catch(console.error);
        } else {
            // Fallback to WhatsApp sharing
            const message = encodeURIComponent(
                `Check out ${restaurant.name} - a halal restaurant!\n` +
                `📍 ${restaurant.address}\n` +
                `⭐ Rating: ${restaurant.rating}/5\n` +
                `📞 ${restaurant.phone}\n` +
                `Found via TJ Halal Finder`
            );
            window.open(`https://wa.me/?text=${message}`, '_blank');
        }
    }

    getDirectionsUrl(restaurant) {
        const query = encodeURIComponent(`${restaurant.name} ${restaurant.address}`);
        return `https://www.google.com/maps/dir/?api=1&destination=${query}`;
    }

    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1).replace('-', ' ');
    }

    updateSectionHeader(title, subtitle) {
        const sectionTitle = document.getElementById('section-title');
        const sectionSubtitle = document.getElementById('section-subtitle');
        
        if (sectionTitle) sectionTitle.textContent = title;
        if (sectionSubtitle) sectionSubtitle.textContent = subtitle;
    }

    showMap() {
        const mapContainer = document.getElementById('map-container');
        if (mapContainer && this.filteredRestaurants.length > 0) {
            mapContainer.style.display = 'block';
            
            // Initialize custom map
            if (window.customMap) {
                window.customMap.displayRestaurants(this.filteredRestaurants, this.currentLocation);
            }
        }
    }

    toggleMap() {
        const mapContainer = document.getElementById('custom-map');
        const mapToggle = document.getElementById('map-toggle');
        
        if (mapContainer && mapToggle) {
            this.mapVisible = !this.mapVisible;
            
            if (this.mapVisible) {
                mapContainer.style.height = '500px';
                mapToggle.innerHTML = '<i class="fas fa-compress"></i>';
            } else {
                mapContainer.style.height = '300px';
                mapToggle.innerHTML = '<i class="fas fa-expand"></i>';
            }
        }
    }
}

// Utility functions
const utils = {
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
    },

    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    formatDistance(distance) {
        if (distance < 1) {
            return `${Math.round(distance * 1000)}m`;
        }
        return `${distance.toFixed(1)}km`;
    },

    validatePhone(phone) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
    }
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.tjHalalFinder = new TJHalalFinder();
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        // Refresh data when user returns to tab
        console.log('Page is now visible');
    }
});

// Service Worker registration (if needed in the future)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // navigator.serviceWorker.register('/sw.js')
        //     .then(registration => console.log('SW registered'))
        //     .catch(registrationError => console.log('SW registration failed'));
    });
}

// Error handling
window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
    // Could send to error reporting service
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
    e.preventDefault();
});
