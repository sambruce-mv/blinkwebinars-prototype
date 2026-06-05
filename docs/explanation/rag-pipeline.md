# RAG Pipeline

## Overview

Retrieval-Augmented Generation (RAG) enables semantic search over uploaded documents.

## Pipeline Steps

1. **Upload**: Admin uploads a document (PDF) via the Documents endpoint
2. **Extract**: Text is extracted from the PDF using `pdf-parse`
3. **Chunk**: Text is split into overlapping chunks (~500 tokens each)
4. **Embed**: Each chunk is converted to a vector using OpenAI's `text-embedding-3-small`
5. **Store**: Vectors are stored in Pinecone with metadata (documentId, title, content)
6. **Status Update**: Document status changes from PENDING → PROCESSING → READY

## Search Flow

1. User submits a search query
2. Query is embedded using the same embedding model
3. Pinecone returns the top-K most similar vectors
4. Results are returned with document metadata and similarity scores

## Configuration

- **Pinecone**: Set `PINECONE_API_KEY` and `PINECONE_INDEX` in API env
- **OpenAI**: Set `OPENAI_API_KEY` for embedding generation
