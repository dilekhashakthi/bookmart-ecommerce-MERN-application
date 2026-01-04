const { Order } = require("../models/order");
const { errorHandler } = require("../helpers/dbErrorHandler");

exports.orderById = (request, response, next, id) => {
    Order.findById(id)
        .populate('products.product', 'name price')
        .exec((err, order) => {
            if (err || !order) {
                return response.status(400).json({
                    error: errorHandler(err)
                });
            }
            request.order = order;
            next();
        })
};

exports.create = (request, response) => {
    request.body.order.user = request.profile
    const order = new Order(request.body.order)
    order.save((error, data) => {
        if (error) {
            return response.status(400).json({
                error: errorHandler(error)
            })
        }
        response.json(data);
    })
};

exports.listOrders = (request, response) => {
    Order.find()
        .populate("user", "_id name address")
        .sort("-created")
        .exec((err, orders) => {
            if (err) {
                return response.status(400).json({
                    error: errorHandler(error)
                });
            }
            response.json(orders);
        })
};

exports.updateOrderStatus = (request, response) => {
    Order.update(
        { _id: request.body.orderId },
        { $set: { status: request.body.status } },
        (err, order) => {
            if (err) {
                return response.status(400).json({
                    error: errorHandler(err)
                });
            }
            response.json(order);
        }
    );
};