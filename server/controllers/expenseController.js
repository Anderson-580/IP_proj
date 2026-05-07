const { Expense } = require("../models");

exports.addExpense = async (req, res) => {
  const expense = await Expense.create(req.body);
  res.json(expense);
};

exports.getExpenses = async (req, res) => {
  const expenses = await Expense.findAll();
  res.json(expenses);
};

exports.deleteExpense = async (req, res) => {
  await Expense.destroy({
    where: { id: req.params.id },
  });

  res.json({
    message: "Deleted",
  });
};