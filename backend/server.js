const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let products = [
    {
        id: 1,
        name: "Buku Tulis",
        price: 5000,
        stock: 50
    },
    {
        id: 2,
        name: "Pulpen",
        price: 3000,
        stock: 40
    },
    {
        id: 3,
        name: "Pensil",
        price: 2000,
        stock: 60
    }
];

let orders = [];

app.get('/api/products', (req, res) => {
    res.json(products);
});

app.get("/api/products/:id", (req, res) => {
    const product = products.find(
        (item) => item.id === Number(req.params.id));
    if (!product) {
        return res.status(404).json({
            message: "Produk Tidak Ada!"
        });
    }
    res.json(product);
});

app.post("/api/orders", (req, res) => {
    const { customer, items } = req.body;
    if (!customer || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            message: "Data Pesanan tidak Lengkap!"
        });
    }
    let total = 0;
    const orderItems = [];

    for (const item of items) {
        const product = products.find(
            (product) => product.id === Number(item.productId)
        );

        const quantity = Number(item.quantity);

        if (!product || !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                message: "Produk atau Jumlah Barang Kosong!"
            });
        }
        if (product.stock < quantity) {
            return res.status(400).json({
                message: `Stok ${product.name} tidak mencukupi`
            });
        }

        orderItems.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: quantity,
            subtotal: product.price * quantity
        });

        total += product.price * quantity;
    }

    for (const item of orderItems) {
        const product = products.find(
            (product) => product.id === item.productId
        );
        product.stock -= item.quantity;
    }

    const newOrder = {
        id: orders.length + 1,
        customer,
        items: orderItems,
        total,
        date: new Date().toISOString()
    };

    orders.push(newOrder);

    res.status(201).json({
        message: "Order Berhasil dibuat!",
        order: newOrder
    });
});

app.get("/api/orders", (req, res) => {
    res.json(orders);
});

app.listen(3000, () => {
    console.log("Server Berjalan di PORT http://localhost:3000");
});