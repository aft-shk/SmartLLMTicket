


# Support Ticket System

A full-stack Support Ticket System built with:

* **Django + Django REST Framework**
* **PostgreSQL**
* **React**
* **OpenAI API (LLM-based classification)**
* **Docker + Docker Compose**

The system allows users to create, manage, filter, and analyze support tickets with AI-assisted categorization and priority suggestion.

---

# How to Run

### Prerequisites

* Docker Desktop installed and running

### Set OpenAI API Key

```bash
export OPENAI_API_KEY=your_key_here
```

### Start the Application

```bash
docker compose up --build
```

### 4️⃣ Access the App

Frontend:
[http://localhost:3000](http://localhost:3000)

Backend API:
[http://localhost:8000/api/](http://localhost:8000/api/)

---

# Architecture Overview

Frontend (React)
→ communicates with
Backend (Django REST API)
→ connects to
PostgreSQL Database

LLM classification is handled by a custom backend endpoint before ticket submission.

The entire stack is containerized using Docker Compose.

---

# LLM Integration

Endpoint:

```
POST /api/tickets/classify/
```

Workflow:

1. User enters description
2. Frontend calls classify endpoint
3. OpenAI API suggests:

   * Category
   * Priority
4. User can edit suggestions
5. Final submission posts to `/api/tickets/`

### Prompt Design

The prompt is structured to:

* Restrict output to predefined categories and priorities
* Return structured JSON
* Avoid hallucinated values

### Failure Handling

If the LLM call fails:

* The system returns null suggestions
* Ticket submission still works normally
* No application crash

---

# Statistics & Aggregation

The dashboard provides:

* Total tickets
* Open tickets
* Average tickets per day
* Priority breakdown
* Category breakdown

All aggregations are performed at the **database level** using Django ORM `annotate()` and `aggregate()` for efficiency and scalability.

No Python-level loops are used for counting.

---

# Filtering & Search

Supports query parameters:

```
/api/tickets/?status=open
/api/tickets/?priority=high
/api/tickets/?category=billing
/api/tickets/?search=refund
```

Multiple filters can be combined.

---

# Docker Setup

Services:

* db → PostgreSQL 15
* backend → Django API (auto-migrates on startup)
* frontend → React production build served via `serve`

Application runs entirely with:

```
docker compose up --build
```

No manual database setup required.

---

# Design Decisions

* Used DRF ViewSets for clean RESTful structure
* Used custom `@action` for classify endpoint
* Implemented graceful fallback for LLM failures
* Performed DB-level aggregation for scalability
* Used environment variables for sensitive configuration
* Implemented loading states and dynamic UI updates in React

---

#  Future Improvements

* Authentication system
* Pagination
* Ticket assignment to agents
* Rate limiting on classify endpoint
* Caching statistics

---
