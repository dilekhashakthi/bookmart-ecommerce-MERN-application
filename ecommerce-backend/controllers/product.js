const formidable = require('formidable');
const _ = require("lodash");
const fs = require('fs');
const Product = require('../models/product');
const { errorHandler } = require('../helpers/dbErrorHandler');

exports.productById = async (request, response, next, id) => {
    try {
        const product = await Product.findById(id)
            .populate("category")
            .exec();

        if (!product) {
            return response.status(400).json({
                error: "Product not found."
            });
        }

        request.product = product;
        next();
    } catch (err) {
        return response.status(400).json({
            error: "Product not found."
        });
    }
};

exports.read = (request, response) => {
    request.product.photo = undefined;
    return response.json(request.product);
};

exports.create = async (request, response) => {
    try {
        const form = new formidable.IncomingForm();
        form.keepExtensions = true;
        form.maxFileSize = 1 * 1024 * 1024; // 1MB limit

        form.parse(request, async (err, fields, files) => {
            if (err) {
                return response.status(400).json({
                    error: "Image could not be uploaded"
                });
            }

            try {
                // Handle formidable v3 fields (they come as arrays)
                const productFields = {};
                for (let key in fields) {
                    productFields[key] = Array.isArray(fields[key]) ? fields[key][0] : fields[key];
                }

                // Validate required fields AFTER conversion
                const { name, description, price, category, quantity, shipping } = productFields;

                if (!name || !description || !price || !category || !quantity || !shipping) {
                    return response.status(400).json({
                        error: "All fields are required"
                    });
                }

                let product = new Product(productFields);

                // Handle photo file
                if (files.photo) {
                    const photoFile = Array.isArray(files.photo) ? files.photo[0] : files.photo;

                    // Check file size
                    if (photoFile.size > 1000000) {
                        return response.status(400).json({
                            error: "Image should be less than 1mb in size"
                        });
                    }

                    // Get file path and type (v2/v3 compatibility)
                    const photoPath = photoFile.filepath || photoFile.path;
                    const photoType = photoFile.mimetype || photoFile.type;

                    if (photoPath && fs.existsSync(photoPath)) {
                        product.photo.data = fs.readFileSync(photoPath);
                        product.photo.contentType = photoType;
                    }
                }

                // Save product
                const result = await product.save();
                response.json(result);

            } catch (saveErr) {
                console.error('Save error:', saveErr);
                return response.status(400).json({
                    error: errorHandler(saveErr) || saveErr.message || "Product creation failed"
                });
            }
        });

    } catch (err) {
        console.error('Form error:', err);
        return response.status(400).json({
            error: err.message || "Request processing failed"
        });
    }
};

exports.remove = async (request, response) => {
    try {
        let product = request.product;
        const deletedProduct = await product.deleteOne();

        response.json({
            message: "Product deleted successfully."
        });
    } catch (err) {
        return response.status(400).json({
            error: errorHandler(err)
        });
    }
};

exports.update = async (request, response) => {
    try {
        const form = new formidable.IncomingForm();
        form.keepExtensions = true;
        form.maxFileSize = 1 * 1024 * 1024; // 1MB limit

        form.parse(request, async (err, fields, files) => {
            if (err) {
                return response.status(400).json({
                    error: "Image could not be uploaded"
                });
            }

            try {
                // Handle formidable v3 fields (they come as arrays)
                const productFields = {};
                for (let key in fields) {
                    productFields[key] = Array.isArray(fields[key]) ? fields[key][0] : fields[key];
                }

                // Validate required fields AFTER conversion
                // const { name, description, price, category, quantity, shipping } = productFields;

                // if (!name || !description || !price || !category || !quantity || !shipping) {
                //     return response.status(400).json({
                //         error: "All fields are required"
                //     });
                // }

                let product = request.product;
                // Use productFields (converted) instead of fields (raw arrays)
                product = _.extend(product, productFields);

                // Handle photo file
                if (files.photo) {
                    const photoFile = Array.isArray(files.photo) ? files.photo[0] : files.photo;

                    // Check file size
                    if (photoFile.size > 1000000) {
                        return response.status(400).json({
                            error: "Image should be less than 1mb in size"
                        });
                    }

                    // Get file path and type (v2/v3 compatibility)
                    const photoPath = photoFile.filepath || photoFile.path;
                    const photoType = photoFile.mimetype || photoFile.type;

                    if (photoPath && fs.existsSync(photoPath)) {
                        product.photo.data = fs.readFileSync(photoPath);
                        product.photo.contentType = photoType;
                    }
                }

                // Save product
                const result = await product.save();
                response.json(result);

            } catch (saveErr) {
                console.error('Save error:', saveErr);
                return response.status(400).json({
                    error: errorHandler(saveErr) || saveErr.message || "Product update failed"
                });
            }
        });

    } catch (err) {
        console.error('Form error:', err);
        return response.status(400).json({
            error: err.message || "Request processing failed"
        });
    }
};

