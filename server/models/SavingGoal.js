const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const SavingGoal = sequelize.define("SavingGoal", {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  target: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  saved: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
});

module.exports = SavingGoal;
