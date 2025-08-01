// Custom Map Implementation for TJ Halal Finder
// This creates an interactive map-like interface without requiring Google Maps API

class CustomMap {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.restaurants = [];
        this.userLocation = null;
        this.selectedRestaurant = null;
        this.zoom = 1;
        this.centerLat = 40.7128;
        this.centerLng = -74.0060;
        
        this.init();
    }

    init() {
        if (!this.container) return;
        
        this.createMapInterface();
        this.setupEventListeners();
    }

    createMapInterface() {
        this.container.innerHTML = `
            <div class="custom-map-interface">
                <div class="map-controls">
                    <button class="map-control-btn zoom-in" title="Zoom In">
                        <i class="fas fa-plus"></i>
                    </button>
                    <button class="map-control-btn zoom-out" title="Zoom Out">
                        <i class="fas fa-minus"></i>
                    </button>
                    <button class="map-control-btn reset-view" title="Reset View">
                        <i class="fas fa-home"></i>
                    </button>
                    <button class="map-control-btn fullscreen" title="Toggle Fullscreen">
                        <i class="fas fa-expand"></i>
                    </button>
                </div>
                
                <div class="map-legend">
                    <div class="legend-item">
                        <span class="legend-marker user-marker">📍</span>
                        <span>Your Location</span>
                    </div>
                    <div class="legend-item">
                        <span class="legend-marker restaurant-marker">🍽️</span>
                        <span>Restaurants</span>
                    </div>
                </div>
                
                <div class="map-canvas" id="map-canvas">
                    <div class="map-grid"></div>
                    <div class="map-markers"></div>
                    <div class="map-info-panel" id="map-info-panel" style="display: none;"></div>
                </div>
                
                <div class="map-status">
                    <div class="coordinates" id="coordinates">
                        Lat: ${this.centerLat.toFixed(4)}, Lng: ${this.centerLng.toFixed(4)}
                    </div>
                    <div class="restaurant-count" id="restaurant-count">
                        0 restaurants shown
                    </div>
                </div>
            </div>
        `;

        this.mapCanvas = this.container.querySelector('#map-canvas');
        this.markersContainer = this.container.querySelector('.map-markers');
        this.infoPanel = this.container.querySelector('#map-info-panel');
        this.coordinatesDisplay = this.container.querySelector('#coordinates');
        this.restaurantCountDisplay = this.container.querySelector('#restaurant-count');
    }

    setupEventListeners() {
        // Zoom controls
        const zoomInBtn = this.container.querySelector('.zoom-in');
        const zoomOutBtn = this.container.querySelector('.zoom-out');
        const resetBtn = this.container.querySelector('.reset-view');
        const fullscreenBtn = this.container.querySelector('.fullscreen');

        if (zoomInBtn) zoomInBtn.addEventListener('click', () => this.zoomIn());
        if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => this.zoomOut());
        if (resetBtn) resetBtn.addEventListener('click', () => this.resetView());
        if (fullscreenBtn) fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());

        // Map canvas interactions
        if (this.mapCanvas) {
            this.mapCanvas.addEventListener('click', (e) => this.handleMapClick(e));
            this.mapCanvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    displayRestaurants(restaurants, userLocation = null) {
        this.restaurants = restaurants;
        this.userLocation = userLocation;
        
        if (userLocation) {
            this.centerLat = userLocation.lat;
            this.centerLng = userLocation.lng;
        } else if (restaurants.length > 0) {
            // Center on first restaurant
            this.centerLat = restaurants[0].lat;
            this.centerLng = restaurants[0].lng;
        }

        this.updateMapView();
        this.placeMarkers();
        this.updateStatus();
    }

    updateMapView() {
        // Update coordinates display
        if (this.coordinatesDisplay) {
            this.coordinatesDisplay.textContent = 
                `Lat: ${this.centerLat.toFixed(4)}, Lng: ${this.centerLng.toFixed(4)} | Zoom: ${this.zoom}x`;
        }

        // Update map canvas styling based on zoom
        if (this.mapCanvas) {
            this.mapCanvas.style.transform = `scale(${this.zoom})`;
            this.mapCanvas.style.transformOrigin = 'center';
        }
    }

    placeMarkers() {
        if (!this.markersContainer) return;

        this.markersContainer.innerHTML = '';

        // Place user location marker if available
        if (this.userLocation) {
            const userMarker = this.createUserMarker(this.userLocation);
            this.markersContainer.appendChild(userMarker);
        }

        // Place restaurant markers
        this.restaurants.forEach((restaurant, index) => {
            const marker = this.createRestaurantMarker(restaurant, index);
            this.markersContainer.appendChild(marker);
        });
    }

    createUserMarker(location) {
        const marker = document.createElement('div');
        marker.className = 'map-marker user-location-marker';
        marker.innerHTML = `
            <div class="marker-icon">📍</div>
            <div class="marker-label">Your Location</div>
        `;
        
        const position = this.calculateMarkerPosition(location.lat, location.lng);
        marker.style.left = position.x + 'px';
        marker.style.top = position.y + 'px';
        
        return marker;
    }

    createRestaurantMarker(restaurant, index) {
        const marker = document.createElement('div');
        marker.className = 'map-marker restaurant-marker';
        marker.dataset.restaurantId = restaurant.id;
        
        const categoryIcons = {
            'dine-in': '🍽️',
            'takeaway': '🛍️',
            'dark-kitchen': '🏠'
        };
        
        const icon = categoryIcons[restaurant.category.toLowerCase()] || '🍽️';
        
        marker.innerHTML = `
            <div class="marker-icon">${icon}</div>
            <div class="marker-label">${restaurant.name}</div>
            <div class="marker-badge">${restaurant.rating}⭐</div>
        `;
        
        const position = this.calculateMarkerPosition(restaurant.lat, restaurant.lng);
        marker.style.left = position.x + 'px';
        marker.style.top = position.y + 'px';
        marker.style.animationDelay = `${index * 0.1}s`;
        
        // Add click event
        marker.addEventListener('click', () => this.selectRestaurant(restaurant));
        
        return marker;
    }

    calculateMarkerPosition(lat, lng) {
        // Simple coordinate to pixel conversion
        // This is a simplified version - in a real app, you'd use proper map projection
        const mapWidth = 600;
        const mapHeight = 400;
        
        // Calculate relative position based on bounds
        const latRange = this.getLatitudeBounds();
        const lngRange = this.getLongitudeBounds();
        
        const x = ((lng - lngRange.min) / (lngRange.max - lngRange.min)) * mapWidth;
        const y = ((latRange.max - lat) / (latRange.max - latRange.min)) * mapHeight;
        
        return { x: Math.max(0, Math.min(mapWidth - 50, x)), y: Math.max(0, Math.min(mapHeight - 50, y)) };
    }

    getLatitudeBounds() {
        if (this.restaurants.length === 0) {
            return { min: this.centerLat - 0.1, max: this.centerLat + 0.1 };
        }
        
        const lats = this.restaurants.map(r => r.lat);
        if (this.userLocation) lats.push(this.userLocation.lat);
        
        const min = Math.min(...lats);
        const max = Math.max(...lats);
        const padding = (max - min) * 0.1 || 0.05;
        
        return { min: min - padding, max: max + padding };
    }

    getLongitudeBounds() {
        if (this.restaurants.length === 0) {
            return { min: this.centerLng - 0.1, max: this.centerLng + 0.1 };
        }
        
        const lngs = this.restaurants.map(r => r.lng);
        if (this.userLocation) lngs.push(this.userLocation.lng);
        
        const min = Math.min(...lngs);
        const max = Math.max(...lngs);
        const padding = (max - min) * 0.1 || 0.05;
        
        return { min: min - padding, max: max + padding };
    }

    selectRestaurant(restaurant) {
        this.selectedRestaurant = restaurant;
        
        // Highlight selected marker
        const markers = this.markersContainer.querySelectorAll('.restaurant-marker');
        markers.forEach(marker => {
            marker.classList.remove('selected');
            if (marker.dataset.restaurantId == restaurant.id) {
                marker.classList.add('selected');
            }
        });
        
        // Show info panel
        this.showInfoPanel(restaurant);
        
        // Center on restaurant
        this.centerLat = restaurant.lat;
        this.centerLng = restaurant.lng;
        this.updateMapView();
        this.placeMarkers();
    }

    showInfoPanel(restaurant) {
        if (!this.infoPanel) return;
        
        const categoryIcons = {
            'dine-in': '🍽️',
            'takeaway': '🛍️',
            'dark-kitchen': '🏠'
        };
        
        const icon = categoryIcons[restaurant.category.toLowerCase()] || '🍽️';
        const distanceText = restaurant.distance ? `${restaurant.distance.toFixed(1)} km away` : '';
        
        this.infoPanel.innerHTML = `
            <div class="info-panel-header">
                <h3>${icon} ${restaurant.name}</h3>
                <button class="close-info-panel" onclick="this.parentElement.parentElement.style.display='none'">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="info-panel-content">
                <div class="restaurant-rating">
                    ${'★'.repeat(Math.floor(restaurant.rating))}${'☆'.repeat(5 - Math.floor(restaurant.rating))}
                    <span class="rating-number">${restaurant.rating}</span>
                </div>
                <p class="restaurant-address">
                    <i class="fas fa-map-marker-alt"></i>
                    ${restaurant.address}
                </p>
                <p class="restaurant-cuisine">
                    <i class="fas fa-utensils"></i>
                    ${restaurant.cuisine} • ${this.capitalizeFirst(restaurant.category)}
                </p>
                ${distanceText ? `<p class="restaurant-distance"><i class="fas fa-route"></i> ${distanceText}</p>` : ''}
                <div class="info-panel-actions">
                    <a href="tel:${restaurant.phone}" class="info-action-btn primary">
                        <i class="fas fa-phone"></i> Call
                    </a>
                    <a href="${this.getDirectionsUrl(restaurant)}" target="_blank" class="info-action-btn">
                        <i class="fas fa-directions"></i> Directions
                    </a>
                </div>
            </div>
        `;
        
        this.infoPanel.style.display = 'block';
    }

    getDirectionsUrl(restaurant) {
        const query = encodeURIComponent(`${restaurant.name} ${restaurant.address}`);
        return `https://www.google.com/maps/dir/?api=1&destination=${query}`;
    }

    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1).replace('-', ' ');
    }

    zoomIn() {
        this.zoom = Math.min(this.zoom * 1.5, 5);
        this.updateMapView();
        this.placeMarkers();
    }

    zoomOut() {
        this.zoom = Math.max(this.zoom / 1.5, 0.5);
        this.updateMapView();
        this.placeMarkers();
    }

    resetView() {
        this.zoom = 1;
        
        if (this.userLocation) {
            this.centerLat = this.userLocation.lat;
            this.centerLng = this.userLocation.lng;
        } else if (this.restaurants.length > 0) {
            this.centerLat = this.restaurants[0].lat;
            this.centerLng = this.restaurants[0].lng;
        }
        
        this.updateMapView();
        this.placeMarkers();
        
        // Hide info panel
        if (this.infoPanel) {
            this.infoPanel.style.display = 'none';
        }
        
        // Remove marker selection
        const markers = this.markersContainer.querySelectorAll('.restaurant-marker');
        markers.forEach(marker => marker.classList.remove('selected'));
    }

    toggleFullscreen() {
        const mapContainer = this.container.closest('#map-container');
        if (mapContainer) {
            mapContainer.classList.toggle('fullscreen-map');
            
            const fullscreenBtn = this.container.querySelector('.fullscreen i');
            if (fullscreenBtn) {
                const isFullscreen = mapContainer.classList.contains('fullscreen-map');
                fullscreenBtn.className = isFullscreen ? 'fas fa-compress' : 'fas fa-expand';
            }
        }
    }

    handleMapClick(e) {
        const rect = this.mapCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Hide info panel if clicking on empty space
        const clickedMarker = e.target.closest('.map-marker');
        if (!clickedMarker && this.infoPanel) {
            this.infoPanel.style.display = 'none';
            
            // Remove marker selection
            const markers = this.markersContainer.querySelectorAll('.restaurant-marker');
            markers.forEach(marker => marker.classList.remove('selected'));
        }
    }

    handleMouseMove(e) {
        // Could add hover effects here
    }

    handleKeyboard(e) {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        
        switch(e.key) {
            case '+':
            case '=':
                e.preventDefault();
                this.zoomIn();
                break;
            case '-':
                e.preventDefault();
                this.zoomOut();
                break;
            case 'r':
            case 'R':
                e.preventDefault();
                this.resetView();
                break;
            case 'f':
            case 'F':
                if (e.ctrlKey || e.metaKey) return; // Don't interfere with browser's find
                e.preventDefault();
                this.toggleFullscreen();
                break;
        }
    }

    updateStatus() {
        if (this.restaurantCountDisplay) {
            const count = this.restaurants.length;
            this.restaurantCountDisplay.textContent = 
                `${count} restaurant${count !== 1 ? 's' : ''} shown`;
        }
    }
}

