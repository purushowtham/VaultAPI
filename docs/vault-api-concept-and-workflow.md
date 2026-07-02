# Vault API: Centralized AI Credentials Vault & Intelligent Gateway
### Technical Whitepaper & Architectural Design Document

---

## 1. Executive Summary & Value Proposition

In the modern landscape of AI-driven application development, organizations face significant challenges when integrating multiple Large Language Models (LLMs) across different teams, applications, and environments:
*   **Credential Sprawl:** API keys from OpenAI, Gemini, Groq, Anthropic, and other providers are scattered across multiple codebases, configuration files, and developer machines, creating a massive security attack surface.
*   **Uncontrolled LLM Spending:** Without centralized interceptors, it is extremely difficult to track who is calling which model, audit token consumption in real-time, or estimate operational costs per project.
*   **Missing Rate Limiting:** Third-party client applications or internal rogue scripts can exhaust upstream LLM rate limits or trigger astronomical charges without protection filters.
*   **API Fragmentation:** Developers have to write custom integrations for each provider's distinct SDK and API shape.

**Vault API** solves these issues by acting as a **secure, centralized credentials vault** and a **unified intelligent gateway**. 

```
┌─────────────────┐       ┌───────────────┐       ┌─────────────────┐
│   Developer /   │ ─────>│   Vault API   │ ─────>│   Upstream AI   │
│   Client App    │       │    Gateway    │       │   Providers     │
│ (Uses Vault Key)│       │(Decrypts Keys)│       │ (OpenAI, Groq)  │
└─────────────────┘       └───────────────┘       └─────────────────┘
```

### The Vault API Solution:
1.  **Encrypted Key Vaulting:** Upstream provider API keys are encrypted at rest using AES-256 equivalent keys. Developers never handle the raw provider keys directly in client applications.
2.  **Unified Gateway Interface:** Developers interact with a standard, clean REST endpoint (`/v1/chat/completions`) that handles multi-provider routing on the fly.
3.  **Intelligent Throttling:** Out-of-the-box rate limiting and daily/monthly quotas protect infrastructure and budget limits.
4.  **Centralized Audit Logs & Cost Estimation:** Every single token consumed is estimated and logged, generating rich analytics for projects and organizational workspace owners.

---

## 2. Core Features & Architecture

Vault API is built on a robust enterprise-ready stack:
*   **Backend Engine:** Java 21, Spring Boot 4.1.0, Spring Security (JWT Session Protection).
*   **Data Tier:** PostgreSQL (hosted via Neon Serverless Postgres), JPA/Hibernate.
*   **Performance Throttling:** Bucket4j (in-memory token bucket implementation).
*   **UI Dashboard:** React, Vite, Axios interceptors.

### System Architecture Layout

```mermaid
graph TD
    Client[Developer Client App]
    subgraph Vault API Server
        Auth[Security & API Key Validation]
        Rate[Rate Limiting & Quota Engine]
        Decrypt[Key Decryption Service]
        GatewayService[Intelligent Router]
        DB[(PostgreSQL Database)]
    end
    subgraph AI Providers
        OpenAI[OpenAI Endpoint]
        Gemini[Gemini Endpoint]
        Groq[Groq Endpoint]
    end

    Client -->|1. Request with Vault API Key| Auth
    Auth -->|2. Check Key Status| DB
    Auth -->|3. Validate Quota & Rate Limits| Rate
    Rate -->|4. Allow & Increment Count| GatewayService
    GatewayService -->|5. Fetch & Decrypt Provider Key| Decrypt
    Decrypt -->|Reads Cipher| DB
    GatewayService -->|6. Call Provider API| OpenAI
    GatewayService -->|6. Call Provider API| Gemini
    GatewayService -->|6. Call Provider API| Groq
    GatewayService -->|7. Estimate Tokens & Log Usage| DB
    GatewayService -->|8. Return Unified JSON Response| Client
```

---

## 3. Database Schema & Data Relationships

The data layer enforces strong structural isolation between users, projects, developer keys, and audit logs.

```mermaid
erDiagram
    USERS ||--o{ PROJECTS : owns
    PROJECTS ||--o{ PROVIDER_KEYS : contains
    PROJECTS ||--o{ API_KEYS : issues
    PROJECTS ||--o{ USAGE_LOGS : records
    USERS ||--o{ API_KEYS : manages
    USERS ||--o{ USAGE_LOGS : performs

    USERS {
        uuid id PK
        string fullName
        string email UNIQUE
        string password
        string role
    }

    PROJECTS {
        uuid id PK
        string name
        string description
        uuid owner_id FK
    }

    PROVIDER_KEYS {
        uuid id PK
        string provider "ENUM (OPENAI, GEMINI, GROQ, ANTHROPIC, etc.)"
        string encryptedKey
        string maskedKey
        uuid project_id FK
    }

    API_KEYS {
        uuid id PK
        string keyValue UNIQUE
        boolean active
        integer dailyLimit
        integer monthlyLimit
        integer requestsToday
        integer requestsMonth
        date resetDate
        uuid project_id FK
        uuid user_id FK
    }

    USAGE_LOGS {
        uuid id PK
        string provider
        integer promptTokens
        integer completionTokens
        integer totalTokens
        double estimatedCost
        timestamp createdAt
        uuid project_id FK
        uuid user_id FK
    }
```

