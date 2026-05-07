import api from "../services/api";

export default function ExpenseList({ expenses, fetchExpenses }) {
  const deleteExpense = async (id) => {
    await api.delete(`/expenses/${id}`);
    fetchExpenses();
  };

  return (
    <div className="transaction-table-wrap">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Payment name</th>
            <th>Category</th>
            <th>Amount</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense.id}>
              <td>
                {expense.createdAt
                  ? new Date(expense.createdAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                    })
                  : "Today"}
              </td>
              <td className="payment-name">{expense.title}</td>
              <td>
                <span className="category-pill">{expense.category || "Other"}</span>
              </td>
              <td className="amount-cell">-₹{Number(expense.amount).toLocaleString("en-IN")}</td>
              <td>
                <button
                  onClick={() => deleteExpense(expense.id)}
                  className="delete-action"
                  title="Delete transaction"
                  aria-label={`Delete ${expense.title}`}
                >
                  ×
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {!expenses.length && (
        <div className="empty-state">
          <p>No transactions match this view.</p>
          <span>Add a transaction or clear the filters to see activity here.</span>
        </div>
      )}
    </div>
  );
}
