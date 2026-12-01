# SciSearch

A web platform that centralizes the search for scientific literature. SciSearch aggregates results from multiple scientific databases through a unified interface — allowing users to search, filter by publication year, save favorites, and manage their collection.

**Live version:** https://scisearch-lucianoomayer.vercel.app

> The backend runs on Render's free tier with cold start. The first request after a period of inactivity may take up to 30 seconds.

![SciSearch home page](assets/screenshot.png)

## Features

- **Unified search** — Query multiple scientific databases at once (PubMed and CrossRef), results are merged and displayed together.
- **Year filter** — Refine results by publication year range, applied both at the API level and as a safety net on the backend.
- **Pagination** — Results are paginated on the frontend. The backend fetches up to 500 articles from PubMed (5 pages) and up to 500 from CrossRef (5 pages).
- **User authentication** — Registration and login with JWT (30-minute expiry). Passwords are hashed with BCrypt.
- **Favorites** — Authenticated users can save articles and manage them through a slide-in sidebar with search filtering.
- **Dark mode** — Theme toggle persisted via cookies across sessions.
- **Toast notifications** — Non-intrusive feedback for all user actions (save, delete, errors).
- **Custom error handling** — Backend uses business exceptions (`BusinessException` subclasses) with error codes. Frontend parses these codes to display specific messages per scenario.

## Tech Stack

### Backend

- Java 21
- Spring Boot 3.5
- Spring Security + JWT
- Spring WebFlux / WebClient
- Spring Data JPA + PostgreSQL
- Flyway
- Lombok
- Bean Validation

### Frontend

- React 19 (Javascript)
- Lucide React
- Fetch API

## Project Structure

```
scisearch/
├── backend/
│   └── src/main/java/com/lucianoomayer/scisearch/
│       ├── controller/          # REST controllers (Auth, Article, Favorites)
│       ├── service/             # Business logic
│       ├── repository/          # JPA repositories
│       ├── model/               # JPA entities (User, Article, ArticleFavorite)
│       ├── dto/                 # Request/response DTOs
│       ├── integration/
│       │   ├── pubmed/          # PubMed API client (service, config, DTOs)
│       │   └── crossRef/        # CrossRef API client (service, config, DTOs)
│       └── infra/
│           ├── security/        # JWT filter, token service, security config
│           └── exception/       # BusinessException hierarchy, GlobalExceptionHandler
├── frontend/
│   └── src/
│       ├── components/          # Header, SearchField, ArticleCard, Pagination, Sidebar, AuthModal
│       ├── contexts/            # AuthContext, ToastContext
│       ├── hooks/               # useArticles, useTheme
│       ├── services/            # API calls, authFetch wrapper
│       ├── App.jsx              # Main component
│       └── App.css              # Single CSS file with custom properties and dark theme
└── README.md
```

## API Endpoints

### Public

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/login` | Login with email and password |
| `POST` | `/auth/register` | Register a new account |
| `GET` | `/api/articles?query=...` | Search articles (optional: `startYear`, `endYear`) |

### Authenticated (Bearer token)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/favorites` | List user's favorite articles |
| `POST` | `/api/favorites` | Save an article to favorites |
| `DELETE` | `/api/favorites/{id}` | Remove a favorite |

### Error Response Format

All errors return a consistent JSON body:

```json
{
  "code": "INVALID_CREDENTIALS",
  "message": "Invalid email or password"
}
```

Error codes: `INVALID_CREDENTIALS`, `EMAIL_ALREADY_EXISTS`, `DUPLICATE_FAVORITE`, `FAVORITE_NOT_FOUND`, `INVALID_SEARCH_FILTER`, `VALIDATION_ERROR`, `INTERNAL_ERROR`.

## External Data Sources

- **PubMed** (https://pubmed.ncbi.nlm.nih.gov) — US National Library of Medicine. Uses the E-utilities API (`esearch` + `esummary`) with pagination up to 500 results and an API key.
- **CrossRef** (https://api.crossref.org) — DOI registration agency. Queries the `/works` endpoint with pagination up to 500 results.


>More data sources will be added as SciSearch evolves.

## Getting Started

### Prerequisites

- Java 21
- Node.js 18+
- PostgreSQL

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials, JWT secret, and PubMed API key
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## License

[MIT](LICENSE)
