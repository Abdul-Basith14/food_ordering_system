const assert = require("node:assert/strict");
const test = require("node:test");
const mongoose = require("mongoose");
const Food = require("../models/Food");
const Order = require("../models/Order");
const {
    createOrder,
    getOrders,
    getOrderById,
} = require("../controllers/orderController");

const createResponse = () => ({
    statusCode: 200,
    body: null,
    status(statusCode) {
        this.statusCode = statusCode;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    },
});

test("createOrder uses database prices and calculates order totals", async () => {
    const foodId = new mongoose.Types.ObjectId();
    const originalFind = Food.find;
    const originalCreate = Order.create;
    let savedOrder;

    Food.find = async () => [
        {
            _id: foodId,
            name: "Veg Burger",
            price: 120,
        },
    ];
    Order.create = async (orderData) => {
        savedOrder = orderData;
        return { ...orderData, _id: new mongoose.Types.ObjectId() };
    };

    try {
        const response = createResponse();
        await createOrder(
            {
                body: {
                    customerName: "Asha Rao",
                    email: "ASHA@example.com",
                    phone: "+91 9876543210",
                    address: "12 Garden Road, Bengaluru",
                    items: [
                        {
                            foodId: foodId.toString(),
                            name: "Forged item name",
                            price: 1,
                            quantity: 2,
                        },
                    ],
                },
            },
            response,
        );

        assert.equal(response.statusCode, 201);
        assert.equal(savedOrder.email, "asha@example.com");
        assert.equal(savedOrder.items[0].name, "Veg Burger");
        assert.equal(savedOrder.items[0].price, 120);
        assert.equal(savedOrder.items[0].quantity, 2);
        assert.equal(savedOrder.items[0].subtotal, 240);
        assert.equal(savedOrder.totalAmount, 240);
    } finally {
        Food.find = originalFind;
        Order.create = originalCreate;
    }
});

test("createOrder rejects invalid quantities before querying foods", async () => {
    const foodId = new mongoose.Types.ObjectId();
    const originalFind = Food.find;
    let foodLookupCalled = false;
    Food.find = async () => {
        foodLookupCalled = true;
        return [];
    };

    try {
        const response = createResponse();
        await createOrder(
            {
                body: {
                    customerName: "Asha Rao",
                    email: "asha@example.com",
                    phone: "+91 9876543210",
                    address: "12 Garden Road, Bengaluru",
                    items: [{ foodId: foodId.toString(), quantity: 0 }],
                },
            },
            response,
        );

        assert.equal(response.statusCode, 400);
        assert.equal(foodLookupCalled, false);
    } finally {
        Food.find = originalFind;
    }
});

test("createOrder rejects foods that are missing or unavailable", async () => {
    const foodId = new mongoose.Types.ObjectId();
    const originalFind = Food.find;
    Food.find = async () => [];

    try {
        const response = createResponse();
        await createOrder(
            {
                body: {
                    customerName: "Asha Rao",
                    email: "asha@example.com",
                    phone: "+91 9876543210",
                    address: "12 Garden Road, Bengaluru",
                    items: [{ foodId: foodId.toString(), quantity: 1 }],
                },
            },
            response,
        );

        assert.equal(response.statusCode, 400);
        assert.match(response.body.message, /unavailable or no longer exist/);
    } finally {
        Food.find = originalFind;
    }
});

test("getOrders sorts results newest first", async () => {
    const originalFind = Order.find;
    const orders = [{ _id: new mongoose.Types.ObjectId() }];
    Order.find = () => ({
        sort(sortOrder) {
            assert.deepEqual(sortOrder, { createdAt: -1 });
            return Promise.resolve(orders);
        },
    });

    try {
        const response = createResponse();
        await getOrders({}, response);

        assert.equal(response.statusCode, 200);
        assert.deepEqual(response.body.data, orders);
    } finally {
        Order.find = originalFind;
    }
});

test("getOrderById rejects malformed IDs without querying MongoDB", async () => {
    const originalFindById = Order.findById;
    let lookupCalled = false;
    Order.findById = async () => {
        lookupCalled = true;
        return null;
    };

    try {
        const response = createResponse();
        await getOrderById({ params: { id: "not-an-object-id" } }, response);

        assert.equal(response.statusCode, 400);
        assert.equal(lookupCalled, false);
    } finally {
        Order.findById = originalFindById;
    }
});
