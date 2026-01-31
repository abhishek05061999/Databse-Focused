const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
require('dotenv').config();

const { Supplier, Inventory } = require('./models');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/inventory_db';

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });

// ============ API ENDPOINTS ============

// POST /supplier - Create a new supplier
app.post('/supplier', async (req, res) => {
  try {
    const { name, city } = req.body;

    // Validation
    if (!name || !city) {
      return res.status(400).json({
        error: 'Name and city are required'
      });
    }

    const supplier = new Supplier({
      name,
      city
    });

    const savedSupplier = await supplier.save();
    res.status(201).json({
      message: 'Supplier created successfully',
      supplier: savedSupplier
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error creating supplier',
      details: error.message
    });
  }
});

// POST /inventory - Create a new inventory item
app.post('/inventory', async (req, res) => {
  try {
    const { supplier_id, product_name, quantity, price } = req.body;

    // Validation
    if (!supplier_id || !product_name || quantity === undefined || !price) {
      return res.status(400).json({
        error: 'supplier_id, product_name, quantity, and price are required'
      });
    }

    // Validate supplier exists
    const supplier = await Supplier.findById(supplier_id);
    if (!supplier) {
      return res.status(400).json({
        error: 'Inventory must belong to a valid supplier'
      });
    }

    // Validate quantity >= 0
    if (quantity < 0) {
      return res.status(400).json({
        error: 'Quantity must be greater than or equal to 0'
      });
    }

    // Validate price > 0
    if (price <= 0) {
      return res.status(400).json({
        error: 'Price must be greater than 0'
      });
    }

    const inventory = new Inventory({
      supplier_id,
      product_name,
      quantity,
      price
    });

    const savedInventory = await inventory.save();
    res.status(201).json({
      message: 'Inventory item created successfully',
      inventory: savedInventory
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error creating inventory item',
      details: error.message
    });
  }
});

// GET /inventory - Get all inventory grouped by supplier, sorted by total value
app.get('/inventory', async (req, res) => {
  try {
    // Aggregation pipeline to group by supplier and calculate total value
    const inventoryBySupplier = await Inventory.aggregate([
      {
        $lookup: {
          from: 'suppliers',
          localField: 'supplier_id',
          foreignField: '_id',
          as: 'supplier'
        }
      },
      {
        $unwind: '$supplier'
      },
      {
        $addFields: {
          itemValue: { $multiply: ['$quantity', '$price'] }
        }
      },
      {
        $group: {
          _id: '$supplier_id',
          supplierName: { $first: '$supplier.name' },
          supplierCity: { $first: '$supplier.city' },
          items: {
            $push: {
              id: '$_id',
              product_name: '$product_name',
              quantity: '$quantity',
              price: '$price',
              itemValue: '$itemValue'
            }
          },
          totalInventoryValue: { $sum: '$itemValue' }
        }
      },
      {
        $sort: { totalInventoryValue: -1 }
      }
    ]);

    res.status(200).json({
      message: 'Inventory grouped by supplier, sorted by total value',
      data: inventoryBySupplier
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error fetching inventory',
      details: error.message
    });
  }
});

// ============ ERROR HANDLING ============

// 404 - Route not found
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.path
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Available endpoints:');
  console.log('  POST   /supplier');
  console.log('  POST   /inventory');
  console.log('  GET    /inventory');
});

module.exports = app;
