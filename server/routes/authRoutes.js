const router = require("express").Router();
const requireAuth = require("../middleware/authMiddleware");

const {
  me,
  register,
  login,
} = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);
router.get("/me", requireAuth, me);

module.exports = router;
