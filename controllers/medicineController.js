const Medicine = require("../models/Medicine");

// ADD MEDICINE
const addMedicine = async (req, res) => {
  try {
    const {
      medicineName,
      dosage,
      date,
      time,
      notes
    } = req.body;

    if (!medicineName || !dosage || !date || !time) {
      return res.status(400).json({
        success: false,
        message: "Medicine name, dosage, date and time are required"
      });
    }

    const medicine = await Medicine.create({
      medicineName,
      dosage,
      date,
      time,
      notes: notes || "",
      status: "Pending",
      user: req.user.id
    });

    return res.status(201).json({
      success: true,
      message: "Medicine added successfully",
      medicine
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Medicine creation failed",
      error: error.message
    });
  }
};

// GET ALL MEDICINES
const getMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.find({
      user: req.user.id
    }).sort({
      date: 1,
      time: 1
    });

    return res.status(200).json({
      success: true,
      count: medicines.length,
      medicines
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch medicines",
      error: error.message
    });
  }
};

// GET SINGLE MEDICINE
const getMedicineById = async (req, res) => {
  try {
    const medicine = await Medicine.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found"
      });
    }

    return res.status(200).json({
      success: true,
      medicine
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid medicine ID"
    });
  }
};

// UPDATE MEDICINE
const updateMedicine = async (req, res) => {
  try {
    const allowedFields = [
      "medicineName",
      "dosage",
      "date",
      "time",
      "notes",
      "status"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const medicine = await Medicine.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    );

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Medicine updated successfully",
      medicine
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Medicine update failed",
      error: error.message
    });
  }
};

// MARK AS TAKEN
const markAsTaken = async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      {
        $set: { status: "Taken" }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Medicine marked as Taken",
      medicine
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Unable to update medicine",
      error: error.message
    });
  }
};

// DELETE MEDICINE
const deleteMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Medicine deleted successfully"
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Medicine deletion failed",
      error: error.message
    });
  }
};

module.exports = {
  addMedicine,
  getMedicines,
  getMedicineById,
  updateMedicine,
  markAsTaken,
  deleteMedicine
};