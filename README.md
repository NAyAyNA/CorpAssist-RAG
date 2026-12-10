# CorpAssist – AI-Powered Corporate Policy Assistant

CorpAssist is a full-stack AI-powered chatbot that helps employees find information from company policy documents using natural-language queries. It uses Retrieval-Augmented Generation (RAG) to retrieve relevant policy information and generate concise, policy-grounded answers.

**Deployed Link:** https://corp-assist-rag-frontend-nayana.vercel.app

## Features

- **Natural-language queries:** Ask questions about company policies in plain English.
- **Retrieval-Augmented Generation:** Retrieves relevant policy passages before generating an answer.
- **Semantic search:** Uses Jina embeddings and Supabase Vector Store to find relevant document chunks.
- **Grounded responses:** Uses Gemini to generate answers based only on the retrieved policy information.
- **Source references:** Displays the policy documents used to generate an answer.
- **Suggested questions:** Provides predefined questions to help employees get started.
- **Multiple conversations:** Start new chats and switch between conversations during a session.
- **Document ingestion:** Supports PDF, HTML, Markdown, and TXT policy documents.

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| LLM | Google Gemini API |
| Embeddings | Jina Embeddings |
| Vector Database | Supabase |
| Document Processing | pdf-parse, Cheerio |
| UI Libraries | Lucide React, React Markdown, Remark GFM |
| Deployment | Vercel |

## Architecture

CorpAssist follows a Retrieval-Augmented Generation (RAG) architecture with separate document ingestion and question-answering workflows.

### 1. Document Ingestion

Policy documents are processed and stored in Supabase before they can be used for answering questions.

1. The ingestion script scans the `backend/data` directory for supported documents.
2. Text is extracted from PDF, HTML, Markdown, and TXT files.
3. Extracted text is split into chunks of 1,200 characters with a 200-character overlap.
4. Jina Embeddings generates vector embeddings for each chunk.
5. Document metadata, chunks, and embeddings are stored in Supabase.
6. SHA-256 hashing helps identify previously ingested documents and avoid unnecessary reprocessing.

### 2. Question Answering

When an employee asks a question:

1. The frontend sends the question to the Express backend.
2. Jina generates an embedding for the question.
3. Supabase performs semantic similarity search to retrieve up to 5 relevant document chunks.
4. The retrieved passages and the question are sent to Gemini.
5. Gemini generates a concise answer using only the provided policy information.
6. The answer and source document references are returned to the frontend.

### RAG Workflow

```text
              DOCUMENT INGESTION

       Policy Documents (PDF / HTML / MD / TXT)
                         |
                         v
                  Text Extraction
                         |
                         v
                    Text Chunking
                         |
                         v
                  Jina Embeddings
                         |
                         v
                Supabase Vector Store


               QUESTION ANSWERING

                  Employee Query
                         |
                         v
                   React Frontend
                         |
                         v
                  Express Backend
                         |
                         v
                 Jina Embeddings
                         |
                         v
              Supabase Similarity Search
                         |
                         v
                Relevant Policy Chunks
                         |
                         v
                    Gemini API
                         |
                         v
              Answer + Source References
                         |
                         v
                   React Frontend
```

## Project Structure

```text
CorpAssist-RAG/
│
├── backend/
│   ├── api/
│   │   └── index.js
│   │
│   ├── config/
│   │   └── supabase.js
│   │
│   ├── controllers/
│   │   └── chatController.js
│   │
│   ├── data/
│   │   ├── html/
│   │   ├── md/
│   │   ├── pdf/
│   │   └── txt/
│   │
│   ├── routes/
│   │   └── chatRoutes.js
│   │
│   ├── scripts/
│   │   └── ingestDocuments.js
│   │
│   ├── services/
│   │   ├── chunkingService.js
│   │   ├── documentService.js
│   │   ├── embeddingService.js
│   │   ├── geminiService.js
│   │   ├── ingestionService.js
│   │   ├── ragService.js
│   │   ├── retrievalService.js
│   │   ├── textExtractionService.js
│   │   └── vectorService.js
│   │
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── vercel.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatMessages.jsx
│   │   │   ├── Landing.jsx
│   │   │   └── Sidebar.jsx
│   │   │
│   │   ├── App.jsx
│   │   ├── data.js
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── eslint.config.js
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

## Important File Explanation

### Frontend

| File | Description |
|---|---|
| `src/data.js` | Contains predefined suggested questions and helper functions for creating user and assistant messages. |
| `src/components/Landing.jsx` | Displays the welcome screen and suggested questions. |
| `src/components/ChatMessages.jsx` | Renders user and assistant messages, Markdown-formatted answers, source references, and the typing indicator. |
| `src/components/Sidebar.jsx` | Renders the sidebar, New Chat button, recent conversations, and guest user information. |

### Backend

| File | Description |
|---|---|
| `config/supabase.js` | Initializes the Supabase client using environment variables. |
| `routes/chatRoutes.js` | Defines the chat POST endpoint and connects it to the chat controller. |
| `controllers/chatController.js` | Validates incoming questions, calls the RAG service, and returns the response or an error. |
| `services/documentService.js` | Scans the policy directory, identifies supported file formats, and reads document files. |
| `services/textExtractionService.js` | Extracts text from PDF, HTML, Markdown, and TXT documents and cleans the extracted text. |
| `services/chunkingService.js` | Splits extracted text into overlapping chunks for embedding and retrieval. |
| `services/embeddingService.js` | Calls the Jina Embeddings API to generate document and query embeddings. Also supports batch embedding generation. |
| `services/vectorService.js` | Handles Supabase database operations, including document records, chunk insertion, updates, and cleanup of older document versions. |
| `services/ingestionService.js` | Coordinates the document ingestion pipeline, including hashing, extraction, chunking, embedding generation, and storage. |
| `services/retrievalService.js` | Generates a query embedding and retrieves similar document chunks from Supabase using the `match_document_chunks` RPC. |
| `services/geminiService.js` | Sends the question and retrieved policy passages to Gemini and returns the generated answer with source references. |
| `services/ragService.js` | Coordinates retrieval and answer generation for incoming questions. |
| `scripts/ingestDocuments.js` | Entry point for running document ingestion and displaying the ingestion summary. |


### Policy Documents

The `backend/data` directory contains 15 sample company policy documents used by the ingestion pipeline.

## Current Scope

CorpAssist currently focuses on policy question answering through RAG. Conversations are maintained in frontend state during the active session and are not stored persistently.

The current implementation does not include user authentication, an admin dashboard, or a document-upload interface. Policy documents are added to the backend data directory and ingested through the ingestion script.

---
