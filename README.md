# SnowflakeVector — RAG on .NET 10

A **.NET 10** console application that implements a **Retrieval-Augmented Generation (RAG)** pipeline using **Azure OpenAI** for embeddings and chat completions, and **Snowflake** as the vector store.

Documents (PDF or TXT) are ingested, split into overlapping text chunks, embedded via Azure OpenAI, and stored in Snowflake. At query time, the user's question is embedded, a similarity search is performed in Snowflake, and the most relevant chunks are passed to GPT-4 to generate a grounded answer.

---

## Table of Contents

- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Configuration](#configuration)
- [Snowflake Table Setup](#snowflake-table-setup)
- [Deployment Instructions](#deployment-instructions)
  - [1 — Clone & restore](#1--clone--restore)
  - [2 — Configure](#2--configure)
  - [3 — Build](#3--build)
  - [4 — Ingest a document](#4--ingest-a-document)
  - [5 — Ask a question](#5--ask-a-question)
- [CLI Reference](#cli-reference)
- [Dependencies](#dependencies)

---

## Architecture

### Component Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    SnowflakeVector.App                       │
│                   (CLI Entry Point / Host)                   │
└──────────────────────────┬──────────────────────────────────┘
                           │ uses
┌──────────────────────────▼──────────────────────────────────┐
│                    SnowflakeVector.Core                      │
│                                                             │
│  RagApplicationService  ◄──►  IDocumentSplitter             │
│  (orchestration)        ◄──►  IEmbeddingService             │
│                         ◄──►  IVectorRepository             │
│                         ◄──►  IChatService                  │
└──────────────────────────┬──────────────────────────────────┘
                           │ implemented by
┌──────────────────────────▼──────────────────────────────────┐
│                 SnowflakeVector.Infrastructure               │
│                                                             │
│  PdfDocumentSplitter          (PDF / TXT → chunks)          │
│  AzureOpenAiEmbeddingService  (text → float[])              │
│  SnowflakeVectorRepository    (upsert / similarity search)  │
│  AzureOpenAiChatService       (context + question → answer) │
└──────────────────────────┬──────────────────────────────────┘
                           │
           ┌───────────────┴───────────────┐
           ▼                               ▼
  ┌─────────────────┐           ┌─────────────────────┐
  │  Azure OpenAI   │           │      Snowflake       │
  │                 │           │                      │
  │  Embeddings API │           │  VECTOR(FLOAT, N)    │
  │  Chat API       │           │  similarity search   │
  └─────────────────┘           └─────────────────────┘
```

### Ingest Flow

```mermaid
sequenceDiagram
    participant CLI as CLI (--ingest)
    participant RAG as RagApplicationService
    participant PDF as PdfDocumentSplitter
    participant EMB as AzureOpenAiEmbeddingService
    participant SF  as SnowflakeVectorRepository

    CLI->>RAG: IngestAsync(filePath, tableName)
    RAG->>PDF: SplitAsync(filePath)
    PDF-->>RAG: List<DocumentChunk>
    RAG->>SF: TruncateAsync(tableName)
    loop for each chunk
        RAG->>EMB: CreateEmbeddingAsync(chunk.Content)
        EMB-->>RAG: float[] embedding
        RAG->>SF: UpsertChunkAsync(tableName, chunk, embedding)
    end
```

### Query Flow

```mermaid
sequenceDiagram
    participant CLI as CLI (--ask)
    participant RAG as RagApplicationService
    participant EMB as AzureOpenAiEmbeddingService
    participant SF  as SnowflakeVectorRepository
    participant GPT as AzureOpenAiChatService

    CLI->>RAG: AnswerAsync(question, tableName)
    RAG->>EMB: CreateEmbeddingAsync(question)
    EMB-->>RAG: float[] queryEmbedding
    RAG->>SF: SimilaritySearchAsync(tableName, queryEmbedding)
    SF-->>RAG: List<RetrievedChunk> (top-K)
    RAG->>GPT: GetCompletionAsync(systemPrompt, contextPrompt)
    GPT-->>RAG: answer string
    RAG-->>CLI: AnswerResult
```

---

## Project Structure

```
SnowflakeVector/
├── SnowflakeVector.App/
│   ├── Program.cs                  # CLI host, ingest / ask dispatch
│   └── appsettings.json            # Runtime configuration
│
├── SnowflakeVector.Core/
│   ├── Models/
│   │   ├── DocumentChunk.cs        # Chunk of text with source metadata
│   │   ├── RetrievedChunk.cs       # Chunk returned from similarity search
│   │   └── AnswerResult.cs         # Final answer + supporting chunks
│   ├── Options/
│   │   ├── AzureOpenAiOptions.cs   # Azure OpenAI settings
│   │   └── SnowflakeOptions.cs     # Snowflake connection settings
│   └── Services/
│       ├── IRagApplicationService.cs
│       ├── RagApplicationService.cs  # Core RAG orchestration
│       ├── IDocumentSplitter.cs
│       ├── IEmbeddingService.cs
│       ├── IVectorRepository.cs
│       └── IChatService.cs
│
└── SnowflakeVector.Infrastructure/
    ├── DependencyInjection.cs        # Service registration extension
    └── Services/
        ├── PdfDocumentSplitter.cs    # PDF & TXT → overlapping chunks
        ├── AzureOpenAiEmbeddingService.cs
        ├── AzureOpenAiChatService.cs
        └── SnowflakeVectorRepository.cs
```

---

## Prerequisites

| Requirement | Version / Notes |
|---|---|
| [.NET SDK](https://dotnet.microsoft.com/download) | 10.0 or later |
| [Snowflake account](https://signup.snowflake.com/) | Requires a database, warehouse and role with CREATE TABLE / INSERT / SELECT privileges |
| [Azure OpenAI resource](https://portal.azure.com/) | Two deployments needed: an embedding model (e.g. `text-embedding-ada-002`) and a chat model (e.g. `gpt-4-32k`) |
| Git | Any recent version |

---

## Configuration

Edit `SnowflakeVector.App/appsettings.json` before running:

```json
{
  "Snowflake": {
    "Account": "<account-identifier>",
    "UserEmail": "<your-snowflake-email>",
    "Role": "<ROLE_NAME>",
    "Database": "<DATABASE_NAME>",
    "Warehouse": "<WAREHOUSE_NAME>",
    "DefaultTableName": "LLM_PDF_EXAMPLE"
  },
  "AzureOpenAI": {
    "Endpoint": "https://<resource-name>.openai.azure.com/",
    "ApiKey": "<your-api-key>",
    "ApiVersion": "2024-02-01",
    "EmbeddingDeployment": "text-embedding-ada-002",
    "EmbeddingModel": "text-embedding-ada-002",
    "ChatDeployment": "gpt-4-32k",
    "ChatModel": "gpt-4-32k",
    "MaxTokens": 9000
  }
}
```

> **Security tip:** Do not commit real credentials. Use environment variable overrides or [.NET user secrets](https://learn.microsoft.com/aspnet/core/security/app-secrets) for local development.

### Environment variable overrides

Any `appsettings.json` value can be overridden at runtime using `__` as the section separator:

```bash
# PowerShell
$env:Snowflake__Account = "myorg-myaccount"
$env:AzureOpenAI__ApiKey = "sk-..."

# Bash / macOS / Linux
export Snowflake__Account="myorg-myaccount"
export AzureOpenAI__ApiKey="sk-..."
```

---

## Snowflake Table Setup

Run the following SQL in your Snowflake worksheet once before the first ingest. Replace `LLM_PDF_EXAMPLE` if you use a custom table name.

```sql
CREATE TABLE IF NOT EXISTS LLM_PDF_EXAMPLE (
    ID             NUMBER AUTOINCREMENT PRIMARY KEY,
    CONTENT        TEXT     NOT NULL,
    CONTENT_VECTOR VARIANT  NOT NULL,
    METADATA       VARIANT,
    SOURCE         VARCHAR(512),
    CREATE_DT      DATE     DEFAULT CURRENT_DATE()
);
```

> The application writes the embedding as a `VARIANT` column and casts it to `VECTOR(FLOAT, N)` inline during `INSERT`, so no schema change is needed for different embedding dimensions.

---

## Deployment Instructions

### 1 — Clone & restore

```bash
git clone https://github.com/sumitbakshi507/SnowflakeVector.git
cd SnowflakeVector
dotnet restore
```

### 2 — Configure

Open `SnowflakeVector.App/appsettings.json` and fill in your Snowflake and Azure OpenAI credentials as described in [Configuration](#configuration).

Alternatively, export the required environment variables (see above).

### 3 — Build

```bash
dotnet build --configuration Release
```

A successful build produces:

```
SnowflakeVector.App/bin/Release/net10.0/SnowflakeVector.App.exe   (Windows)
SnowflakeVector.App/bin/Release/net10.0/SnowflakeVector.App       (Linux / macOS)
```

### 4 — Ingest a document

```bash
# Using dotnet run (development)
dotnet run --project SnowflakeVector.App --configuration Release -- --ingest path/to/document.pdf

# With a custom table name
dotnet run --project SnowflakeVector.App --configuration Release -- --ingest path/to/document.pdf MY_TABLE

# Using the compiled binary
./SnowflakeVector.App --ingest path/to/document.pdf
```

Expected output:

```
Ingestion completed for 'document.pdf' into 'LLM_PDF_EXAMPLE'.
```

> Supported file types: `.pdf` and `.txt`  
> The table is **truncated** before each ingest — run ingest once per document set.

### 5 — Ask a question

```bash
# Using dotnet run (development)
dotnet run --project SnowflakeVector.App --configuration Release -- --ask "What is the refund policy?"

# With a custom table name
dotnet run --project SnowflakeVector.App --configuration Release -- --ask "What is the refund policy?" MY_TABLE

# Using the compiled binary
./SnowflakeVector.App --ask "What is the refund policy?"
```

Expected output:

```
The refund policy states that customers may return items within 30 days of purchase...
```

---

## CLI Reference

```
Usage:
  dotnet run --project SnowflakeVector.App -- --ingest <filePath> [tableName]
  dotnet run --project SnowflakeVector.App -- --ask <question> [tableName]

Options:
  --ingest <filePath> [tableName]   Ingest a PDF or TXT file into Snowflake.
                                    Defaults to the table name in appsettings.json.
  --ask <question> [tableName]      Answer a question using the indexed content.
                                    Defaults to the table name in appsettings.json.
```

---

## Dependencies

| Package | Version | Purpose |
|---|---|---|
| `Microsoft.Extensions.Hosting` | 10.0.0 | Generic host, DI, configuration |
| `Microsoft.Extensions.Http` | 10.0.0 | `IHttpClientFactory` for OpenAI HTTP calls |
| `Microsoft.Extensions.Options.ConfigurationExtensions` | 10.0.0 | Options pattern / config binding |
| `Snowflake.Data` | 5.4.1 | Snowflake ADO.NET connector |
| `UglyToad.PdfPig` | 1.7.0-custom-5 | PDF text extraction |