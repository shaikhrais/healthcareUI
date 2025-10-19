# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

CloneJane is a Python Selenium-based web scraper designed to log into the Jane app (healthcare practice management software) and extract comprehensive information including HTML structure, component architecture, data models, and API documentation.

## Development Commands

- `pip install -r requirements.txt` - Install Python dependencies (selenium, webdriver-manager)
- `python scraper.py` - Run the scraper with manual login (60 second window)

## Architecture

### Main Components

- **scraper.py** - Main scraper class (`JaneScraper`) that orchestrates all extraction operations
  - `initialize()` - Sets up Chrome WebDriver with performance logging enabled using webdriver-manager
  - `manual_login()` - Opens browser and waits 60 seconds for manual login
  - `capture_network_requests()` - Extracts API calls from browser performance logs
  - `extract_html()` - Saves full page source to HTML file
  - `analyze_components()` - Detects framework (React/Vue/Angular) and analyzes DOM structure via JavaScript
  - `extract_data_structures()` - Captures localStorage, sessionStorage via JavaScript
  - `save_api_documentation()` - Groups and documents API endpoints from network logs

### Output Structure

All extracted data is saved to `output/` directory:
- HTML snapshots
- Component analysis (frameworks, custom elements, data attributes)
- Data structures (localStorage, sessionStorage)
- API documentation (endpoints, requests, responses)
- Network logs (raw performance data)
- Screenshots

### Security Notes

- Manual login mode - no credentials stored
- All sensitive data goes to gitignored `output/` directory
