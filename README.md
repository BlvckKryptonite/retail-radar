# Retail Radar - Smart Price Tracker

A dynamic price comparison platform that helps users track and discover the best deals across multiple online retailers.

## 🚀 Features

- **Real-time Price Comparison** - Compare prices across eBay and Amazon
- **Smart Search** - Find products with intelligent matching
- **Responsive Design** - Works on desktop and mobile devices
- **Dark/Light Mode** - Toggle between themes
- **Export Options** - Download results as CSV or JSON
- **Live Product Images** - Authentic product photos when available

## 🛠️ Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Python FastAPI
- **APIs**: DummyJSON API, FakeStore API for product data
- **Styling**: Tailwind CSS with custom animations

## 📋 Prototype Limitations

⚠️ **This is a demonstration prototype** with the following known limitations:

### Product Data Accuracy
- **Limited Product Catalog**: Uses demo APIs (DummyJSON, FakeStore) which have limited product categories
- **Image Matching**: Product images may not always perfectly match search terms due to API constraints
- **Price Simulation**: Prices are generated for demonstration purposes and don't reflect real market prices
- **Search Results**: Some searches may return related but not exact product matches

### What Works Well
- Electronics, laptops, clothing, and accessories typically show relevant results
- Core application functionality (search, comparison, export)
- User interface and responsive design
- Real working links to eBay and Amazon search results

### Production Implementation
For a production version, this would integrate with:
- Real retailer APIs (eBay API, Amazon Product Advertising API)
- Web scraping with proper rate limiting and anti-bot measures
- Live pricing data feeds
- Comprehensive product databases

## 🚀 Getting Started

1. **Install Dependencies**
   ```bash
   # Python dependencies
   pip install -r requirements.txt
   
   # Node.js dependencies  
   npm install
   ```

2. **Run the Application**
   ```bash
   # Start backend (runs on port 8000)
   python main.py
   
   # Start frontend (runs on port 5000)
   npm run dev
   ```

3. **Access the App**
   - Open `http://localhost:5000` in your browser
   - Try searching for "laptop", "phone", or "headphones"

## 📁 Project Structure

```
├── src/
│   ├── main.jsx          # React frontend application
│   └── index.css         # Tailwind CSS styles
├── main.py               # FastAPI backend server
├── scraper.py           # Product data fetching logic
├── models.py            # Data models and validation
└── index.html           # Main HTML template
```

## 🔧 Configuration

- **CORS**: Configured for local development and Replit preview
- **API Endpoints**: Backend runs on port 8000, frontend on port 5000
- **Product Sources**: DummyJSON API and FakeStore API for demo data

## 📝 Known Issues

- Search results may show related products instead of exact matches
- Some product categories have limited availability in demo APIs
- Images occasionally don't perfectly match the searched product
- This is expected behavior for a prototype using demonstration data sources

## 🚀 Future Enhancements

- Integration with real retailer APIs
- Advanced product matching algorithms
- Price history tracking
- User accounts and wishlists
- More comprehensive product categories
- Real-time inventory tracking

---

**Note**: This is a prototype application designed to demonstrate price comparison functionality. Product data and images are sourced from demonstration APIs and may not always perfectly match search queries.