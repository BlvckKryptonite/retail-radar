const { useState, useEffect } = React;

// Import components (simulated for standalone HTML)
const App = () => {
    const [darkMode, setDarkMode] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sortBy, setSortBy] = useState('relevance');
    const [filterStore, setFilterStore] = useState('all');
    const [recentSearches, setRecentSearches] = useLocalStorage('recentSearches', []);
    const [error, setError] = useState('');

    // API base URL - use relative URL for Replit environment
    const API_BASE = window.location.hostname === 'localhost' 
        ? 'http://localhost:8000' 
        : 'https://' + window.location.hostname.replace('-5000', '-8000');

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [darkMode]);

    const handleSearch = async (query) => {
        if (!query.trim()) return;
        
        setLoading(true);
        setError('');
        setProducts([]);
        
        try {
            console.log('Searching for:', query);
            const response = await axios.get(`${API_BASE}/search`, {
                params: { 
                    query: query.trim(),
                    ...(filterStore !== 'all' && { store: filterStore })
                }
            });
            
            console.log('Search response:', response.data);
            const products = response.data.products || [];
            setProducts(products);
            
            // Show backend message if no products found
            if (products.length === 0 && response.data.message) {
                setError(response.data.message);
            } else if (products.length === 0) {
                setError('No products found for this search term.');
            }
            
            // Add to recent searches
            const newSearch = {
                query: query.trim(),
                timestamp: new Date().toISOString(),
                resultCount: response.data.products?.length || 0
            };
            
            const updatedSearches = [newSearch, ...recentSearches.filter(s => s.query !== query.trim())].slice(0, 5);
            setRecentSearches(updatedSearches);
            
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to search products. Please try again.');
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = async (format) => {
        if (!searchQuery.trim() || products.length === 0) return;
        
        try {
            const response = await axios.get(`${API_BASE}/export/${format}`, {
                params: { 
                    query: searchQuery.trim(),
                    ...(filterStore !== 'all' && { store: filterStore })
                }
            });
            
            if (format === 'csv') {
                const blob = new Blob([response.data.csv_data], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `retailradar_${searchQuery}_${new Date().toISOString().slice(0,10)}.csv`;
                a.click();
                window.URL.revokeObjectURL(url);
            } else {
                const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: 'application/json' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `retailradar_${searchQuery}_${new Date().toISOString().slice(0,10)}.json`;
                a.click();
                window.URL.revokeObjectURL(url);
            }
        } catch (err) {
            console.error('Export failed:', err);
        }
    };

    // Apply filtering first, then sorting
    const filteredProducts = filterStore === 'all' 
        ? products 
        : products.filter(product => product.store.toLowerCase().includes(filterStore.toLowerCase()));
    
    const sortedProducts = [...filteredProducts].sort((a, b) => {
        switch (sortBy) {
            case 'price-low':
                return (a.price || 0) - (b.price || 0);
            case 'price-high':
                return (b.price || 0) - (a.price || 0);
            case 'store':
                return a.store.localeCompare(b.store);
            default:
                return 0;
        }
    });

    return (
        <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
            {/* Theme Toggle - Top Right */}
            <div className="fixed top-4 right-4 z-50">
                <ThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
            </div>
            
            <div className="container mx-auto px-4 py-8">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center mb-4">
                        <img 
                            src="/attached_assets/Retail Radar_1754155425860.png" 
                            alt="RetailRadar" 
                            className="w-12 h-12 mr-3"
                        />
                        <h1 className="text-4xl text-gray-900 dark:text-white" style={{ fontFamily: 'Archivo Black, sans-serif' }}>
                            Retail Radar
                        </h1>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 text-lg">
                        Smart Price Tracker - Compare prices across major retailers
                    </p>
                </div>

                {/* Search Section */}
                <SearchBar 
                    onSearch={handleSearch}
                    loading={loading}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    recentSearches={recentSearches}
                />

                {/* Filters and Sort */}
                {products.length > 0 && (
                    <FilterSort 
                        sortBy={sortBy}
                        setSortBy={setSortBy}
                        filterStore={filterStore}
                        setFilterStore={setFilterStore}
                        onExport={handleExport}
                        productCount={filteredProducts.length}
                    />
                )}

                {/* Error Message */}
                {error && (
                    <div className="bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-200 px-4 py-3 rounded mb-6">
                        {error}
                    </div>
                )}

                {/* Loading State */}
                {loading && <PlayfulLoadingAnimation />}

                {/* Results */}
                {!loading && sortedProducts.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {sortedProducts.map((product, index) => (
                            <ProductCard key={index} product={product} />
                        ))}
                    </div>
                )}

                {/* No Results */}
                {!loading && searchQuery && sortedProducts.length === 0 && !error && (
                    <div className="text-center py-12">
                        <img 
                            src="/attached_assets/Retail Radar_1754155425860.png" 
                            alt="No results" 
                            className="w-16 h-16 mx-auto mb-4 opacity-50"
                        />
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            No products found
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300">
                            Try searching for different keywords or check your spelling.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

// Custom hook for localStorage
function useLocalStorage(key, initialValue) {
    const [storedValue, setStoredValue] = useState(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            return initialValue;
        }
    });

    const setValue = (value) => {
        try {
            setStoredValue(value);
            window.localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
        }
    };

    return [storedValue, setValue];
}

// SearchBar Component
const SearchBar = ({ onSearch, loading, searchQuery, setSearchQuery, recentSearches }) => {
    const [showRecent, setShowRecent] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSearch(searchQuery);
        setShowRecent(false);
    };

    return (
        <div className="max-w-2xl mx-auto mb-8 relative">
            <form onSubmit={handleSubmit} className="relative">
                <div className="relative">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => setShowRecent(true)}
                        placeholder="Search for products (e.g., laptop, drill, shoes)..."
                        className="w-full px-6 py-4 text-lg border-2 border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white transition-all duration-300"
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        disabled={loading || !searchQuery.trim()}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg transition-colors duration-300 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <div className="flex items-center space-x-2">
                                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                                <span>Searching...</span>
                            </div>
                        ) : (
                            '🔍 Search'
                        )}
                    </button>
                </div>
            </form>

            {/* Recent Searches */}
            {showRecent && recentSearches.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg mt-2 shadow-lg z-10">
                    <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Recent Searches</h4>
                    </div>
                    {recentSearches.map((search, index) => (
                        <button
                            key={index}
                            onClick={() => {
                                setSearchQuery(search.query);
                                onSearch(search.query);
                                setShowRecent(false);
                            }}
                            className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex justify-between items-center"
                        >
                            <span className="text-gray-900 dark:text-white">{search.query}</span>
                            <span className="text-sm text-gray-500">{search.resultCount} results</span>
                        </button>
                    ))}
                </div>
            )}
            
            {/* Click outside to close */}
            {showRecent && (
                <div 
                    className="fixed inset-0 z-0" 
                    onClick={() => setShowRecent(false)}
                ></div>
            )}
        </div>
    );
};

