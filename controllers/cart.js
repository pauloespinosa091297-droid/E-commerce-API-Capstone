const Cart = require("../models/Cart");
const { errorHandler } = require("../auth");

module.exports.getCart = (req, res) => {
    return Cart.findOne({ userId: req.user.id })
    .then(userCart => {
        if (!userCart) {
            return res.status(200).send({ 
                cart: { cartItems: [], totalPrice: 0 } 
            });
        }
        res.status(200).send({ cart: userCart });
    })
    .catch(err => {
        console.error("Server Error:", err);
        res.status(500).send({ message: "Internal Error" });
    });
};

module.exports.addToCart = (req,res) => {

	return Cart.findOne({ userId: req.user.id })
	.then(cart => {
		if (!cart) {

			// If no cart, add new cart
			let newCart = new Cart({
				userId: req.user.id,
				cartItems: [{
					productId: req.body.productId,
					quantity: req.body.quantity,
					subtotal: req.body.subtotal
				}],
				totalPrice: req.body.subtotal
			});

			return newCart.save()
			.then(result => res.status(201).send(result));
		}

		// Check if item already exist
		let existingItemIndex = cart.cartItems.findIndex(
			item => item.productId.toString() === req.body.productId
		);

		// If existing, update quantity and subtotal
		if (existingItemIndex !== -1) {

			cart.cartItems[existingItemIndex].quantity += req.body.quantity;
			cart.cartItems[existingItemIndex].subtotal += req.body.subtotal;

		} else {
			// Else, add new product to cartItems
			cart.cartItems.push({
				productId: req.body.productId,
				quantity: req.body.quantity,
				subtotal: req.body.subtotal
			});
		}

		// Update totalPrice
		cart.totalPrice = cart.cartItems.reduce(
			(total, item) => total + item.subtotal,
			0
		);

		return cart.save()
		.then(result => res.status(200).send({
				message: "Item added to cart successfully",
				cart: result
			}
		));
	})
	.catch(err => errorHandler(err,req,res))

}

module.exports.updateProductQty = (req,res) => {

	return Cart.findOne({ userId: req.user.id })
	.then(cart => {

		if(!cart) {
			return res.status(404).send({
				message: 'Cart not found'
			});
		}
		// Check if product exists in cartItems
		const itemIndex = cart.cartItems.findIndex(
			item => item.productId.toString() === req.body.productId
		);

		// If productId not found
		if (itemIndex === -1) {
			return res.status(404).send({
				message: "Item not found in cart"
			});
		}

		// If found, update quantity and subtotal
		const pricePerUnit = cart.cartItems[itemIndex].subtotal / (cart.cartItems[itemIndex].quantity || 1);

		cart.cartItems[itemIndex].quantity = req.body.newQuantity;
		cart.cartItems[itemIndex].subtotal = pricePerUnit * req.body.newQuantity;

		// Update totalPrice
		cart.totalPrice = cart.cartItems.reduce(
			(total, item) => total + item.subtotal,
			0
		);

		return cart.save()
		.then(updatedCart => res.status(200).send({
				message: "Item quantity updated successfully",
				updatedCart: updatedCart
			}
		));
	})
	.catch(err => errorHandler(err,req,res))

}

module.exports.removeFromCart = (req,res) => {

	return Cart.findOne({ userId: req.user.id })
	.then(cart => {

		if(!cart){
			return res.status(404).send({
				message: "Cart not found"
			});
		}

		const itemIndex = cart.cartItems.findIndex(
			item => item.productId.toString() === req.params.productId
		);

		if(itemIndex === -1) {
			return res.status(404).send({
				message: "Item not found in cart"
			});
		}

		// Remove item
		cart.cartItems.splice(itemIndex, 1);

		// Update totalPrice
		cart.totalPrice = cart.cartItems.reduce(
			(total, item) => total + item.subtotal,
			0
		);

		return cart.save()
		.then(updatedCart => res.status(200).send({
				message: "Item removed from cart successfully",
				updatedCart: updatedCart
			}
		));
	})
	.catch(err => errorHandler(err,req,res))
}

module.exports.clearCart = (req,res) => {

	return Cart.findOne({ userId: req.user.id })
	.then(cart => {

		if(!cart){
			return res.status(404).send({
				message: "Cart not found"
			});
		}

		cart.cartItems = [];
		cart.totalPrice = 0;

		return cart.save()
		.then(updatedCart => res.status(200).send({
				message: "Cart cleared successfully",
				updatedCart: updatedCart
			}
		));
	})
	.catch(err => errorHandler(err,req,res))
}