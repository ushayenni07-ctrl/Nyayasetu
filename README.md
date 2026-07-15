# NyayaSetu

A voice-first MERN + AI assistant that helps police officers and legal professionals move from
IPC (Indian Penal Code) sections to their BNS (Bharatiya Nyaya Sanhita) equivalents, and drafts
FIR (First Information Report) summaries from a spoken or typed incident description.

> ⚠️ **Legal disclaimer**: This is a learning/prototype project. The IPC–BNS mapping dataset in
> `server/data/ipcBnsMapping.json` is **sample data** meant to demonstrate the architecture, not
> an authoritative legal source. Every recommendation must be verified against the official BNS
> gazette before being used in a real FIR.

## How it works (RAG, without needing a paid vector DB)

The original project brief describes a Pinecone + Gemini-embeddings pipeline. This build uses a
lighter-weight but architecturally equivalent approach so you can run everything for free:

1. **Retrieval** (`server/services/legalSearchService.js`) — scores the officer's incident text
   against a local JSON dataset of IPC/BNS sections using keyword overlap + fuzzy string
   similarity, and returns the top matches. This plays the role Pinecone would play.
2. **Generation** (`server/services/geminiService.js`) — sends only the retrieved sections to
   Gemini as grounding context and asks it to explain, compare, or draft an FIR — never letting
   the model invent a section number from memory.

Because the retrieval step has its own module with a clean interface
(`retrieveRelevantSections`), you can swap in real Pinecone + embeddings later without touching
the controllers or frontend.

## Project structure

```
nyayasetu/
├── server/
│   ├── config/db.js              # MongoDB connection
│   ├── data/ipcBnsMapping.json   # sample IPC<->BNS legal dataset
│   ├── services/
│   │   ├── legalSearchService.js # retrieval ("RAG-lite")
│   │   └── geminiService.js      # generation via Gemini
│   ├── models/                   # FirDraft, SearchHistory (Mongoose)
│   ├── controllers/               # sectionController, firController
│   ├── routes/                    # sectionRoutes, firRoutes
│   └── server.js
└── client/
    ├── src/
    │   ├── hooks/useVoiceInput.js # wraps browser SpeechRecognition API
    │   ├── components/            # Navbar, IncidentInput, SectionCard
    │   ├── pages/                 # Home, Lookup, FirGenerator
    │   └── api/client.js
    └── vite.config.js
```

## Setup

### 1. Server

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:

```
PORT=5000
MONGO_URI=<your MongoDB Atlas connection string>
GEMINI_API_KEY=<your Google AI Studio Gemini API key>
CLIENT_ORIGIN=http://localhost:5173
```

- Get a free Gemini API key at https://aistudio.google.com/apikey
- Get a free MongoDB Atlas cluster at https://www.mongodb.com/atlas

Then run:

```bash
npm run dev
```

The API starts on `http://localhost:5000` even without Mongo/Gemini configured — it'll just
skip saving history/drafts and skip AI generation, returning raw retrieval results instead, so
you can build/test incrementally.

### 2. Client

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

App runs on `http://localhost:5173`.

**Voice input** uses the browser's built-in `SpeechRecognition` API (Chrome/Edge) — no external
speech service or API key needed. A language toggle supports English and Telugu.

## Core flows implemented

1. **Incident → BNS recommendation** (`/`): speak or type an incident, get retrieved BNS
   sections with an AI explanation of why they apply, and the equivalent IPC section.
2. **IPC → BNS Smart Mapper** (`/lookup`): search an IPC number directly, see a side-by-side
   IPC vs BNS comparison (definition, punishment, what's new).
3. **FIR draft generator** (`/fir`): pick recommended sections, fill in complainant/location/
   date, generate a structured FIR draft with a mandatory "verify before filing" footer.

## Extending this later

- Swap `legalSearchService.js`'s in-memory scoring for real Pinecone vector search over Gemini
  embeddings (the brief's original design) — the function signature is already isolated for this.
- Add authentication so `officerId` in `SearchHistory`/`FirDraft` reflects a real logged-in user.
- Add a punishment calculator or case-similarity search, as suggested in the original brief's
  "Optional Extensions" section.