// ProductCard Component
const ProductCard = ({ product }) => {
    const formatPrice = (price) => {
        return price > 0 ? `$${price.toFixed(2)}` : 'Price not available';
    };

    const getStoreColor = (store) => {
        const colors = {
            "eBay": "bg-yellow-600",
            "Amazon": "bg-orange-600"
        };
        return colors[store] || "bg-gray-600";
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden">
            {/* Store Badge */}
            <div className={`${getStoreColor(product.store)} text-white px-4 py-2 text-sm font-semibold`}>
                {product.store}
            </div>

            {/* Product Image */}
            {product.image_url && (
                <div className="h-48 bg-gray-100 dark:bg-gray-700 overflow-hidden">
                    <img 
                        src={product.image_url} 
                        alt={product.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                        }}
                    />
                    <div className="w-full h-full hidden items-center justify-center bg-gray-200 dark:bg-gray-600">
                        <span className="text-gray-500 dark:text-gray-400 text-4xl">📦</span>
                    </div>
                </div>
            )}

            <div className="p-6">
                {/* Product Name */}
                <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-3 line-clamp-2 min-h-[3.5rem]">
                    {product.name}
                </h3>

                {/* Price */}
                <div className="mb-4">
                    <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {formatPrice(product.price)}
                    </span>
                </div>

                {/* Availability */}
                <div className="mb-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                        product.availability.toLowerCase().includes('available') || product.availability.toLowerCase().includes('in stock')
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                        {product.availability || 'Check availability'}
                    </span>
                </div>

                {/* View Product Button */}
                {product.url && (
                    <a
                        href={product.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors duration-300 text-center block"
                    >
                        View Product →
                    </a>
                )}
            </div>
        </div>
    );
};

