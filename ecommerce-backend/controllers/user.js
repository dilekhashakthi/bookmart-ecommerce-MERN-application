const { request, response } = require("express");
const { Order } = require("../models/order");
const User = require("../models/user");

exports.userById = async (request, responce, next, id) => {
    try {
        const user = await User.findById(id).exec();

        if (!user) {
            return responce.status(400).json({
                error: "User not found"
            });
        }

        request.profile = user;
        next();

    } catch (err) {
        return responce.status(400).json({
            error: "User not found"
        });
    }
}

exports.read = (request, response) => {
    request.profile.hashed_password = undefined;
    request.profile.salt = undefined;
    return response.json(request.profile);

};

exports.update = async (request, response) => {
    try {
        const user = await User.findOneAndUpdate(
            { _id: request.profile._id },
            { $set: request.body },
            { new: true }
        );

        if (!user) {
            return response.status(400).json({
                error: "User not found."
            });
        }

        user.hashed_password = undefined;
        user.salt = undefined;
        response.json(user);

    } catch (err) {
        return response.status(400).json({
            error: "You are not authorized to perform this action."
        });
    }
}

exports.addOrderToUserHistory = (request, response, next) => {
    let history = []

    request.body.order.products.forEach((item) => {
        history.push({
            _id: item._id,
            name: item.name,
            description: item.description,
            category: item.category,
            quantity: item.count,
            transaction_id: request.body.order.transaction_id,
            amount: request.body.order.amount
        })
    })

    User.findOneAndUpdate(
        { _id: request.profile._id },
        { $push: { history: history } },
        { new: true },
        (error, data) => {
            if (error) {
                return response.status(400).json({
                    error: 'Could not update user purchase history'
                })
            }
            next();
        }
    )
}