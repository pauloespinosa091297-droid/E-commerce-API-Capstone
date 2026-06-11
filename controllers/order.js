const Order = require("../models/Order");
const Cart = require("../models/Cart");
const { errorHandler } = require("../auth");

module.exports.createOrder = (req, res) => {

    return Cart.findOne({ userId: req.user.id })
    .then(cart => {
        if (!cart) {
            return res.status(404).send({ message: "Cart not found" });
        }
        if (cart.cartItems.length === 0) {
            return res.status(400).send({ message: "No items to checkout" });
        }

       
        let newOrder = new Order({
            userId: req.user.id,
            productsOrdered: cart.cartItems,
            totalPrice: cart.totalPrice
        });

     
        return newOrder.save()
        .then(userOrder => {
            
            return Cart.findOneAndDelete({ userId: req.user.id })
            .then(() => {
                return res.status(201).send({
                    message: "Ordered Successfully",
                    order: userOrder
                });
            });
        });
    })
    .catch(err => errorHandler(err, req, res));
};

module.exports.getUserOrders = (req,res) => {

	return Order.find({ userId: req.user.id })
	.then(userOrder => {

		if(!userOrder) {
			return res.status(404).send({
				message: "User has no Orders"
			});
		} else {
			return res.status(200).send({
				orders: userOrder
			});
		}
	})
	.catch(err => errorHandler(err,req,res))
}

module.exports.getAllOrders = (req,res) => {

	return Order.find({})
	.then(orders => {

		if(!orders || orders.length === 0) {
			return res.status(404).send({
				message: "No orders found"
			});
		} else {
			return res.status(200).send({
				orders: orders
			});
		}
	})
	.catch(err => errorHandler(err,req,res))
}