// Playful Loading Component
const PlayfulLoadingAnimation = () => {
    const [loadingMessage, setLoadingMessage] = useState("Searching for the best deals...");
    const [messageIndex, setMessageIndex] = useState(0);
    
    const loadingMessages = [
        "🔍 Searching for the best deals...",
        "💰 Comparing prices across stores...",
        "🛒 Finding great bargains...",
        "⚡ Almost there...",
        "🎯 Hunting for savings..."
    ];
    
    useEffect(() => {
        const interval = setInterval(() => {
            setMessageIndex((prev) => (prev + 1) % loadingMessages.length);
        }, 1500);
        
        return () => clearInterval(interval);
    }, []);
    
    useEffect(() => {
        setLoadingMessage(loadingMessages[messageIndex]);
    }, [messageIndex]);
    
    return (
        <div className="flex flex-col items-center justify-center py-16 space-y-8">
            {/* Main Loading Animation */}
            <div className="relative">
                {/* Pulsing Ring */}
                <div className="absolute inset-0 rounded-full bg-blue-400 opacity-20 pulse-ring"></div>
                <div className="absolute inset-0 rounded-full bg-blue-400 opacity-20 pulse-ring" style={{ animationDelay: '0.5s' }}></div>
                
                {/* Main Icon */}
                <div className="relative bg-gradient-to-r from-yellow-400 to-yellow-600 w-24 h-24 rounded-full flex items-center justify-center float p-4">
                    <img 
                        src="/attached_assets/Retail Radar_1754155425860.png" 
                        alt="Searching" 
                        className="w-full h-full wiggle"
                    />
                </div>
            </div>
            
            {/* Loading Message */}
            <div className="text-center">
                <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2 bounce-gentle">
                    {loadingMessage}
                </h3>
                <div className="w-64 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full animate-pulse" 
                         style={{ width: '70%', animation: 'pulse 2s ease-in-out infinite' }}></div>
                </div>
            </div>
            
            {/* Animated Shopping Elements */}
            <div className="flex space-x-8 items-center">
                <div className="text-2xl bounce-gentle" style={{ animationDelay: '0.2s' }}>🛒</div>
                <div className="text-2xl price-pop" style={{ animationDelay: '0.4s' }}>💰</div>
                <div className="text-2xl bounce-gentle" style={{ animationDelay: '0.6s' }}>🏪</div>
                <div className="text-2xl price-pop" style={{ animationDelay: '0.8s' }}>🏷️</div>
            </div>
            
            {/* Store Loading Indicators */}
            <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-lg">
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-sm">E</span>
                        </div>
                        <div className="flex-1">
                            <div className="text-sm font-medium text-gray-700 dark:text-gray-300">eBay</div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                <div className="bg-yellow-500 h-2 rounded-full animate-pulse" style={{ width: '75%' }}></div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-lg">
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold text-sm">A</span>
                        </div>
                        <div className="flex-1">
                            <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Amazon</div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                <div className="bg-orange-500 h-2 rounded-full animate-pulse" style={{ width: '85%' }}></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Fun Floating Elements */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-20 left-10 text-yellow-400 text-lg float" style={{ animationDelay: '1s' }}>⭐</div>
                <div className="absolute top-32 right-20 text-green-400 text-lg bounce-gentle" style={{ animationDelay: '1.5s' }}>💎</div>
                <div className="absolute bottom-32 left-20 text-red-400 text-lg wiggle" style={{ animationDelay: '2s' }}>🎉</div>
                <div className="absolute bottom-20 right-10 text-blue-400 text-lg float" style={{ animationDelay: '0.5s' }}>✨</div>
            </div>
        </div>
    );
};

// FilterSort Component
const FilterSort = ({ sortBy, setSortBy, filterStore, setFilterStore, onExport, productCount }) => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    {/* Sort */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Sort by:
                        </label>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="relevance">Relevance</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                            <option value="store">Store Name</option>
                        </select>
                    </div>

                    {/* Filter */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Filter by store:
                        </label>
                        <select
                            value={filterStore}
                            onChange={(e) => setFilterStore(e.target.value)}
                            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="all">All Stores</option>
                            <option value="ebay">eBay</option>
                            <option value="amazon">Amazon</option>
                        </select>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                    <span className="text-sm text-gray-600 dark:text-gray-300 px-3 py-2">
                        {productCount} products found
                    </span>
                    <button
                        onClick={() => onExport('csv')}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors duration-300"
                    >
                        Export CSV
                    </button>
                    <button
                        onClick={() => onExport('json')}
                        className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors duration-300"
                    >
                        Export JSON
                    </button>
                </div>
            </div>
        </div>
    );
};

// ThemeToggle Component
const ThemeToggle = ({ darkMode, setDarkMode }) => {
    return (
        <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors duration-300"
            aria-label="Toggle dark mode"
        >
            {darkMode ? '☀️' : '🌙'}
        </button>
    );
};

// Render the app using React 18 createRoot API
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
