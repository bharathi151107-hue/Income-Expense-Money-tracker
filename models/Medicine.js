const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
  {
    medicineName: {
      type: String,
      required: [true, "Medicine name is required"],
      trim: true,
      maxlength: 100
    },

    dosage: {
      type: String,
      required: [true, "Dosage is required"],
      trim: true
    },

    date: {
      type: String,
      required: [true, "Date is required"],
      match: /^\d{4}-\d{2}-\d{2}$/
    },

    time: {
      type: String,
      required: [true, "Time is required"],
      match: /^([01]\d|2[0-3]):[0-5]\d$/
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    },

    status: {
      type: String,
      enum: ["Pending", "Taken"],
      default: "Pending"
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"]
    }
  },
  {
    timestamps: true
  }
);

medicineSchema.index({ user: 1, date: 1, time: 1 });

module.exports = mongoose.model("Medicine", medicineSchema);