import express from "express";
import * as categoryController from "../../controllers/category/category.js";
import authMiddleware from "../../middleware/auth.js";

const router = express.Router();

console.log("Middleware:", typeof authMiddleware);

console.log("Create:", typeof categoryController.createCategory);
console.log("Get All:", typeof categoryController.getAllCategories);
console.log("Get By ID:", typeof categoryController.getCategoryById);
console.log("Update:", typeof categoryController.updateCategory);
console.log("Delete:", typeof categoryController.deleteCategory);

router.post("/", authMiddleware, categoryController.createCategory);
router.get("/", authMiddleware, categoryController.getAllCategories);
router.get("/:id", authMiddleware, categoryController.getCategoryById);
router.put("/:id", authMiddleware, categoryController.updateCategory);
router.delete("/:id", authMiddleware, categoryController.deleteCategory);

export default router;