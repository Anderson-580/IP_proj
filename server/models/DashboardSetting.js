const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const DashboardSetting = sequelize.define("DashboardSetting", {
  monthlyIncome: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  monthlyBudget: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  compactMode: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
});

module.exports = DashboardSetting;
