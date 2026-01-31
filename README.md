# Inventory Database + APIs

Node.js/Express API for managing supplier inventory with MongoDB.

## Setup

```bash
npm install
npm start
```

Server runs on `http://localhost:5000`

## API Endpoints

### POST /supplier
Create a supplier
```json
{"name": "Tech Co", "city": "New York"}
```

### POST /inventory
Create inventory item
```json
{"supplier_id": "<id>", "product_name": "Laptop", "quantity": 50, "price": 999.99}
```

Validation: supplier must exist, quantity >= 0, price > 0

### GET /inventory
Get all inventory grouped by supplier, sorted by total value (quantity × price)

## Database

**Suppliers:** id, name, city, createdAt

**Inventory:** id, supplier_id, product_name, quantity, price, createdAt

## PowerShell Commands

```powershell
# Create supplier
$json = '{"name":"Tech Supplies","city":"New York"}'
Invoke-WebRequest -Uri http://localhost:5000/supplier -Method POST -Headers @{"Content-Type"="application/json"} -Body $json

# Create inventory (use supplier_id from response)
$json = '{"supplier_id":"<id>","product_name":"Laptop","quantity":50,"price":999.99}'
Invoke-WebRequest -Uri http://localhost:5000/inventory -Method POST -Headers @{"Content-Type"="application/json"} -Body $json

# Get all inventory
Invoke-WebRequest -Uri http://localhost:5000/inventory -Method GET
```

## Features

 Suppliers & Inventory tables
 POST /supplier endpoint
 POST /inventory with validation
 GET /inventory grouped by supplier, sorted by total value
 One supplier → Many inventory items relationship
