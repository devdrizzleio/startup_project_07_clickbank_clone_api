# startup_project_07_clickbank_clone_api
"Serverless Affiliate Marketing API (ClickBank Clone) with Neo4j"


# 💰 ClickBank Clone - Affiliate Marketing API

A serverless affiliate marketing platform built with Express.js and Neo4j graph database, designed for high traffic with horizontal scaling.

## ✨ Features

- ✅ **JWT Authentication** (vendor, affiliate, admin roles)
- ✅ **Product Management** with commission types (flat, percentage, tiered)
- ✅ **Affiliate Tracking** with unique tracking links
- ✅ **Click Tracking** and conversion analytics
- ✅ **Commission Calculation** with tiered rates
- ✅ **Idempotent Sale Recording** (prevent duplicates)
- ✅ **Payout Management** with minimum thresholds
- ✅ **Affiliate Tiers** (BRONZE, SILVER, GOLD, PLATINUM)
- ✅ **AWS Serverless Ready**
- ✅ **Kubernetes Deployment** with HPA

## 📚 API Documentation

### Authentication
- `POST /auth/register` - Register user (vendor/affiliate)
- `POST /auth/login` - Login user
- `GET /auth/profile` - Get user profile

### Products (Vendor)
- `GET /products` - List all products
- `GET /products/:id` - Get product details
- `POST /products` - Create product (vendor)
- `GET /products/my/products` - Get vendor's products
- `PATCH /products/:id` - Update product

### Affiliates
- `GET /affiliates/profile` - Get affiliate profile
- `GET /affiliates/sales` - Get affiliate sales
- `GET /affiliates/tiers` - Get tier information
- `POST /affiliates/tracking-link` - Generate tracking link

### Sales
- `POST /sales/record` - Record sale (public, idempotent)
- `GET /sales/vendor` - Get vendor sales
- `PATCH /sales/:id/status` - Update sale status

### Payouts
- `POST /payouts` - Request payout (affiliate)
- `GET /payouts/my` - Get affiliate payouts
- `GET /payouts/pending` - Get pending payouts (admin)
- `POST /payouts/:id/process` - Process payout (admin)

## 🚀 Quick Start

```bash
# Clone and setup
cp .env.example .env
npm install
npm run dev
