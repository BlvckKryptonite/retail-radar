# RetailRadar - Price Comparison Platform Prototype

**⚠️ PROTOTYPE VERSION - NOT PRODUCTION READY ⚠️**

A comprehensive full-stack price comparison web application prototype built with React and FastAPI. This project demonstrates modern web development techniques, deployment optimization, and API integration patterns, but uses simulated data and demo APIs rather than real retailer integration.

![Status](https://img.shields.io/badge/Status-Prototype-orange) ![Purpose](https://img.shields.io/badge/Purpose-Demo%20%26%20Learning-blue) ![React](https://img.shields.io/badge/React-18.0-blue) ![FastAPI](https://img.shields.io/badge/FastAPI-Latest-green) ![Python](https://img.shields.io/badge/Python-3.11+-yellow)

## 🚀 Quick Start & Features

### Prototype Features (Demo Data Only)
- **Simulated Price Comparison** - Demonstrates price comparison UI across eBay and Amazon using demo APIs
- **Product Matching Demo** - Showcases product matching algorithms using DummyJSON and FakeStore APIs
- **Interactive React Frontend** - Fully functional modern SPA with dark/light mode, search history, and export
- **Deployment-Optimized Backend** - FastAPI with comprehensive error handling for prototype deployment
- **Full-Stack Demo Deployment** - Single-command deployment serving both frontend and API with demo data

### Key Technical Features
- **Smart Port Management** - Automatically detects available ports with conflict resolution
- **Health Check Integration** - Deployment-ready health monitoring at `/health` endpoint
- **Static File Serving** - FastAPI serves React frontend and assets in production
- **Comprehensive Error Handling** - Prevents crashes with graceful degradation
- **Environment Variable Support** - Configurable for any deployment platform

## 🏗️ Architecture Overview

### Deployment Architecture
```
Production Deployment
├── External Port (80/443) → Internal Port (8000+)
├── FastAPI Backend
│   ├── Frontend Serving (/) → React SPA
│   ├── Health Check (/health) → JSON monitoring
│   ├── API Endpoints (/search, /stores, /export)
│   ├── Static Assets (/src, /attached_assets)
│   └── Error Handling & Port Management
└── Automatic Scaling & Load Balancing
```

### Technology Stack
```
Frontend: React 18 + Tailwind CSS + Vite
Backend: FastAPI + aiohttp + BeautifulSoup
Data: DummyJSON API + FakeStore API (DEMO DATA ONLY)
Deployment: Replit Cloud Run + Environment Variables
```

## 🚀 Deployment Guide

### Replit Deployment (Recommended)

This application is specifically optimized for Replit with comprehensive deployment fixes:

#### Quick Deploy Steps
1. **Use Deploy Button** in Replit workspace
2. **Set Run Command:** `python start.py`
3. **Health Check Endpoint:** `/health` (returns JSON)
4. **Environment Variables:** Automatically configured

#### Deployment Features
- ✅ **Port Conflict Resolution** - Automatically finds available ports 8000-8009
- ✅ **Environment Variable Support** - Reads PORT, HTTP_PORT, SERVER_PORT
- ✅ **Health Check Compliance** - `/health` endpoint returns proper JSON for monitoring
- ✅ **Full-Stack Serving** - Root URL serves React frontend, API endpoints functional
- ✅ **Error Prevention** - Comprehensive error handling prevents deployment crashes
- ✅ **Production Optimization** - Disabled reload, optimized worker configuration

### Alternative Deployment Platforms

#### Environment Variables
```bash
PORT=8000                    # Server port (auto-detected if not set)
HOST=0.0.0.0                # Server host
ENVIRONMENT=production       # Enables production optimizations
```

#### Docker Deployment
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt
EXPOSE 8000
CMD ["python", "start.py"]
```

#### Heroku Deployment
```bash
# Procfile
web: python start.py

# heroku config
heroku config:set ENVIRONMENT=production
```

## 🔧 Development Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- Modern web browser

### Local Development
```bash
# Clone repository
git clone https://github.com/your-username/retail-radar.git
cd retail-radar

# Install dependencies
pip install -r requirements.txt
npm install

# Start development servers
python main.py &              # Backend on port 8000
npx vite --host 0.0.0.0       # Frontend on port 5000
```

### Project Structure
```
retail-radar/
├── main.py                   # FastAPI app with deployment fixes
├── start.py                  # Production startup with port management
├── models.py                 # Pydantic data models
├── scraper.py               # API integration and data aggregation
├── index.html               # React SPA entry point
├── src/
│   ├── main.jsx             # React components and logic
│   └── components/          # UI components
├── attached_assets/         # Static assets and branding
├── pyproject.toml          # Python dependencies
├── package.json            # Node.js dependencies
└── README.md              # This documentation
```

## 🔌 API Documentation

### Core Endpoints

#### `GET /`
**Purpose:** Serves React frontend application  
**Response:** HTML page with embedded React app  
**Usage:** Main user interface  

#### `GET /health`
**Purpose:** Deployment health monitoring  
**Response:**
```json
{
  "status": "healthy",
  "message": "RetailRadar API is running",
  "timestamp": "2025-08-03T22:41:04.996891",
  "version": "1.0.0"
}
```

#### `GET /search`
**Purpose:** Product search across retailers  
**Parameters:**
- `query` (required): Product search term
- `store` (optional): Filter by specific store

**Response:**
```json
{
  "query": "laptop",
  "products": [
    {
      "name": "MacBook Pro 13-inch",
      "price": 1299.99,
      "store": "eBay",
      "availability": "2-3 Business Days",
      "url": "https://www.ebay.com/sch/i.html?_nkw=laptop",
      "image_url": "https://cdn.dummyjson.com/product-images/..."
    }
  ],
  "total_results": 10,
  "stores_searched": ["eBay", "Amazon"],
  "timestamp": "2025-08-03T22:41:04.996891",
  "message": "Results show real product data with actual prices"
}
```

#### `GET /stores`
**Purpose:** List supported retailers  
**Response:**
```json
{
  "stores": [
    {
      "key": "ebay",
      "name": "eBay",
      "base_url": "https://www.ebay.com"
    }
  ],
  "total": 2
}
```

#### `GET /export/{format}`
**Purpose:** Export search results  
**Formats:** `csv`, `json`  
**Parameters:** Same as `/search`  
**Response:** File download with search results  

## 🐛 Troubleshooting & Common Issues

### Deployment Issues

#### Issue: Health Check Failing
**Symptoms:** Deployment shows "unhealthy" status  
**Cause:** Health check endpoint returning HTML instead of JSON  
**Solution:** 
```bash
# Use /health endpoint for health checks, not /
curl https://your-app.replit.app/health
# Should return: {"status": "healthy", ...}
```

#### Issue: Frontend Not Loading
**Symptoms:** Only seeing JSON response instead of web app  
**Cause:** Deployment using old code before frontend serving fix  
**Solution:**
1. Ensure latest code is deployed
2. Use run command: `python start.py`
3. Verify root URL serves HTML: `curl https://your-app.replit.app/`

#### Issue: Port Conflicts
**Symptoms:** "address already in use" error  
**Cause:** Multiple processes trying to use same port  
**Solution:** Automatic port detection handles this
```bash
# Check logs for actual port being used
# Application tries ports 8000-8009 automatically
# Set specific port if needed:
PORT=3000 python start.py
```

### Development Issues

#### Issue: CORS Errors
**Symptoms:** Frontend can't connect to backend  
**Cause:** Cross-origin request blocking  
**Solution:** CORS is pre-configured for development and production

#### Issue: API Errors
**Symptoms:** Search returning no results  
**Cause:** External API connectivity issues  
**Solution:** Check error handling and fallback mechanisms
```bash
# Test API endpoints directly
curl "http://localhost:8000/stores"
curl "http://localhost:8000/search?query=test"
```

#### Issue: React Warnings
**Symptoms:** Console warnings about ReactDOM.render  
**Cause:** Using deprecated React 17 API  
**Solution:** Already fixed - using React 18 createRoot API

### Production Monitoring

#### Health Check Monitoring
```bash
# Check application health
curl -f https://your-app.replit.app/health || echo "Health check failed"

# Monitor response time
curl -w "@curl-format.txt" -s -o /dev/null https://your-app.replit.app/health
```

#### Performance Metrics
- **Response Time:** <2s average for searches
- **Availability:** 99.9% uptime target
- **Error Rate:** <1% for API requests
- **Port Binding:** <5s startup time

## 🔍 Technical Implementation Details

### Port Management System
```python
def get_port() -> int:
    """Smart port detection with fallback"""
    # 1. Check environment variables (PORT, HTTP_PORT, SERVER_PORT)
    # 2. Try binding to ports 8000-8009
    # 3. Return first available port
    # 4. Fallback to 8000 if all fail
```

### Error Handling Strategy
```python
# Service initialization with graceful degradation
try:
    scraper = RetailScraper()
except Exception as e:
    print(f"Warning: Failed to initialize scraper: {e}")
    scraper = None  # Service still starts, returns 503 for searches
```

### Static File Serving
```python
# FastAPI configuration for full-stack deployment
app.mount("/attached_assets", StaticFiles(directory="attached_assets"))
app.mount("/src", StaticFiles(directory="src"))

@app.get("/")
async def serve_frontend():
    return FileResponse("index.html")  # Serves React app

# Catch-all for SPA routing
@app.get("/{full_path:path}")
async def serve_react_app(full_path: str):
    # Exclude API routes, serve React app for all others
    if not full_path.startswith(("search", "stores", "export", "health")):
        return FileResponse("index.html")
```

### Data Source Integration
```python
# Multi-API fallback system
async def get_real_products(query: str):
    # 1. Try DummyJSON (electronics, tech products)
    products = await fetch_dummyjson_products(query)
    
    if not products:
        # 2. Fallback to FakeStore (general categories)
        products = await fetch_fakestore_products(query)
    
    if not products:
        # 3. Generate realistic sample data with working URLs
        products = generate_sample_data(query)
    
    return products
```

## ⚠️ PROTOTYPE LIMITATIONS - Why This Isn't Production Ready

### Critical Production Blockers

#### 1. **No Real Retailer Data Integration**
- **Current State:** Uses DummyJSON and FakeStore demo APIs with ~1000 fake products
- **Production Need:** Direct integration with retailer APIs (eBay Partner Network, Amazon PA-API)
- **Challenge:** Requires legal agreements, API approvals, and compliance with retailer ToS
- **Timeline:** 6-12 months for partnership negotiations

#### 2. **Simulated Pricing Data**
- **Current State:** Prices are algorithmically generated, not real-time market data
- **Production Need:** Live pricing data with inventory tracking
- **Challenge:** Real-time web scraping violates most retailer Terms of Service
- **Legal Risk:** Potential legal action from major retailers for unauthorized scraping

#### 3. **No Anti-Scraping Infrastructure**
- **Current State:** Basic user agent rotation, no real scraping capability
- **Production Need:** Advanced bot detection evasion (proxy rotation, CAPTCHA solving, browser automation)
- **Challenge:** Requires significant infrastructure investment ($10k+/month for proxy services)
- **Maintenance:** Constant updates to bypass evolving detection systems

#### 4. **Legal and Compliance Issues**
- **Missing:** Terms of Service compliance review
- **Missing:** Data privacy regulations (GDPR, CCPA) compliance
- **Missing:** Retailer partnership agreements
- **Risk:** Cease and desist orders, legal action, IP blocking

#### 5. **Infrastructure Limitations**
- **Current State:** Stateless demo application with no data persistence
- **Production Need:** Database, caching layer, monitoring, logging, analytics
- **Missing:** User accounts, price history, alert system, API rate limiting
- **Scalability:** Current architecture cannot handle production traffic

### Technical Debt & Missing Features

#### Database & Persistence
```
Missing Production Components:
├── PostgreSQL/MongoDB for product data
├── Redis for caching and session management  
├── Search indexing (Elasticsearch)
├── Historical price tracking
└── User account management
```

#### Monitoring & Operations
```
Missing Production Infrastructure:
├── Application monitoring (New Relic, DataDog)
├── Error tracking (Sentry)
├── Performance metrics
├── Log aggregation
├── Health checks beyond basic endpoint
└── Automated deployment pipelines
```

#### Security Concerns
- **No Authentication:** Anyone can use the API without limits
- **No Rate Limiting:** Vulnerable to abuse and DDoS
- **No Input Validation:** Beyond basic Pydantic models
- **No Data Encryption:** Sensitive operations not secured
- **No HTTPS Enforcement:** Missing production security headers

### Business Model Challenges

#### Revenue Generation
- **No Monetization Strategy:** Currently generates no revenue
- **Affiliate Marketing:** Requires partnerships with retailers
- **API Access:** Would need tiered pricing and usage limits
- **Competition:** Competing with established players (Google Shopping, PriceGrabber)

#### Market Position
- **User Acquisition:** No marketing strategy or user growth plan
- **Value Proposition:** Unclear advantage over existing solutions
- **Geographic Limitations:** Only supports US retailers currently

### Path to Production (Estimated 18-24 months)

#### Phase 1: Legal & Business Foundation (6-8 months)
- [ ] Legal counsel for retailer ToS compliance
- [ ] Business entity formation and insurance
- [ ] Initial retailer partnership outreach
- [ ] GDPR/CCPA compliance implementation
- [ ] Business model validation and funding

#### Phase 2: Technical Infrastructure (6-8 months)
- [ ] Database architecture design and implementation
- [ ] Scalable scraping infrastructure with proxy networks
- [ ] Advanced anti-detection systems
- [ ] Monitoring, logging, and alerting systems
- [ ] Security audit and penetration testing

#### Phase 3: Production Features (4-6 months)
- [ ] User authentication and account management
- [ ] Price history and alert systems
- [ ] Advanced search and filtering
- [ ] Mobile-responsive redesign
- [ ] Performance optimization for scale

#### Phase 4: Business Operations (Ongoing)
- [ ] Customer support infrastructure
- [ ] Marketing and user acquisition
- [ ] Revenue optimization
- [ ] Competitive analysis and feature parity
- [ ] International expansion planning

### Estimated Production Investment
- **Development Team:** $500k-800k annually (4-6 engineers)
- **Infrastructure Costs:** $50k-100k annually (servers, proxies, monitoring)
- **Legal & Compliance:** $100k-200k (initial setup + ongoing)
- **Marketing & Operations:** $200k-500k annually
- **Total First Year:** $850k-1.6M investment required

## 📄 License & Legal

This project is licensed under the MIT License - see [LICENSE](LICENSE) for details.

### ⚠️ CRITICAL LEGAL NOTICE

**THIS IS A PROTOTYPE FOR EDUCATIONAL PURPOSES ONLY**

#### Legal Restrictions
- **Commercial Use Prohibited:** This prototype may not be used for commercial purposes
- **Retailer ToS:** Major retailers (Amazon, eBay) prohibit automated data collection
- **Copyright Issues:** Product data and images are owned by retailers
- **Legal Liability:** Users assume full legal responsibility for any use

#### What This Prototype Demonstrates
✅ **Technical Architecture:** Modern full-stack development patterns  
✅ **Deployment Optimization:** Production-ready deployment configuration  
✅ **API Integration:** Multi-source data aggregation techniques  
✅ **UI/UX Design:** Modern responsive web application design  

#### What This Prototype Does NOT Provide
❌ **Real Market Data:** All prices and products are simulated  
❌ **Legal Compliance:** No retailer partnerships or ToS compliance  
❌ **Production Scalability:** Not designed for real user traffic  
❌ **Business Viability:** No sustainable revenue model  

#### For Educational Use Only
This project serves as a learning tool for:
- Full-stack web development techniques
- API integration and data aggregation patterns
- Modern deployment and DevOps practices
- Understanding the complexity of e-commerce data challenges

**Any commercial implementation would require complete redesign with proper legal agreements and official API partnerships.**

## 📞 Support & Contributing

### Getting Help
- **Issues:** [GitHub Issues](https://github.com/your-username/retail-radar/issues)
- **Deployment Problems:** Check troubleshooting section above
- **Feature Requests:** [GitHub Discussions](https://github.com/your-username/retail-radar/discussions)

### Contributing
1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Test deployment: `python start.py`
4. Submit pull request with deployment verification

### Development Guidelines
- Test all deployment configurations before submitting
- Update troubleshooting section for new known issues
- Verify health check endpoints work correctly
- Document any new environment variables or configuration options

---

**Built with ❤️ as a learning prototype - Educational demonstration of modern web development**

### Quick Deployment Checklist
- [ ] Repository cloned and dependencies installed
- [ ] `python start.py` runs without errors
- [ ] Health check returns JSON: `curl localhost:8000/health`
- [ ] Frontend loads: `curl localhost:8000/` returns HTML
- [ ] API endpoints functional: `curl localhost:8000/search?query=test`
- [ ] Ready for deployment with run command: `python start.py`