export default function Sidebar() {
  return (
    <div className="w-60 bg-slate-900 min-h-screen p-4">
      <h2 className="text-xl font-bold mb-6">
        Dashboard
      </h2>

      <ul className="space-y-4">
        <li>Expenses</li>
        <li>Analytics</li>
        <li>Budgets</li>
      </ul>
    </div>
  );
}