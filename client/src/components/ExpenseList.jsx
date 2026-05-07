export default function ExpenseList({ expenses, fetchExpenses }) {
  const deleteExpense = async (id) => {
    await fetch(
      `http://localhost:5000/api/expenses/${id}`,
      {
        method: "DELETE",
      }
    );

    fetchExpenses();
  };

  return (
    <div className="bg-slate-800 p-4 rounded">
      <h2 className="text-xl font-bold mb-4">
        Expenses
      </h2>

      <div className="space-y-3">
        {expenses.map((expense) => (
          <div
            key={expense.id}
            className="bg-slate-700 p-3 rounded flex justify-between"
          >
            <div>
              <p className="font-bold">
                {expense.title}
              </p>

              <p>
                ₹{expense.amount} - {expense.category}
              </p>
            </div>

            <button
              onClick={() => deleteExpense(expense.id)}
              className="bg-red-500 px-3 rounded"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}