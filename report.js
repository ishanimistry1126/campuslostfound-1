
const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Item name is required."],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "Description is required."],
      trim: true,
      minlength: 10,
    },

    location: {
      type: String,
      required: [true, "Location is required."],
      trim: true,
    },

    date: {
      type: Date,
      required: [true, "Date is required."],
    },

    reportType: {
      type: String,
      required: true,
      enum: ["Lost", "Found"],
      default: "Lost",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Report", reportSchema);
