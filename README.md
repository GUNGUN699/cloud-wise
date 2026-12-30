# CloudWise 

Cloud service recommendation, monthly cost estimator, and 24-hour elasticity simulator built with **Next.js**, **Neon Postgres**, **Recharts**, and **Lucide Icons**.

## Student Details
- **Name:** Gungun Kumari
- **Roll Number:** 2500320100515
- **Problem Statement:** CloudWise – Service Model Recommendation, Cost Comparison & Elasticity Simulation

## Live Links
- **Live App:** https://cloud-wise-kappa.vercel.app/
- **Health Endpoint:** https://cloud-wise-kappa.vercel.app/health
- **GitHub Repo:** https://github.com/GUNGUN699/cloud-wise

## Features
- **Service & Deployment Recommendation:** Suggests `IaaS` / `PaaS` / `SaaS` and `Public` / `Hybrid` based on active users, OS-level control needs, and campus data residency constraints.
- **Cost Comparison (INR / 30 days):** Compares On-Demand IaaS, Reserved IaaS, PaaS App Instances, SaaS Subscription, and On-Premise Server costs (Compute + Storage + Egress).
- **24-Hour Elasticity Simulation:** Interactive chart comparing fixed peak provisioning vs. elastic auto-scaling, along with waste avoided (%) and estimated monthly savings.
- **Persistent Scenarios:** Saves workload simulations directly to **Neon Postgres** via `/api/scenarios`.
- **Health Check Endpoint:** Exposes project metadata (`roll_no`, `problem`, `commit`) at `/health`.

## Tech Stack
- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Charts & Icons:** Recharts, Lucide React
- **Backend:** Next.js Route Handlers (`/api/estimate`, `/api/scenarios`, `/health`)
- **Database:** Neon Serverless Postgres (`@neondatabase/serverless`)
- **Deployment:** Vercel

## API Endpoints
| Endpoint | Method | Description |
| --- | --- | --- |
| `/health` | `GET` | Returns project health & submission metadata |
| `/api/estimate` | `POST` | Computes recommendation, cost table, and 24-hour elasticity data |
| `/api/scenarios` | `GET` | Fetches saved scenarios from Neon Postgres |
| `/api/scenarios` | `POST` | Saves a new workload scenario to Neon Postgres |

## Local Setup

1. Clone the repository:
   ```bash
   git clone [https://github.com/GUNGUN699/cloud-wise.git](https://github.com/GUNGUN699/cloud-wise.git)
   cd cloud-wise

   ## Architecture Diagram

```text
[ User / Evaluator Browser ]
            │
            ▼ (HTTPS)
[ Vercel Edge & Serverless Platform ]
   ├── Next.js Frontend (React, Tailwind CSS, Recharts)
   └── Next.js API Routes
          ├── GET  /health         (Metadata & Health Check)
          ├── POST /api/estimate   (Recommendation, Cost & Elasticity Engine)
          └── GET/POST /api/scenarios
                       │
                       ▼ (DATABASE_URL)
          [ Neon Serverless Postgres ]
              (Stores Saved Scenarios)



              Cloud Services Used for Each Layer
Frontend & Hosting: Vercel (Next.js App Router, React, TypeScript, Tailwind CSS, Recharts)

Backend / API Layer: Vercel Serverless Functions (Next.js Route Handlers: /api/estimate, /api/scenarios, /health)

Database Layer: Neon Serverless PostgreSQL (@neondatabase/serverless)

Version Control & CI/CD: GitHub (auto-deploys to Vercel on push)



             Test Login for Evaluators
Not required — the application is publicly accessible without authentication so evaluators can directly test all features and save scenarios.



            Declaration of AI Tools Used
I used Google Gemini for assistance with code debugging, Vercel/Neon deployment steps, API testing guidance, and formatting the README documentation. All final code review, integration, testing, and deployment were carried out by me.



            Declaration of Own Work
I, Gungun Kumari (Roll No: 2500320100515), declare that the CloudWise project submitted here is my own work, built, tested, and deployed by me for this assignment.
