import { useState } from "react";
import api from "../services/api";

export default function ExpenseForm({ fetchExpenses }) {
  const categories = [
    "Food",
    "Travel",
    "Bills",
    "Shopping",
    "Health",
    "Education",
    "Savings",
    "Other",
  ];

  const [expense, setExpense] = useState({
    title: "",
    amount: "",
    category: "Food",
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
        category: "Food",
      });

      fetchExpenses();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="transaction-form"
    >
      <label className="field-label">
        Payment name
        <input
          type="text"
          name="title"
          placeholder="e.g. Client lunch"
          value={expense.title}
          onChange={handleChange}
          className="form-control"
          required
        />
      </label>

      <label className="field-label">
        Amount
        <input
          type="number"
          name="amount"
          placeholder="0"
          value={expense.amount}
          onChange={handleChange}
          className="form-control"
          min="1"
          required
        />
      </label>

      <label className="field-label">
        Category
        <select
          name="category"
          value={expense.category}
          onChange={handleChange}
          className="form-control"
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <button className="primary-action">
        + Add transaction
      </button>
    </form>
  );
}
