#!/usr/bin/env python3
"""
Production startup script for RetailRadar FastAPI application
Handles port configuration, error handling, and deployment-specific settings
"""

import os
import sys
import uvicorn
from typing import Optional

def get_port() -> int:
    """Get port from environment variable or find available port"""
    try:
        # Check for common port environment variables used by deployment platforms
        port_env_vars = ["PORT", "HTTP_PORT", "SERVER_PORT"]
        for var in port_env_vars:
            if var in os.environ:
                return int(os.environ[var])
        
        # Try to find an available port starting from 8000
        import socket
        for port in range(8000, 8010):
            try:
                sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
                sock.bind(('0.0.0.0', port))
                sock.close()
                return port
            except OSError:
                continue
        
        # Default to 8000 if all else fails
        return 8000
    except (ValueError, TypeError) as e:
        print(f"Warning: Invalid port value in environment variable. Using default port 8000. Error: {e}")
        return 8000

def get_host() -> str:
    """Get host from environment variable or use default"""
    return os.environ.get("HOST", "0.0.0.0")

def is_production() -> bool:
    """Check if running in production environment"""
    env = os.environ.get("ENVIRONMENT", "development").lower()
    return env in ["production", "prod", "live"]

def main():
    """Main startup function with error handling"""
    try:
        # Get configuration
        host = get_host()
        port = get_port()
        is_prod = is_production()
        
        print(f"Starting RetailRadar API server...")
        print(f"Host: {host}")
        print(f"Port: {port}")
        print(f"Environment: {'production' if is_prod else 'development'}")
        
        # Start the server
        uvicorn.run(
            "main:app",
            host=host,
            port=port,
            reload=not is_prod,  # Disable reload in production
            log_level="info",
            access_log=True,
            # Production-specific settings
            workers=1 if not is_prod else 4,  # Multiple workers in production
        )
        
    except Exception as e:
        print(f"Failed to start server: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()