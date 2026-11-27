import Category from "../../modules/category/category.model.js";

// CREATE CATEGORY
export const createCategory = async (data) => {
    const { name, description } = data;

    if (!name || !name.trim()) {
        const error = new Error("Category name is required");
        error.statusCode = 400;
        throw error;
    }

    const existingCategory = await Category.findOne({
        name: name.trim()
    });

    if (existingCategory) {
        const error = new Error("Category already exists");
        error.statusCode = 409;
        throw error;
    }

    return await Category.create({
        name: name.trim(),
        description: description || ""
    });
};

// GET ALL CATEGORIES
export const getAllCategories = async () => {
    return await Category.find().sort({ createdAt: -1 });
};

// GET CATEGORY BY ID
export const getCategoryById = async (id) => {
    const category = await Category.findById(id);

    if (!category) {
        const error = new Error("Category not found");
        error.statusCode = 404;
        throw error;
    }

    return category;
};

// UPDATE CATEGORY
export const updateCategory = async (id, data) => {
    const category = await Category.findByIdAndUpdate(
        id,
        {
            name: data.name,
            description: data.description
        },
        { new: true, runValidators: true }
    );

    if (!category) {
        const error = new Error("Category not found");
        error.statusCode = 404;
        throw error;
    }

    return category;
};

// DELETE CATEGORY (SOFT DELETE)
export const deleteCategory = async (id) => {
    const category = await Category.findByIdAndUpdate(
        id,
        { isActive: false },
        { new: true }
    );

    if (!category) {
        const error = new Error("Category not found");
        error.statusCode = 404;
        throw error;
    }

    return category;
};