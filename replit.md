# TJ Halal Finder

## Overview

TJ Halal Finder is a web-based restaurant directory platform designed to help Muslim users discover verified halal restaurants in their area. The application provides a comprehensive search experience with location-based services, restaurant categorization, and detailed restaurant information including contact details, specialties, and operating hours. The platform emphasizes user experience with features like geolocation-based search, multiple restaurant categories (dine-in, takeaway, dark kitchen), and responsive design optimized for both desktop and mobile users.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application follows a traditional multi-page web architecture using vanilla HTML, CSS, and JavaScript without any frontend frameworks. Each page serves a specific purpose with consistent navigation and styling across the platform.

**Page Structure:**
- `index.html` - Main landing page with search functionality
- `about.html` - Company information and mission
- `add-restaurant.html` - Restaurant submission form
- `contact.html` - Contact form with reCAPTCHA integration
- `privacy.html` - Privacy policy page
- `terms.html` - Terms of service page

**Styling System:**
- CSS custom properties (CSS variables) for consistent theming
- Support for both light and dark modes
- Responsive design using mobile-first approach
- Inter font family for modern typography
- Font Awesome for consistent iconography

**JavaScript Architecture:**
- Modular class-based structure with `TJHalalFinder` main application class
- Separate modules for map functionality (`CustomMap`) and restaurant data
- Event-driven architecture for user interactions
- Custom map implementation to avoid external API dependencies

### Data Storage Strategy
The application currently uses client-side JavaScript arrays for restaurant data storage, with all restaurant information hardcoded in `js/restaurants.js`. This approach provides fast loading times and eliminates database dependencies but limits scalability for dynamic content management.

**Restaurant Data Structure:**
- Comprehensive restaurant objects with ID, location, contact info, categories, ratings, and specialties
- Geographic coordinates for location-based features
- Support for multiple cuisine types and price ranges

### Location Services Integration
The platform integrates browser-based geolocation services to provide location-aware functionality without requiring external mapping APIs. The custom map implementation provides visual restaurant locations while maintaining independence from third-party services.

### SEO and Analytics Integration
Each page includes comprehensive SEO optimization with meta tags, Open Graph properties, and structured data preparation. Google Analytics integration is prepared with placeholder measurement IDs for future implementation.

## External Dependencies

### Third-Party Services
- **Google Fonts**: Inter font family for typography
- **Font Awesome CDN**: Icon library for consistent UI elements
- **Google reCAPTCHA**: Form validation and spam protection on contact page
- **Google Analytics**: Web analytics tracking (configured but requires activation)

### Browser APIs
- **Geolocation API**: For detecting user location
- **Local Storage**: For storing user preferences and theme settings

### Content Delivery
- **Pixabay Images**: External image hosting for restaurant photos and promotional content
- **Google Tag Manager**: Analytics and tracking implementation

The architecture prioritizes performance, SEO compliance, and user experience while maintaining simplicity and avoiding complex backend dependencies. The modular JavaScript structure allows for easy feature expansion and maintenance.