import asyncio
import json
from datetime import datetime
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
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

# Initialize scraper
scraper = RetailScraper()

@app.get("/")
async def root():
    """Health check endpoint"""
    return {"message": "RetailRadar API is running", "timestamp": datetime.now().isoformat()}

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
        raise HTTPException(
            status_code=500,
            detail=f"Failed to search products: {str(e)}"
        )

@app.get("/stores")
async def get_stores():
    """Get list of supported stores"""
    return {
        "stores": scraper.get_store_info(),
        "total": len(scraper.get_store_names())
    }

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
        raise HTTPException(
            status_code=500,
            detail=f"Failed to export results: {str(e)}"
        )

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
