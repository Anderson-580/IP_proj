const { Expense } = require("../models");

exports.addExpense = async (req, res) => {
  const expense = await Expense.create({
    title: req.body.title,
    amount: req.body.amount,
    category: req.body.category,
    UserId: req.user.id,
  });

  res.json(expense);
};

exports.getExpenses = async (req, res) => {
  const expenses = await Expense.findAll({
    where: { UserId: req.user.id },
    order: [["createdAt", "DESC"]],
  });

  res.json(expenses);
};

exports.deleteExpense = async (req, res) => {
  await Expense.destroy({
    where: {
      id: req.params.id,
      UserId: req.user.id,
    },
  });

  res.json({
    message: "Deleted",
  });
};
