import { useEffect, useState } from "react";
import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";
import ExpenseChart from "../components/ExpenseChart";

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);

  const fetchExpenses = async () => {
    try {
      const response = await api.get("/expenses");

      setExpenses(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  return (
    <div>
      <Navbar />

      <div className="flex">
        <Sidebar />

        <div className="flex-1 p-6 space-y-6">
          <div className="bg-slate-800 p-6 rounded">
            <h1 className="text-3xl font-bold">
              Total Expenses
            </h1>

            <p className="text-4xl mt-4 text-green-400">
              ₹{totalExpenses}
            </p>
          </div>

          <ExpenseForm fetchExpenses={fetchExpenses} />

          <ExpenseChart expenses={expenses} />

          <ExpenseList
            expenses={expenses}
            fetchExpenses={fetchExpenses}
          />
        </div>
      </div>
    </div>
  );
}