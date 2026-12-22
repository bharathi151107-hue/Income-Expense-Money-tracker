const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  addMedicine,
  getMedicines,
  getMedicineById,
  updateMedicine,
  markAsTaken,
  deleteMedicine
} = require("../controllers/medicineController");

router.use(protect);

router.post("/", addMedicine);
router.get("/", getMedicines);
router.get("/:id", getMedicineById);
router.put("/:id", updateMedicine);
router.patch("/:id/taken", markAsTaken);
router.delete("/:id", deleteMedicine);

module.exports = router;