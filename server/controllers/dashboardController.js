const { DashboardSetting, SavingGoal } = require("../models");

const getOrCreateSettings = async (UserId) => {
  let settings = await DashboardSetting.findOne({
    where: { UserId },
  });

  if (!settings) {
    settings = await DashboardSetting.create({
      monthlyIncome: 0,
      monthlyBudget: 0,
      compactMode: false,
      UserId,
    });
  }

  return settings;
};

exports.getDashboardState = async (req, res) => {
  const UserId = req.user.id;
  const settings = await getOrCreateSettings(UserId);
  const goals = await SavingGoal.findAll({
    where: { UserId },
    order: [["id", "ASC"]],
  });

  res.json({ settings, goals });
};

exports.updateSettings = async (req, res) => {
  const settings = await getOrCreateSettings(req.user.id);

  await settings.update({
    monthlyIncome: req.body.monthlyIncome ?? settings.monthlyIncome,
    monthlyBudget: req.body.monthlyBudget ?? settings.monthlyBudget,
    compactMode: req.body.compactMode ?? settings.compactMode,
  });

  res.json(settings);
};

exports.createGoal = async (req, res) => {
  const goal = await SavingGoal.create({
    name: req.body.name || "New goal",
    target: Number(req.body.target) || 25000,
    saved: Number(req.body.saved) || 0,
    UserId: req.user.id,
  });

  res.json(goal);
};

exports.updateGoal = async (req, res) => {
  const goal = await SavingGoal.findOne({
    where: {
      id: req.params.id,
      UserId: req.user.id,
    },
  });

  if (!goal) {
    return res.status(404).json({ message: "Goal not found" });
  }

  await goal.update({
    name: req.body.name ?? goal.name,
    target: req.body.target ?? goal.target,
    saved: req.body.saved ?? goal.saved,
  });

  res.json(goal);
};

exports.deleteGoal = async (req, res) => {
  await SavingGoal.destroy({
    where: {
      id: req.params.id,
      UserId: req.user.id,
    },
  });
  res.json({ message: "Deleted" });
};
