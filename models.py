from typing import List, Optional
from pydantic import BaseModel, HttpUrl

class Product(BaseModel):
    """Product model for price comparison"""
    name: str
    price: float
    store: str
    availability: str
    url: str
    image_url: Optional[str] = ""
    
    class Config:
        json_encoders = {
            HttpUrl: str
        }

class SearchResponse(BaseModel):
    """Response model for product search"""
    query: str
    products: List[Product]
    total_results: int
    stores_searched: List[str]
    timestamp: str
    message: Optional[str] = None
