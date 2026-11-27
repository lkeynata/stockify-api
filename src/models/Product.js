import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required.'],
      trim: true,
      minlength: [2, 'Product name must contain at least 2 characters.'],
      maxlength: [100, 'Product name cannot exceed 100 characters.']
    },
    category: {
      type: String,
      required: [true, 'Product category is required.'],
      trim: true,
      maxlength: [50, 'Category cannot exceed 50 characters.']
    },
    price: {
      type: Number,
      required: [true, 'Product price is required.'],
      min: [0, 'Price cannot be negative.']
    },
    stock: {
      type: Number,
      required: [true, 'Product stock is required.'],
      min: [0, 'Stock cannot be negative.'],
      validate: {
        validator: Number.isInteger,
        message: 'Stock must be an integer.'
      }
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters.'],
      default: ''
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const Product = mongoose.model('Product', productSchema);

export default Product;
