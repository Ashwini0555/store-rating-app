const express = require("express");

const {
  getStores,
  submitRating,
  updateRating,
  changePassword,
} = require("../controllers/userController");

const {
  authenticate,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate);
router.use(authorize("USER"));

router.get("/stores", getStores);

router.post("/ratings", submitRating);

router.put("/ratings/:id", updateRating);

router.put("/change-password", changePassword);

module.exports = router;