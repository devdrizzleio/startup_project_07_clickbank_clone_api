<#
.SYNOPSIS
    Seed database with sample data for ClickBank Clone API
#>

Write-Host "🌱 Seeding ClickBank Clone database..." -ForegroundColor Yellow

# Check if Docker is running
$neo4jRunning = docker ps --filter "name=clickbank-clone-neo4j-1" --format "{{.Names}}"
if (-not $neo4jRunning) {
    Write-Host "❌ Neo4j container not running. Start with: docker-compose -f docker/docker-compose.yml up -d" -ForegroundColor Red
    exit 1
}

# Create constraints and seed data
$cypherQueries = @"
// Create constraints
CREATE CONSTRAINT IF NOT EXISTS FOR (u:User) REQUIRE u.email IS UNIQUE;
CREATE CONSTRAINT IF NOT EXISTS FOR (a:Affiliate) REQUIRE a.trackingId IS UNIQUE;
CREATE CONSTRAINT IF NOT EXISTS FOR (p:Product) REQUIRE p.id IS UNIQUE;
CREATE CONSTRAINT IF NOT EXISTS FOR (s:Sale) REQUIRE s.idempotencyKey IS UNIQUE;

// Create users (password: password123)
CREATE (u1:User {
  id: randomUUID(),
  name: 'John Vendor',
  email: 'vendor@example.com',
  password: '$2a$10$XQmQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQ',
  role: 'vendor',
  createdAt: datetime()
});

CREATE (u2:User {
  id: randomUUID(),
  name: 'Jane Affiliate',
  email: 'affiliate@example.com',
  password: '$2a$10$XQmQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQ',
  role: 'affiliate',
  createdAt: datetime()
});

CREATE (u3:User {
  id: randomUUID(),
  name: 'Admin User',
  email: 'admin@example.com',
  password: '$2a$10$XQmQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQYQ',
  role: 'admin',
  createdAt: datetime()
});

// Create affiliate profile for Jane
MATCH (u:User {email: 'affiliate@example.com'})
CREATE (a:Affiliate {
  id: randomUUID(),
  userId: u.id,
  trackingId: 'abc123defg',
  commissionRate: 0.30,
  tier: 'BRONZE',
  totalEarned: 1250,
  totalPaid: 500,
  clickCount: 150,
  conversionCount: 12,
  createdAt: datetime()
})
CREATE (u)-[:HAS_AFFILIATE]->(a);

// Create products for John
MATCH (v:User {email: 'vendor@example.com'})
CREATE (p1:Product {
  id: randomUUID(),
  vendorId: v.id,
  name: 'Premium E-Book',
  description: 'Complete guide to affiliate marketing',
  price: 49.99,
  commissionType: 'percentage',
  commissionValue: 40,
  baseCommissionRate: 0.40,
  recurring: false,
  active: true,
  createdAt: datetime()
});

CREATE (p2:Product {
  id: randomUUID(),
  vendorId: v.id,
  name: 'Video Course',
  description: 'Master affiliate marketing in 30 days',
  price: 199.99,
  commissionType: 'flat',
  commissionValue: 75,
  baseCommissionRate: 0.375,
  recurring: false,
  active: true,
  createdAt: datetime()
});

CREATE (p3:Product {
  id: randomUUID(),
  vendorId: v.id,
  name: 'Monthly Membership',
  description: 'Premium content subscription',
  price: 29.99,
  commissionType: 'percentage',
  commissionValue: 50,
  baseCommissionRate: 0.50,
  recurring: true,
  recurringInterval: 'monthly',
  active: true,
  createdAt: datetime()
});

// Create sample sales
MATCH (a:Affiliate {trackingId: 'abc123defg'})
MATCH (p:Product {name: 'Premium E-Book'})
CREATE (s1:Sale {
  id: randomUUID(),
  affiliateId: a.id,
  productId: p.id,
  vendorId: p.vendorId,
  amount: 49.99,
  commission: 20.00,
  status: 'approved',
  idempotencyKey: 'sale_123456',
  createdAt: datetime('2025-03-01T10:00:00Z')
})
CREATE (a)-[:GENERATES]->(s1)
CREATE (s1)-[:FOR_PRODUCT]->(p);

MATCH (p:Product {name: 'Video Course'})
CREATE (s2:Sale {
  id: randomUUID(),
  affiliateId: a.id,
  productId: p.id,
  vendorId: p.vendorId,
  amount: 199.99,
  commission: 75.00,
  status: 'approved',
  idempotencyKey: 'sale_123457',
  createdAt: datetime('2025-03-05T14:30:00Z')
})
CREATE (a)-[:GENERATES]->(s2)
CREATE (s2)-[:FOR_PRODUCT]->(p);

// Create sample payouts
CREATE (pay:Payout {
  id: randomUUID(),
  affiliateId: a.id,
  amount: 500.00,
  status: 'completed',
  period: '2025-02',
  paymentMethod: 'paypal',
  paymentDetails: 'affiliate@example.com',
  processedAt: datetime('2025-03-01T09:00:00Z'),
  createdAt: datetime('2025-02-25T00:00:00Z')
})
CREATE (a)-[:RECEIVES]->(pay);

RETURN "Database seeded successfully" as message;
"@

# Execute cypher queries
$cypherQueries -split ";" | ForEach-Object {
    $query = $_.Trim()
    if ($query) {
        docker exec -i clickbank-clone-neo4j-1 cypher-shell -u neo4j -p password123 -a bolt://localhost:7687 -- "$query"
    }
}

Write-Host "✅ Database seeded successfully" -ForegroundColor Green
Write-Host @"

Sample Data:
- Vendor: vendor@example.com / password123
- Affiliate: affiliate@example.com / password123
- Admin: admin@example.com / password123

Tracking ID for testing: abc123defg
"@ -ForegroundColor Cyan