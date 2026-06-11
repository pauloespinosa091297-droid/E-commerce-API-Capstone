const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({

	userId: {
		type: mongoose.Schema.Types.ObjectId,
		ref: "User",
		required: true
	},

	productsOrdered: [
		{
			productId: {
				type: mongoose.Schema.Types.ObjectId,
				ref: "Product",
				required: true
			},
			quantity: {
				type: Number,
				required: true
			},
			subtotal: {
				type: Number,
				required: true
			}
		}
	],

	totalPrice: {
		type: Number,
		default: 0
	},

	status: {
		type: String,
		default: "Pending"
	},

	orderedOn: {
		type: Date,
		default: Date.now
	}

})

module.exports = mongoose.model('Order', orderSchema);