const mongoose = require("mongoose");
const Food = require("../models/Food");

const isValidFoodId = (id) => mongoose.isObjectIdOrHexString(id);

const getFoods = async (req, res) => {
    try {
        const foods = await Food.find();
        return res.status(200).json({
            success: true,
            count: foods.length,
            data: foods,
        });
    } catch (error) {
        console.error("Error fetching foods:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch foods",
        });
    }
};

const getFoodById = async (req, res) => {
    const { id } = req.params;

    if (!isValidFoodId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid food ID",
        });
    }

    try {
        const food = await Food.findById(id);

        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: food,
        });
    } catch (error) {
        console.error("Error fetching food:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch food",
        });
    }
};

const addFood = async (req, res) => {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({
            success: false,
            message: "Request body must be a JSON object",
        });
    }

    const { name, price, category } = req.body;
    const missingFields = [];

    if (typeof name !== "string" || !name.trim()) missingFields.push("name");
    if (price === undefined || price === null || price === "") missingFields.push("price");
    if (typeof category !== "string" || !category.trim()) missingFields.push("category");

    if (missingFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: `Required fields are missing: ${missingFields.join(", ")}`,
        });
    }

    try {
        const food = await Food.create(req.body);
        return res.status(201).json({
            success: true,
            data: food,
        });
    } catch (error) {
        if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        console.error("Error adding food:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to add food",
        });
    }
};

const deleteFood = async (req, res) => {
    const { id } = req.params;

    if (!isValidFoodId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid food ID",
        });
    }

    try {
        const food = await Food.findByIdAndDelete(id);

        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Food deleted successfully",
            data: food,
        });
    } catch (error) {
        console.error("Error deleting food:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete food",
        });
    }
};

module.exports = {
    getFoods,
    getFoodById,
    addFood,
    deleteFood,
};
