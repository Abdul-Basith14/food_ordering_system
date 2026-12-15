const mongoose = require("mongoose");
const Food = require("../models/Food");
const Order = require("../models/Order");

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isValidPhone = (phone) => {
    if (typeof phone !== "string" || !/^[+\d\s().-]+$/.test(phone)) {
        return false;
    }

    const digits = phone.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
};

const createOrder = async (req, res) => {
    const body = req.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return res.status(400).json({
            success: false,
            message: "Request body must be a JSON object",
        });
    }

    const { customerName, email, phone, address, items } = body;

    if (typeof customerName !== "string" || customerName.trim().length < 2) {
        return res.status(400).json({
            success: false,
            message: "A valid customer name is required",
        });
    }

    if (typeof email !== "string" || !isValidEmail(email.trim())) {
        return res.status(400).json({
            success: false,
            message: "A valid email address is required",
        });
    }

    if (!isValidPhone(phone)) {
        return res.status(400).json({
            success: false,
            message: "A valid phone number is required",
        });
    }

    if (typeof address !== "string" || address.trim().length < 5) {
        return res.status(400).json({
            success: false,
            message: "A valid delivery address is required",
        });
    }

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Add at least one item to the order",
        });
    }

    const quantitiesByFoodId = new Map();

    for (const item of items) {
        if (
            !item ||
            typeof item !== "object" ||
            !mongoose.isObjectIdOrHexString(item.foodId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Each order item must have a valid food ID",
            });
        }

        if (!Number.isSafeInteger(item.quantity) || item.quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Each item quantity must be a positive whole number",
            });
        }

        const foodId = item.foodId.toString();
        const combinedQuantity = (quantitiesByFoodId.get(foodId) || 0) + item.quantity;

        if (!Number.isSafeInteger(combinedQuantity)) {
            return res.status(400).json({
                success: false,
                message: "Item quantity is too large",
            });
        }

        quantitiesByFoodId.set(foodId, combinedQuantity);
    }

    try {
        const foodIds = [...quantitiesByFoodId.keys()];
        const foods = await Food.find({
            _id: { $in: foodIds },
            isAvailable: true,
        });
        const foodsById = new Map(foods.map((food) => [food._id.toString(), food]));

        if (foodsById.size !== foodIds.length) {
            return res.status(400).json({
                success: false,
                message: "One or more selected foods are unavailable or no longer exist",
            });
        }

        const orderItems = foodIds.map((foodId) => {
            const food = foodsById.get(foodId);
            const quantity = quantitiesByFoodId.get(foodId);
            const price = Number(food.price);
            const rawSubtotal = price * quantity;

            if (!Number.isFinite(price) || price < 0 || !Number.isFinite(rawSubtotal)) {
                throw new Error("Food price or calculated subtotal is invalid");
            }

            return {
                foodId: food._id,
                name: food.name,
                price,
                quantity,
                subtotal: Number(rawSubtotal.toFixed(2)),
            };
        });

        const totalAmount = Number(
            orderItems.reduce((total, item) => total + item.subtotal, 0).toFixed(2),
        );

        if (!Number.isFinite(totalAmount)) {
            return res.status(400).json({
                success: false,
                message: "Calculated order total is invalid",
            });
        }

        const order = await Order.create({
            customerName: customerName.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim(),
            address: address.trim(),
            items: orderItems,
            totalAmount,
        });

        return res.status(201).json({
            success: true,
            data: order,
        });
    } catch (error) {
        if (
            error instanceof mongoose.Error.ValidationError ||
            error instanceof mongoose.Error.CastError
        ) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        console.error("Error creating order:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to create order",
        });
    }
};

const getOrders = async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            count: orders.length,
            data: orders,
        });
    } catch (error) {
        console.error("Error fetching orders:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch orders",
        });
    }
};

const getOrderById = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid order ID",
        });
    }

    try {
        const order = await Order.findById(id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: order,
        });
    } catch (error) {
        console.error("Error fetching order:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch order",
        });
    }
};

module.exports = {
    createOrder,
    getOrders,
    getOrderById,
};
