const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Product Name is Required']
    },
    description: {
        type: String,
        required: [true, 'Product Description is Required']
    },
    category: {
        type: String,
        required: [true, 'Category is Required'],
        default: 'Lifestyle' 
    },
    price: {
        type: Number,
        required: [true, 'Product Price is Required']
    },
 
    imageLink: {
        type: String,
        default: 'https://placehold.co/600x400?text=No+Image'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    createdOn: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Product', productSchema);