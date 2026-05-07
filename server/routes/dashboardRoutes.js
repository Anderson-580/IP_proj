const router = require("express").Router();
const requireAuth = require("../middleware/authMiddleware");

const {
  createGoal,
  deleteGoal,
  getDashboardState,
  updateGoal,
  updateSettings,
} = require("../controllers/dashboardController");

router.use(requireAuth);

router.get("/", getDashboardState);
router.put("/settings", updateSettings);
router.post("/goals", createGoal);
router.put("/goals/:id", updateGoal);
router.delete("/goals/:id", deleteGoal);

module.exports = router;
