# RAG Pipeline

Retrieval-Augmented Generation system with document ingestion, vector search, and AI-powered responses.

## Features

| Requirement                    | Implementation                           |
| ------------------------------ | ---------------------------------------- |
| ✅ Ingestion & Chunking        | LangChain RecursiveCharacterTextSplitter |
| ✅ Embedding Generation        | OpenAI text-embedding-3-small            |
| ✅ Vector Store                | ChromaDB with semantic search            |
| ✅ LLM Response with Citations | GPT-3.5-turbo with source references     |
| ✅ Chat UI                     | Input field + response area              |
| ✅ Containerized Backend       | Docker Compose (PostgreSQL + ChromaDB)   |

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **AI**: LangChain.js, OpenAI
- **Vector Store**: ChromaDB
- **Database**: PostgreSQL + TypeORM
- **Infrastructure**: Docker Compose

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Add your OPENAI_API_KEY to .env

# 3. Start containers
npm run docker:up

# 4. Start server
npm start

# 5. Open browser
open http://localhost:3000
```

## Environment Variables

Create `.env` file:

```env
# Required
OPENAI_API_KEY=sk-your-key-here

# Optional (defaults shown)
PORT=3000
POSTGRES_HOST=localhost
POSTGRES_PORT=5433
POSTGRES_USER=raguser
POSTGRES_PASSWORD=ragpassword
POSTGRES_DB=ragdb
CHROMA_HOST=localhost
CHROMA_PORT=8000
CHUNK_SIZE=1000
CHUNK_OVERLAP=200
LLM_MODEL=gpt-3.5-turbo
```

## Project Structure

```
src/
├── app.js                 # Server entry point
├── config/
│   └── database.js        # TypeORM configuration
├── middleware/
│   └── errorHandler.js    # Centralized error handling
├── controllers/
│   ├── uploadController.js
│   ├── queryController.js
│   ├── documentController.js
│   └── statsController.js
├── entities/
│   ├── Document.js
│   ├── DocumentChunk.js
│   └── QueryLog.js
├── repositories/
│   ├── documentRepository.js
│   ├── chunkRepository.js
│   └── queryLogRepository.js
├── routes/
│   └── index.js           # API routes
└── services/
    ├── chunking/
    │   └── textChunker.js
    ├── document/
    │   └── documentService.js
    ├── llm/
    │   └── llmService.js
    ├── parsers/
    │   ├── pdfParser.js
    │   └── textParser.js
    ├── rag/
    │   └── ragService.js
    └── vector/
        └── vectorStoreService.js
```

## API Endpoints

| Method | Endpoint             | Description                    |
| ------ | -------------------- | ------------------------------ |
| POST   | `/api/upload`        | Upload document (PDF, TXT, MD) |
| POST   | `/api/query`         | RAG query with LLM response    |
| POST   | `/api/search`        | Semantic search only           |
| GET    | `/api/documents`     | List documents                 |
| GET    | `/api/documents/:id` | Get document                   |
| DELETE | `/api/documents/:id` | Delete document                |
| GET    | `/api/stats`         | System statistics              |
| GET    | `/api/health`        | Health check                   |

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│   Browser   │────▶│   Express    │────▶│   Controllers   │
└─────────────┘     └──────────────┘     └────────┬────────┘
                                                  │
                    ┌─────────────────────────────┼──────────────────┐
                    │                   Services                     │
                    ├────────────────────────────────────────────────┤
                    │  Document → Chunking → Vector → RAG → LLM     │
                    └────────────┬────────────────────┬──────────────┘
                                 │                    │
                    ┌────────────┴────┐    ┌─────────┴─────────┐
                    │   PostgreSQL    │    │  ChromaDB + OpenAI │
                    │   (metadata)    │    │  (vectors + LLM)   │
                    └─────────────────┘    └───────────────────┘
```

## Commands

```bash
npm start           # Production server
npm run dev         # Development (hot reload)
npm run docker:up   # Start containers
npm run docker:down # Stop containers
npm run docker:reset # Reset all data
```

## License

MIT
