import { useState } from "react";
import api from "../services/api";

export default function ExpenseForm({ fetchExpenses }) {
  
    const [expense, setExpense] = useState({
        title: "",
        amount: "",
        category: "",
  });

    const handleChange = (e) => {
    setExpense({
      ...expense,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/expenses", expense);

      setExpense({
        title: "",
        amount: "",
        category: "",
      });

      fetchExpenses();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-800 p-4 rounded space-y-4"
    >
      <h2 className="text-xl font-bold">
        Add Expense
      </h2>

      <input
        type="text"
        name="title"
        placeholder="Title"
        value={expense.title}
        onChange={handleChange}
        className="w-full p-3 rounded bg-slate-700"
      />

      <input
        type="number"
        name="amount"
        placeholder="Amount"
        value={expense.amount}
        onChange={handleChange}
        className="w-full p-3 rounded bg-slate-700"
      />

      <input
        type="text"
        name="category"
        placeholder="Category"
        value={expense.category}
        onChange={handleChange}
        className="w-full p-3 rounded bg-slate-700"
      />

      <button className="bg-blue-500 px-4 py-2 rounded">
        Add
      </button>
    </form>
  );
}