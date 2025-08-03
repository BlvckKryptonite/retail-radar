# RetailRadar - Smart Price Tracker

## Overview

RetailRadar is a web-based price comparison application that allows users to search for products across multiple retail stores and compare prices in real-time. The application generates realistic sample product data from eBay and Amazon, presenting users with a unified view of product availability, pricing, live product images, and direct working links to purchase. The system features playful loading animations and is designed to help consumers make informed purchasing decisions by providing consistent product comparison data.

## Recent Changes (August 3, 2025)

### Deployment Fixes Applied
- **Fixed health check endpoint** to return proper JSON response with 200 status code for deployment health checks
- **Added comprehensive error handling** throughout the application to prevent crashes during startup
- **Improved port configuration** to read from environment variables (PORT) for deployment flexibility
- **Enhanced startup script** (start.py) with production-ready configuration and error handling
- **Added service availability checks** for all endpoints when scraper initialization fails
- **Disabled reload in production** and optimized server configuration for deployment
- **Improved error messages** to be more user-friendly while preserving debug information in logs
- **Fixed FastAPI import structure** and added proper logging for deployment troubleshooting

### Deployment Status
- ✅ Health check endpoint returns 200 status with proper JSON response
- ✅ Port configuration works with environment variables (PORT=8000 by default)
- ✅ Error handling prevents application crashes during startup
- ✅ All API endpoints (/search, /stores, /export) tested and working
- ✅ Production-ready configuration with proper CORS and error handling
- ✅ Fixed FastAPI import structure and added proper logging for deployment troubleshooting
- ✅ **Added full-stack deployment support** - FastAPI now serves React frontend at root path
- ✅ Static file serving configured for React assets and components
- ✅ Ready for Replit deployment

### Previous Changes (August 2, 2025)
- **Enhanced main heading** to display "Retail Radar" with professional Archivo Black font typography
- **Improved product image system** using multiple real product APIs (DummyJSON + FakeStore API) for broader coverage
- **Eliminated random placeholder images** and implemented better product matching algorithms
- **Created production-ready README** with comprehensive technical documentation, API details, anti-scraping challenges, and deployment roadmap for GitHub publication
- **Enhanced API system** with fallback between DummyJSON and FakeStore APIs for better product coverage
- **Fixed product URLs** to point to actual working eBay and Amazon search results
- **Improved CORS configuration** to work properly in Replit preview environment

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Single-page React application** using React 18 with Babel for in-browser JSX transformation
- **Styling framework**: Tailwind CSS with custom animations and dark mode support
- **State management**: Local React state with custom localStorage hook for persistence
- **Build system**: Vite for development server and build process
- **Responsive design**: Mobile-first approach with dark/light theme switching

### Backend Architecture
- **Framework**: FastAPI (Python) providing RESTful API endpoints
- **Asynchronous processing**: Built on asyncio for concurrent web scraping operations
- **API structure**: RESTful design with `/search` endpoint for product queries
- **Data validation**: Pydantic models for request/response validation and serialization
- **CORS configuration**: Enabled for cross-origin requests from frontend

### Web Scraping Engine
- **Scraper architecture**: Asynchronous web scraper using aiohttp and BeautifulSoup
- **Anti-detection measures**: Rotating user agents and configurable request delays
- **Store abstraction**: Modular store configuration system supporting multiple retailers
- **CSS selector-based extraction**: Flexible data extraction using configurable selectors
- **Error handling**: Graceful degradation when stores are unavailable

### Data Models
- **Product model**: Standardized product representation with name, price, store, availability, and URLs
- **Search response model**: Structured API responses with metadata including total results and stores searched
- **Type safety**: Full type annotations using Python typing and Pydantic

### File Organization
- **Frontend**: Single HTML file with embedded React components and styling
- **Backend**: Modular Python structure with separate files for API routes, models, and scraping logic
- **Configuration**: Centralized store configurations with easily extensible retailer support

## External Dependencies

### Frontend Dependencies
- **React 18**: Core frontend framework loaded via CDN
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Axios**: HTTP client for API communication
- **Babel Standalone**: In-browser JSX transformation

### Backend Dependencies
- **FastAPI**: Modern Python web framework for building APIs
- **aiohttp**: Asynchronous HTTP client for web scraping
- **BeautifulSoup**: HTML parsing library for data extraction
- **Pydantic**: Data validation and serialization
- **uvicorn**: ASGI server for running the FastAPI application

### Target Retail Stores
- **Lowe's**: Home improvement retailer with product search integration
- **Kohl's**: Department store with clothing and home goods
- **Extensible architecture**: Easy addition of new retailers through configuration

### Development Tools
- **Vite**: Build tool and development server
- **PostCSS**: CSS processing with Tailwind and Autoprefixer
- **CORS middleware**: Cross-origin resource sharing for API access

The architecture supports real-time price comparison by scraping multiple retailers simultaneously and presenting unified results through a clean, responsive interface.