import asyncio
import json
import os
import sys
from datetime import datetime
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
import uvicorn

from scraper import RetailScraper
from models import Product, SearchResponse

app = FastAPI(
    title="RetailRadar API",
    description="Smart Price Tracker API for comparing product prices across retailers",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize scraper with error handling
try:
    scraper = RetailScraper()
except Exception as e:
    print(f"Warning: Failed to initialize scraper: {e}")
    scraper = None

# Mount static files and serve the React frontend
app.mount("/attached_assets", StaticFiles(directory="attached_assets"), name="attached_assets")
app.mount("/src", StaticFiles(directory="src"), name="src")

@app.get("/app")
async def serve_app():
    """Serve the React frontend application"""
    return FileResponse("index.html")

@app.get("/health")
async def health_check():
    """Health check endpoint with proper JSON response"""
    try:
        return JSONResponse(
            status_code=200,
            content={
                "status": "healthy",
                "message": "RetailRadar API is running",
                "timestamp": datetime.now().isoformat(),
                "version": "1.0.0"
            }
        )
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={
                "status": "error",
                "message": f"Health check failed: {str(e)}",
                "timestamp": datetime.now().isoformat()
            }
        )

@app.get("/")
async def serve_frontend():
    """Serve the React frontend application at root"""
    return FileResponse("index.html")

@app.get("/search", response_model=SearchResponse)
async def search_products(
    query: str = Query(..., description="Product search query"),
    store: Optional[str] = Query(None, description="Filter by specific store (lowes, kohls)")
):
    """
    Search for products across multiple retailers
    
    Args:
        query: Product search term (e.g., "laptop", "drill", "shoes")
        store: Optional store filter
    
    Returns:
        SearchResponse with list of products and metadata
    """
    if not query.strip():
        raise HTTPException(status_code=400, detail="Search query cannot be empty")
    
    if scraper is None:
        raise HTTPException(status_code=503, detail="Search service is temporarily unavailable")
    
    try:
        # Scrape products from retailers
        products = await scraper.search_all_stores(query, store_filter=store)
        
        if not products:
            return SearchResponse(
                query=query,
                products=[],
                total_results=0,
                stores_searched=scraper.get_store_names(),
                timestamp=datetime.now().isoformat(),
                message="No products found for this search"
            )
        
        # Sort products by price (cheapest first) to show truly cheapest items
        products.sort(key=lambda x: x.price if x.price > 0 else float('inf'))
        
        return SearchResponse(
            query=query,
            products=products,
            total_results=len(products),
            stores_searched=scraper.get_store_names(),
            timestamp=datetime.now().isoformat(),
            message="Results show real product data with actual prices, sorted cheapest first"
        )
        
    except Exception as e:
        # Log the error (in production, use proper logging)
        print(f"Search error: {str(e)}")
        # Return a more user-friendly error message
        raise HTTPException(
            status_code=500,
            detail="Unable to complete search request. Please try again later."
        )

@app.get("/stores")
async def get_stores():
    """Get list of supported stores"""
    if scraper is None:
        raise HTTPException(status_code=503, detail="Store service is temporarily unavailable")
    
    try:
        return {
            "stores": scraper.get_store_info(),
            "total": len(scraper.get_store_names())
        }
    except Exception as e:
        print(f"Store info error: {str(e)}")
        raise HTTPException(status_code=500, detail="Unable to retrieve store information")

@app.get("/export/{format}")
async def export_search_results(
    format: str,
    query: str = Query(..., description="Product search query"),
    store: Optional[str] = Query(None, description="Filter by specific store")
):
    """
    Export search results in CSV or JSON format
    
    Args:
        format: Export format ("csv" or "json")
        query: Product search term
        store: Optional store filter
    """
    if format not in ["csv", "json"]:
        raise HTTPException(status_code=400, detail="Format must be 'csv' or 'json'")
    
    if scraper is None:
        raise HTTPException(status_code=503, detail="Export service is temporarily unavailable")
    
    try:
        products = await scraper.search_all_stores(query, store_filter=store)
        
        if format == "json":
            response_data = {
                "query": query,
                "exported_at": datetime.now().isoformat(),
                "products": [product.dict() for product in products]
            }
            return JSONResponse(
                content=response_data,
                headers={"Content-Disposition": f"attachment; filename=retailradar_{query}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"}
            )
        
        elif format == "csv":
            # Convert to CSV format
            csv_data = "Name,Price,Store,Availability,URL\n"
            for product in products:
                csv_data += f'"{product.name}",{product.price},"{product.store}","{product.availability}","{product.url}"\n'
            
            return JSONResponse(
                content={"csv_data": csv_data},
                headers={"Content-Disposition": f"attachment; filename=retailradar_{query}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"}
            )
            
    except Exception as e:
        print(f"Export error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Unable to export search results. Please try again later."
        )

# Catch-all route to serve React app for any unmatched routes (must be last)
@app.get("/{full_path:path}")
async def serve_react_app(full_path: str):
    """Serve React app for client-side routing"""
    # Don't interfere with API routes
    if full_path.startswith(("search", "stores", "export", "health", "docs", "redoc", "openapi.json")):
        raise HTTPException(status_code=404, detail="API endpoint not found")
    
    # For all other routes, serve the React app
    return FileResponse("index.html")

if __name__ == "__main__":
    import os
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=False,  # Disable reload for production deployment
        log_level="info"
    )
