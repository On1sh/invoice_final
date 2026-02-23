import mongoose from "mongoose";

const itemSchema = new mongoose.Schema({
  description: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true
  },
  price: {
    type: Number,
    required: true
  }
});

const invoiceSchema = new mongoose.Schema(
  {
    customer: {
      type: String,
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    items: {
      type: [itemSchema],
      required: true
    },
    total: {
      type: Number,
      required: true
    }
  },
  { timestamps: true }
);

const invoicesModel = mongoose.model("invoice_data", invoiceSchema);

export default invoicesModel;