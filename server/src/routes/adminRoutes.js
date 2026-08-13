const express = require("express");

const {
  getDashboard,
  getUsers,
  getUserById,
  createUser,
  getStores,
  createStore,
} = require("../controllers/adminController");

const {
  authenticate,
  authorize,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate);
router.use(authorize("ADMIN"));

router.get("/dashboard", getDashboard);

router.get("/users", getUsers);

router.post("/users", createUser);

router.get("/users/:id", getUserById);

router.get("/stores", getStores);

router.post("/stores", createStore);

module.exports = router;