/*
    * sell / arrival
    * by sell = /products?sortBy=sold&order=desc&limit=4
    * by arrival = /products?sortBy=createdAt&order=desc&limit=4
    * if no params are sent, then all products are returned
*/

exports.list = async (request, response) => {
    try {
        let order = request.query.order ? request.query.order : 'asc';
        let sortBy = request.query.sortBy ? request.query.sortBy : '_id';
        let limit = request.query.limit ? parseInt(request.query.limit) : 6;

        const products = await Product.find()
            .select("-photo")
            .populate("category")
            .sort({ [sortBy]: order })
            .limit(limit)
            .exec();

        response.json(products);
    } catch (err) {
        return response.status(400).json({
            error: "Products not found."
        });
    }
};

/*
    * it will find the products based on the req product category
    * other products that has the same category, will be returned
*/

exports.listRelated = (request, response) => {
    let limit = request.query.limit ? parseInt(request.query.limit) : 6;

    Product.find({ _id: { $ne: request.product }, category: request.product.category })
        .limit(limit)
        .populate("category", "_id name")
        .exec((err, products) => {
            if (err) {
                return response.status(400).json({
                    error: "products not found."
                });
            }
            response.json(products);
        });
}

exports.listCategories = async (request, response) => {
    try {
        const categories = await Product.distinct("category");
        response.json(categories);
    } catch (err) {
        return response.status(400).json({
            error: "Categories not found."
        });
    }
}

/*
    * list products by search
    * we will implement product search in react frontend
    * we will show categories in checkbox and price range in radio buttons
    * as the user clicks on those checkbox and radio buttons
    * we will make api request and show the products to users based on what he wants
*/

// controller
exports.listBySearch = async (request, response) => {
    try {
        const body = request.body || {};

        let order = request.body.order ? request.body.order : "desc";
        let sortBy = request.body.sortBy ? request.body.sortBy : "_id";
        let limit = request.body.limit ? parseInt(request.body.limit) : 100;
        let skip = parseInt(request.body.skip);
        let findArgs = {}

        // console.log(order, sortBy, limit, skip, req.body.filters);
        // console.log("findArgs", findArgs);

        for (let key in request.body.filters) {
            if (request.body.filters[key].length > 0) {
                if (key === "price") {
                    // gte - greater than price [0-10]
                    // lte - less than
                    findArgs[key] = {
                        $gte: request.body.filters[key][0],
                        $lte: request.body.filters[key][1]
                    };
                } else {
                    findArgs[key] = request.body.filters[key];
                }
            }
        }

        const data = await Product.find(findArgs)
            .select("-photo")
            .populate("category")
            .sort([[sortBy, order]])
            .skip(skip)
            .limit(limit)
            .exec();

        response.json({
            size: data.length,
            data
        });

    } catch (err) {
        return response.status(400).json({
            error: "Products not found."
        });
    }
};

exports.photo = (request, response) => {
    if (request.product.photo.data) {
        response.set("Content-Type", request.product.photo.contentType);
        return response.send(request.product.photo.data)
    }
    next();
}

exports.listSearch = async (request, response) => {
    // create query object to hold search value and category value
    const query = {}
    // assign search value to query.name
    if (request.query.search) {
        query.name = { $regex: request.query.search, $options: 'i' }
        // assign category value to query.category
        if (request.query.category && request.query.category !== 'All' && request.query.category !== '') {
            query.category = request.query.category
        }
        // Added console.log to see the final query
        console.log("MongoDB query:", query);
        // find the product based on query object with 2 properties
        // search and category
        try {
            const products = await Product.find(query)
                .select('-photo')
                .populate('category');
            response.json(products);
        } catch (err) {
            console.error("Search error:", err); // Better error logging
            return response.status(400).json({
                error: errorHandler(err)
            })
        }
    } else {
        return response.status(400).json({
            error: "Search query is required"
        })
    }
}

exports.decreaseQuantity = (request, response, next) => {
    let bulkOps = request.body.order.products.map(item => {
        return {
            updateOne: {
                filter: { _id: item._id },
                update: { $inc: { quantity: -item.count, sold: +item.count } }
            }
        };
    });

    Product.bulkWrite(bulkOps, {}, (error, products) => {
        if (error) {
            return response.status(400).json({
                error: "Could not update product"
            });
        }
        next();
    });
}