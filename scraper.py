import asyncio
import aiohttp
import re
from typing import List, Optional, Dict, Any
from bs4 import BeautifulSoup
from urllib.parse import urljoin, quote
import random
import time

from models import Product

class RetailScraper:
    """Web scraper for major retail stores"""
    
    def __init__(self):
        # User agents for anti-scraping
        self.user_agents = [
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/121.0",
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:109.0) Gecko/20100101 Firefox/121.0"
        ]
        
        # Store configurations
        self.stores = {
            "lowes": {
                "name": "Lowe's",
                "base_url": "https://www.lowes.com",
                "search_url": "https://www.lowes.com/search?searchTerm={}",
                "selectors": {
                    "product_container": ".plp-grid-item, .product-item",
                    "name": ".item-description a, .product-title a, h3 a",
                    "price": ".item-price .sr-only, .product-price, .price",
                    "availability": ".availability-msg, .stock-status",
                    "link": "a"
                }
            },
            "kohls": {
                "name": "Kohl's",
                "base_url": "https://www.kohls.com",
                "search_url": "https://www.kohls.com/search.jsp?search={}",
                "selectors": {
                    "product_container": ".product_item, .products_item",
                    "name": ".prod_nameBlock a, .product-title",
                    "price": ".prod_price, .product-price, .price",
                    "availability": ".availability, .stock-info",
                    "link": ".prod_nameBlock a, a"
                }
            }
        }
    
    def get_headers(self) -> Dict[str, str]:
        """Get randomized headers for anti-scraping"""
        return {
            "User-Agent": random.choice(self.user_agents),
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.5",
            "Accept-Encoding": "gzip, deflate",
            "Connection": "keep-alive",
            "Upgrade-Insecure-Requests": "1",
        }
    
    async def fetch_page(self, session: aiohttp.ClientSession, url: str) -> Optional[str]:
        """Fetch a web page with error handling"""
        try:
            await asyncio.sleep(random.uniform(2, 5))  # Rate limiting
            timeout = aiohttp.ClientTimeout(total=10)
            async with session.get(url, headers=self.get_headers(), timeout=timeout) as response:
                if response.status == 200:
                    return await response.text()
                elif response.status == 403:
                    print(f"Access denied (403) for {url}")
                    return None
                else:
                    print(f"HTTP {response.status} for {url}")
                    return None
        except Exception as e:
            print(f"Error fetching {url}: {str(e)}")
            return None
    
    def parse_price(self, price_text: str) -> float:
        """Extract numeric price from text"""
        if not price_text:
            return 0.0
        
        # Remove currency symbols and extract numbers
        price_clean = re.sub(r'[^\d.,]', '', price_text.strip())
        price_clean = re.sub(r',', '', price_clean)
        
        try:
            return float(price_clean)
        except (ValueError, TypeError):
            return 0.0
    
    def clean_text(self, text: str) -> str:
        """Clean and normalize text"""
        if not text:
            return ""
        return re.sub(r'\s+', ' ', text.strip())
    
    async def scrape_store(self, store_key: str, query: str, session: aiohttp.ClientSession) -> List[Product]:
        """Scrape products from a specific store"""
        store_config = self.stores[store_key]
        search_url = store_config["search_url"].format(quote(query))
        
        print(f"Searching {store_config['name']} for: {query}")
        
        html = await self.fetch_page(session, search_url)
        if not html:
            print(f"Failed to fetch data from {store_config['name']} - access blocked")
            return []
        
        soup = BeautifulSoup(html, 'html.parser')
        products = []
        
        # Find product containers
        containers = soup.select(store_config["selectors"]["product_container"])
        
        for container in containers[:10]:  # Limit to first 10 results
            try:
                # Extract product name
                name_elem = container.select_one(store_config["selectors"]["name"])
                name = self.clean_text(name_elem.get_text() if name_elem else "")
                
                if not name:
                    continue
                
                # Extract price
                price_elem = container.select_one(store_config["selectors"]["price"])
                price_text = price_elem.get_text() if price_elem else ""
                price = self.parse_price(price_text)
                
                # Extract availability
                availability_elem = container.select_one(store_config["selectors"]["availability"])
                availability = self.clean_text(availability_elem.get_text() if availability_elem else "Available")
                
                # Extract product URL
                link_elem = container.select_one(store_config["selectors"]["link"])
                relative_url = link_elem.get('href') if link_elem else ""
                url = urljoin(store_config["base_url"], relative_url) if relative_url and isinstance(relative_url, str) else ""
                
                # Create product object
                product = Product(
                    name=name,
                    price=price,
                    store=store_config["name"],
                    availability=availability,
                    url=url,
                    image_url=""  # Could be extracted if needed
                )
                
                products.append(product)
                
            except Exception as e:
                print(f"Error parsing product from {store_config['name']}: {str(e)}")
                continue
        
        print(f"Found {len(products)} products from {store_config['name']}")
        return products
    
    async def search_all_stores(self, query: str, store_filter: Optional[str] = None) -> List[Product]:
        """Search all configured stores for products"""
        stores_to_search = self.stores.keys()
        
        if store_filter:
            if store_filter.lower() in self.stores:
                stores_to_search = [store_filter.lower()]
            else:
                raise ValueError(f"Unknown store: {store_filter}")
        
        all_products = []
        
        async with aiohttp.ClientSession() as session:
            tasks = []
            for store_key in stores_to_search:
                task = self.scrape_store(store_key, query, session)
                tasks.append(task)
            
            # Execute all scraping tasks concurrently
            results = await asyncio.gather(*tasks, return_exceptions=True)
            
            for result in results:
                if isinstance(result, list):
                    all_products.extend(result)
                elif isinstance(result, Exception):
                    print(f"Store scraping failed: {str(result)}")
        
        return all_products
    
    def get_store_names(self) -> List[str]:
        """Get list of store names"""
        return [config["name"] for config in self.stores.values()]
    
    def get_store_info(self) -> List[Dict[str, str]]:
        """Get detailed store information"""
        return [
            {
                "key": key,
                "name": config["name"],
                "base_url": config["base_url"]
            }
            for key, config in self.stores.items()
        ]
