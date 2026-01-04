const Category = require('../models/category');
const { errorHandler } = require('../helpers/dbErrorHandler');
const { request, response } = require('express');

exports.create = async (request, response) => {
    try {
        const category = new Category(request.body);
        const data = await category.save();
        response.json({ data });
    } catch (err) {
        return response.status(400).json({
            error: errorHandler(err)
        });
    }
};

exports.categoryById = async (request, response, next, id) => {
    try {
        const category = await Category.findById(id).exec();
        if (!category) {
            return response.status(400).json({
                error: "Category not found."
            });
        }
        request.category = category;
        next();
    } catch (err) {
        return response.status(400).json({
            error: "Category does not exist."
        });
    }
};

exports.read = (request, response) => {
    return response.json(request.category);
}

exports.update = async (request, response) => {
    try {
        const category = request.category;
        category.name = request.body.name;
        const data = await category.save();
        response.json(data);
    } catch (err) {
        return response.status(400).json({
            error: errorHandler(err)
        });
    }
};

exports.remove = async (request, response) => {
    try {
        const category = request.category;
        await category.deleteOne();
        response.json({
            message: "Category deleted."
        });
    } catch (err) {
        return response.status(400).json({
            error: errorHandler(err)
        });
    }
};

exports.list = async (request, response) => {
    try {
        const data = await Category.find().exec();
        response.json(data);
    } catch (err) {
        return response.status(400).json({
            error: errorHandler(err)
        });
    }
};