const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
    {
        foodId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Food",
            required: [true, "Food ID is required"],
        },
        name: {
            type: String,
            required: [true, "Food name is required"],
            trim: true,
        },
        price: {
            type: Number,
            required: [true, "Food price is required"],
            min: [0, "Price cannot be negative"],
        },
        quantity: {
            type: Number,
            required: [true, "Quantity is required"],
            min: [1, "Quantity must be at least 1"],
            validate: {
                validator: Number.isInteger,
                message: "Quantity must be a whole number",
            },
        },
        subtotal: {
            type: Number,
            required: [true, "Subtotal is required"],
            min: [0, "Subtotal cannot be negative"],
        },
    },
    { _id: false },
);

const orderSchema = new mongoose.Schema({
    customerName: {
        type: String,
        required: [true, "Customer name is required"],
        trim: true,
        minlength: [2, "Customer name must be at least 2 characters"],
    },
    email: {
        type: String,
        required: [true, "Email address is required"],
        trim: true,
        lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"],
    },
    phone: {
        type: String,
        required: [true, "Phone number is required"],
        trim: true,
        validate: {
            validator: (value) => {
                const digits = value.replace(/\D/g, "");
                return /^[+\d\s().-]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
            },
            message: "Enter a valid phone number",
        },
    },
    address: {
        type: String,
        required: [true, "Delivery address is required"],
        trim: true,
        minlength: [5, "Delivery address must be at least 5 characters"],
    },
    items: {
        type: [orderItemSchema],
        required: [true, "At least one order item is required"],
        validate: {
            validator: (items) => items.length > 0,
            message: "An order must contain at least one item",
        },
    },
    totalAmount: {
        type: Number,
        required: [true, "Order total is required"],
        min: [0, "Order total cannot be negative"],
    },
    status: {
        type: String,
        default: "Placed",
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model("Order", orderSchema);
