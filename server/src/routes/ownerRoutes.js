const express = require("express");

const {
  getDashboard,
  changePassword,
} = require("../controllers/ownerController");

const {
  authenticate,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate);
router.use(authorize("STORE_OWNER"));

router.get("/dashboard", getDashboard);

router.put("/change-password", changePassword);

module.exports = router;