// Add CSS styles for the custom map
const mapStyles = `
<style>
.custom-map-interface {
    position: relative;
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
    border-radius: 12px;
    overflow: hidden;
}

.map-controls {
    position: absolute;
    top: 10px;
    right: 10px;
    display: flex;
    flex-direction: column;
    gap: 5px;
    z-index: 10;
}

.map-control-btn {
    width: 40px;
    height: 40px;
    background: var(--background-primary);
    border: 1px solid var(--border-color);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    color: var(--text-primary);
    transition: all 0.2s ease;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.map-control-btn:hover {
    background: var(--primary-color);
    color: #000;
    transform: translateY(-1px);
    box-shadow: 0 4px 8px rgba(0,0,0,0.15);
}

.map-legend {
    position: absolute;
    top: 10px;
    left: 10px;
    background: var(--background-primary);
    padding: 10px;
    border-radius: 8px;
    border: 1px solid var(--border-color);
    z-index: 10;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.legend-item {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 5px;
    font-size: 14px;
    color: var(--text-secondary);
}

.legend-item:last-child {
    margin-bottom: 0;
}

.legend-marker {
    font-size: 16px;
}

.map-canvas {
    width: 100%;
    height: 100%;
    position: relative;
    overflow: hidden;
    cursor: grab;
    background-image: 
        radial-gradient(circle at 20% 80%, rgba(0, 230, 118, 0.1) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(0, 188, 212, 0.1) 0%, transparent 50%);
}

.map-canvas:active {
    cursor: grabbing;
}

.map-grid {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0.1;
    background-image: 
        linear-gradient(var(--border-color) 1px, transparent 1px),
        linear-gradient(90deg, var(--border-color) 1px, transparent 1px);
    background-size: 50px 50px;
}

.map-markers {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
}

.map-marker {
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: center;
    cursor: pointer;
    animation: markerDrop 0.6s ease-out;
    transition: all 0.3s ease;
    z-index: 5;
}

.map-marker:hover {
    transform: translateY(-5px) scale(1.1);
    z-index: 6;
}

.map-marker.selected {
    z-index: 7;
    animation: markerBounce 0.6s ease-out;
}

.marker-icon {
    font-size: 24px;
    background: var(--background-primary);
    border: 3px solid var(--primary-color);
    border-radius: 50%;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}

.user-location-marker .marker-icon {
    border-color: #ff4444;
    background: #ff4444;
    color: white;
}

.marker-label {
    background: var(--background-primary);
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 600;
    color: var(--text-primary);
    margin-top: 5px;
    border: 1px solid var(--border-color);
    box-shadow: 0 2px 6px rgba(0,0,0,0.1);
    white-space: nowrap;
    max-width: 120px;
    overflow: hidden;
    text-overflow: ellipsis;
}

.marker-badge {
    position: absolute;
    top: -5px;
    right: -5px;
    background: var(--primary-color);
    color: #000;
    font-size: 10px;
    font-weight: bold;
    padding: 2px 6px;
    border-radius: 10px;
    border: 2px solid var(--background-primary);
}

.map-info-panel {
    position: absolute;
    bottom: 10px;
    left: 10px;
    right: 10px;
    background: var(--background-primary);
    border-radius: 12px;
    border: 1px solid var(--border-color);
    box-shadow: 0 8px 32px rgba(0,0,0,0.15);
    z-index: 15;
    max-width: 400px;
    margin: 0 auto;
}

.info-panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px;
    border-bottom: 1px solid var(--border-color);
}

.info-panel-header h3 {
    margin: 0;
    color: var(--text-primary);
    font-size: 18px;
}

.close-info-panel {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--text-light);
    font-size: 16px;
    padding: 5px;
    border-radius: 50%;
    transition: all 0.2s ease;
}

.close-info-panel:hover {
    color: var(--text-primary);
    background: var(--background-secondary);
}

.info-panel-content {
    padding: 15px;
}

.restaurant-rating {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
    color: var(--primary-color);
}

.rating-number {
    font-weight: 600;
    color: var(--text-primary);
}

.info-panel-content p {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 8px 0;
    color: var(--text-secondary);
    font-size: 14px;
}

.info-panel-actions {
    display: flex;
    gap: 10px;
    margin-top: 15px;
}

.info-action-btn {
    flex: 1;
    padding: 10px;
    border: 2px solid var(--border-color);
    border-radius: 8px;
    background: var(--background-primary);
    color: var(--text-primary);
    text-decoration: none;
    font-size: 14px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition: all 0.2s ease;
}

.info-action-btn:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
}

.info-action-btn.primary {
    background: var(--primary-color);
    border-color: var(--primary-color);
    color: #000;
}

.info-action-btn.primary:hover {
    background: #00c853;
}

.map-status {
    position: absolute;
    bottom: 10px;
    right: 10px;
    display: flex;
    flex-direction: column;
    gap: 5px;
    z-index: 10;
}

.coordinates,
.restaurant-count {
    background: var(--background-primary);
    padding: 6px 10px;
    border-radius: 15px;
    font-size: 12px;
    color: var(--text-secondary);
    border: 1px solid var(--border-color);
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

#map-container.fullscreen-map {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1000;
    background: var(--background-primary);
    margin: 0;
    border-radius: 0;
}

#map-container.fullscreen-map .custom-map {
    height: 100vh;
}

@keyframes markerDrop {
    0% {
        transform: translateY(-50px);
        opacity: 0;
    }
    60% {
        transform: translateY(5px);
        opacity: 1;
    }
    100% {
        transform: translateY(0);
        opacity: 1;
    }
}

@keyframes markerBounce {
    0%, 100% {
        transform: translateY(0) scale(1);
    }
    50% {
        transform: translateY(-10px) scale(1.1);
    }
}

/* Mobile Responsiveness */
@media (max-width: 768px) {
    .map-legend {
        position: static;
        margin: 10px;
        margin-bottom: 0;
    }
    
    .map-controls {
        top: 5px;
        right: 5px;
    }
    
    .map-control-btn {
        width: 35px;
        height: 35px;
    }
    
    .map-info-panel {
        left: 5px;
        right: 5px;
        bottom: 5px;
    }
    
    .map-status {
        position: static;
        padding: 10px;
        flex-direction: row;
        justify-content: space-between;
    }
    
    .marker-label {
        font-size: 10px;
        max-width: 80px;
    }
    
    .info-panel-actions {
        flex-direction: column;
    }
}
</style>
`;

// Inject styles
if (!document.querySelector('#custom-map-styles')) {
    const styleElement = document.createElement('div');
    styleElement.id = 'custom-map-styles';
    styleElement.innerHTML = mapStyles;
    document.head.appendChild(styleElement);
}

// Initialize the custom map when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.customMap = new CustomMap('custom-map');
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CustomMap;
}
