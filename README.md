# CloudWise — Problem 2
Shubham Jayswal · 2500320101136

Model hourly loads, compare cloud bills and evaluate deployment choices.

## System parameters
See public/rates.js. Minimum 1 instance at 70% utilization, 1 hour startup, 24 hours repeated 30 days. Small/medium/large support 100/200/400 requests per second at ₹4/8/16 per hour. Reserve peak for 720 hours at 40% off. PaaS ₹6/h at 150 requests/s, one addition per hour. SaaS ₹150/user. Each 400 requests/s local server costs ₹240000 over 36 months plus ₹3000/month. All plans include ₹2/GB storage and ₹5/GB outbound.
Each simulated day starts cold. Active hours determine measured charges. Fixed waste uses needed hours. Savings include delayed capacity. Physical overload and 70% target misses are shown separately. Mixed plans assume forecast demand and break-even uses upfront purchase.

## Technical architecture
![Deployment design](db/Architecture.png)

Vercel static hosting serves the UI. Stateless Node functions (PaaS) calculate estimates and authorize saves. Neon (managed Postgres) persists inputs. No object storage. Shared links grant read access. Use fictional data only.

## Proof of zero cost
Use Vercel Hobby, Neon Free and public GitHub. Confirm free quotas and card-free setup before declaring. ABES prices are fictional.

## Scaling to 800 users
Live preview runs in the browser. Vercel can scale independent estimate requests. Concurrent writes may hit database limits first. Pool connections, paginate lists and rate limit writes. Load capacity has not been measured.

## Setup and API
Node 22+, npm install, npm test, npm start. Open http://127.0.0.1:3000. Copy .env.example to .env and configure DATABASE_URL, REVIEW_KEY, ROLL_NO and GIT_COMMIT (fallback for VERCEL_GIT_COMMIT_SHA). Run db/schema.sql once. Keep secrets server-side. Deploy the root with public as output directory.

POST /api/estimate accepts:
```json
{"users":150,"storageGB":30,"transferGB":80,"traffic":[8,5,4,4,5,12,20,60,96,170,240,156,130,180,230,151,91,65,57,38,24,17,13,8],"vmSize":"small","osControl":false,"standard":false,"campusData":true,"external":true,"community":false}
```
Returns recommendation, five itemized costs, hourly capacity, mixed plan and cash flow. Invalid input returns 400. GET /health returns roll_no, problem and commit. GET /api/plans and POST /api/plans (title and inputs) require Authorization Bearer REVIEW_KEY. GET /api/plans?id=UUID reads a shared plan. Sign out clears the in-memory code. Print > Save as PDF exports results.

## Important links
[Repository](https://github.com/shubhamabescse27/cloudwise) · [Live dashboard](https://cloudwise-abes-1136.vercel.app) · [Health](https://cloudwise-abes-1136.vercel.app/health) · Demo recording pending.

## Declaration
ChatGPT generated the implementation, tests, architecture and documentation. Student review, testing and individual declaration remain with the student.
