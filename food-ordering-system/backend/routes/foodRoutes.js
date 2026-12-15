const express = require("express");
const {
    getFoods,
    getFoodById,
    addFood,
    deleteFood,
} = require("../controllers/foodController");

const router = express.Router();

router.get("/", getFoods);
router.get("/:id", getFoodById);
router.post("/", addFood);
router.delete("/:id", deleteFood);

module.exports = router;
