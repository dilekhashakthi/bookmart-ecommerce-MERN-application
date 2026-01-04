const User = require("../models/user");
const braintree = require("braintree");
require("dotenv").config()

const gateway = new braintree.BraintreeGateway({
    environment: braintree.Environment.Sandbox,
    merchantId: process.env.BRAINTREE_MERCHANT_ID,
    publicKey: process.env.BRAINTREE_PUBLIC_KEY,
    privateKey: process.env.BRAINTREE_PRIVATE_KEY
})

exports.generateToken = (request, response) => {
    gateway.clientToken.generate({}, function (err, res) {
        if (err) {
            response.status(500).send(err);
        }
        else {
            response.send(res)
        }
    });
}

exports.processPayment = (request, response) => {
    let nonceFromTheClient = request.body.paymentMethodNonce
    let amountFromTheClient = request.body.amount
    // charge
    let newTransaction = gateway.transaction.sale({
        amount: amountFromTheClient,
        paymentMethodNonce: nonceFromTheClient,
        options: {
            submitForSettlement: true
        }
    }, (error, result) => {
        if (error) {
            response.status(500).json(error)
        } else {
            response.json(result)
        }
    })
}
