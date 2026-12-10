# BeginCode

A competitive-programming style problem-solving frontend built with React 18, Vite, and Bootstrap 5.

## Requirements

The Spring Boot backend must be running on port 8080. The frontend proxies all API calls through `/be` to `http://localhost:8080` (see `vite.config.js`).

## Setup

1. Install dependencies:

```
npm install
```

2. Run the development server:

```
npm run dev
```

## Configuration (optional)

Copy `.env.example` to `.env` to customize:

- `VITE_API_BASE` — API base path (default `/be`, proxied to the backend)
- `VITE_ADMIN_EMAILS` — comma-separated list of admin emails (default `admin@begincode.com`). Users logging in with one of these emails see the Admin area.
