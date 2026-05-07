const User = require("./User");
const Expense = require("./Expense");
const DashboardSetting = require("./DashboardSetting");
const SavingGoal = require("./SavingGoal");

User.hasMany(Expense);
Expense.belongsTo(User);

User.hasOne(DashboardSetting);
DashboardSetting.belongsTo(User);

User.hasMany(SavingGoal);
SavingGoal.belongsTo(User);

module.exports = {
  User,
  Expense,
  DashboardSetting,
  SavingGoal,
};