### Key Entities:
*   [User.java](file:///Users/bandipurushowtham/VaultAPI/backend/src/main/java/com/vaultapi/backend/entity/User.java): Stores authentication details, names, and user roles.
*   [Project.java](file:///Users/bandipurushowtham/VaultAPI/backend/src/main/java/com/vaultapi/backend/entity/Project.java): Logical workspace container. Users can have multiple projects (e.g. `Finance Chatbot`, `Customer Support AI`).
*   [ProviderKey.java](file:///Users/bandipurushowtham/VaultAPI/backend/src/main/java/com/vaultapi/backend/entity/ProviderKey.java): Holds encrypted API keys for external providers. Securely tied to a specific project.
*   [ApiKey.java](file:///Users/bandipurushowtham/VaultAPI/backend/src/main/java/com/vaultapi/backend/apikey/entity/ApiKey.java): Client-facing developer keys that access the public gateway with strict request limits.
*   [UsageLog.java](file:///Users/bandipurushowtham/VaultAPI/backend/src/main/java/com/vaultapi/backend/analytics/entity/UsageLog.java): The audit ledger recording provider types, tokens, estimated costs, and timestamps.

---

## 4. Architectural Workflows

Vault API coordinates actions across two primary workflows: **The Portal Management Setup** and **The Public API Gateway Request**.

### Workflow A: Portal Management & Configuration
This flow is carried out by the workspace administrator through the web portal:

```
[Administrator] ──> Logs in via JWT Auth ──> Creates Project Workspace
                                                        │
[Developer Key Generated] <── Set Daily/Monthly Quotas ◄┘
         │
[Upstream Provider Key Configured] ──> Encrypted via AES ──> Saved to Database
```

1.  **Register/Login:** The user authenticates against [AuthController.java](file:///Users/bandipurushowtham/VaultAPI/backend/src/main/java/com/vaultapi/backend/controller/AuthController.java) to receive a secure JWT.
2.  **Create Project:** The user provisions a project space.
3.  **Secure Credentials:** The user adds credentials for AI providers (e.g., an OpenAI API key). The backend passes this raw key through [EncryptionService.java](file:///Users/bandipurushowtham/VaultAPI/backend/src/main/java/com/vaultapi/backend/security/crypto/EncryptionService.java) which encrypts the secret before saving to PostgreSQL. A masked representation (`sk-...abcd`) is saved for display.
4.  **Issue Developer API Keys:** The user generates Vault client keys (`vlt_...`) configured with specific daily limits (e.g. 1,000) and monthly limits (e.g. 30,000).

---

### Workflow B: Public API Gateway Request
This flow is run by client applications communicating with the Vault API gateway:

```
[Client Request] (Authorization: Bearer vlt_abc...)
        │
        ▼
[PublicGatewayController] ──> Checks Token Bucket (Refill Rate: 60/min)
        │
        ▼
[RateLimitService] ──> Validates & Increments Daily/Monthly Quotas
        │
        ▼
[GatewayService] ──> Fetches & Decrypts Provider Secret (AES-256)
        │
        ▼
[AIProvider Implementation] ──> Calls Upstream Endpoint (e.g., OpenAI / Gemini)
        │
        ▼
[Usage Service] ──> Estimates Tokens & Log Costs in Background
        │
        ▼
[Client Response] <── Sends Back JSON payload
```

1.  **Request Arrival:** A client sends a POST request containing a Vault API key in the headers to `/v1/chat/completions`.
2.  **Throttling Inspection:** [PublicGatewayController.java](file:///Users/bandipurushowtham/VaultAPI/backend/src/main/java/com/vaultapi/backend/gateway/controller/PublicGatewayController.java) extracts the API key, immediately running a token bucket check (`rateLimitService.consume(...)`). If a client requests faster than 60 requests/minute, an exception is thrown.
3.  **Quota Verification:** [RateLimitService.java](file:///Users/bandipurushowtham/VaultAPI/backend/src/main/java/com/vaultapi/backend/ratelimit/service/RateLimitService.java) reads the key's state from the database:
    *   Resets the daily counter if the date has changed.
    *   Verifies if the current requests exceed `dailyLimit` or `monthlyLimit`.
    *   Increments and commits the request counters to the DB.
4.  **Key Retrieval & Decryption:** [GatewayService.java](file:///Users/bandipurushowtham/VaultAPI/backend/src/main/java/com/vaultapi/backend/gateway/service/GatewayService.java) fetches the corresponding `ProviderKey` for the project. It uses `EncryptionService.decrypt()` to extract the raw secret in-memory.
5.  **Proxy Dispatch:** The request is mapped to the corresponding [AIProvider](file:///Users/bandipurushowtham/VaultAPI/backend/src/main/java/com/vaultapi/backend/gateway/provider/AIProvider.java) adapter (e.g., [OpenAIProvider.java](file:///Users/bandipurushowtham/VaultAPI/backend/src/main/java/com/vaultapi/backend/gateway/provider/impl/OpenAIProvider.java)). The adapter issues a REST request to the provider's API.
6.  **Usage Auditing:** Once the response returns, [UsageService.java](file:///Users/bandipurushowtham/VaultAPI/backend/src/main/java/com/vaultapi/backend/analytics/service/UsageService.java) estimates the token usage (formula: `response_length / 4`) and estimates the cost (formula: `tokens * 0.000001`). The transaction is saved in `UsageLog` for live portal dashboard tracking.
7.  **Final Response:** The client receives a clean unified JSON response.

---

## 5. Security Architecture Detail

Security is the foundational pillar of the Vault API system.

### 5.1 Symmetric Cryptography & Secret Encryption
To prevent upstream provider keys from being exposed during database breaches, Vault API implements AES cryptography in [EncryptionService.java](file:///Users/bandipurushowtham/VaultAPI/backend/src/main/java/com/vaultapi/backend/security/crypto/EncryptionService.java):
*   **Symmetric Key Spec:** Built on the standard **AES (Advanced Encryption Standard)** algorithm.
*   **Key Source:** Injected securely via application properties as `vault.encryption.secret` (256-bit key length recommended).
*   **Encryption Flow:** The input cleartext (raw API key) is converted to bytes, processed by `Cipher.doFinal()`, and Base64-encoded to secure storage.
*   **Decryption Flow:** Encrypted ciphertext is Base64-decoded and run through the cipher in decrypt mode, retrieving the secret key strictly in-memory during gateway proxy routing.

### 5.2 Rate Limiting & Quota Management
To prevent denial of service (DoS) and unexpected bills, Vault API uses a multi-tier throttling policy:
1.  **Rate Throttling (Bucket4j):** 
    *   Every developer API Key has an associated memory-cached token bucket.
    *   Configured with a **capacity of 60 tokens** and a greedy refill rate of **60 tokens per minute** (1 request/second average burst).
    *   Enforced instantaneously at the REST controller entry.
2.  **Daily & Monthly Quotas (Persistent):**
    *   Tracks total successful gateway requests.
    *   Compares current numbers against set database thresholds.
    *   Throws `QuotaExceededException` (mapped to HTTP 429) when boundaries are crossed.

---

## 6. Developer Integration Guide

Integrating an application with Vault API takes just minutes. Developers simply swap the model endpoint URL and headers.

### Request Specification
*   **Method:** `POST`
*   **Endpoint:** `/v1/chat/completions`
*   **Headers:**
    *   `Authorization: Bearer <vlt_your_vault_api_key>`
    *   `Content-Type: application/json`
*   **Body Payload:**
```json
{
  "provider": "OPENAI", 
  "prompt": "Explain Quantum Cryptography in simple terms."
}
```
*(Supported values for `"provider"`: `OPENAI`, `GEMINI`, `GROQ`, `ANTHROPIC`, `MISTRAL`, `COHERE`)*

### cURL Integration Example
```bash
curl -X POST http://localhost:2005/v1/chat/completions \
  -H "Authorization: Bearer vlt_89ad3a776c5b2489c92a" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "GEMINI",
    "prompt": "What are the core benefits of a centralized API Gateway?"
  }'
```

### JSON Response Format
```json
{
  "provider": "GEMINI",
  "response": "Centralizing your API connections provides unified logging, encrypted key storage, custom rate-limiting boundaries, and granular developer auditing..."
}
```

---

## 7. Future Vision & Scaling Path

To move Vault API from an idea expression into a large-scale product, the following additions are recommended:
1.  **Failover & Routing Rules:** Dynamic fallback policies. If OpenAI returns an HTTP 503 error, the gateway can automatically redirect the request to Gemini or Groq.
2.  **Fine-Grained Token Analytics:** Connect directly with upstream response headers (such as `usage.prompt_tokens` and `usage.completion_tokens`) to record exact billing data instead of character-based estimations.
3.  **Distributed Caching:** Utilize Redis for caching gateway responses. Identical prompt requests can return cached values instantly, saving cost and reducing latency to under 10ms.
4.  **Distributed Rate Limiting:** Replace in-memory Bucket4j maps with Redis token buckets to enable seamless horizontal scaling across multiple application instances.
