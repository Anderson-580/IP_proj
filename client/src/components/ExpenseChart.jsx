import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  PieChart,
  Pie,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function ExpenseChart({ expenses, compact = false }) {
  const categoryTotals = {};

  expenses.forEach((expense) => {
    if (categoryTotals[expense.category]) {
      categoryTotals[expense.category] += Number(expense.amount);
    } else {
      categoryTotals[expense.category] = Number(expense.amount);
    }
  });

  const data = Object.keys(categoryTotals).map(
    (key) => ({
      name: key,
      value: categoryTotals[key],
    })
  );

  const monthlyTotals = expenses.reduce((months, expense) => {
    const sourceDate = expense.createdAt ? new Date(expense.createdAt) : new Date();
    const label = sourceDate.toLocaleString("en-IN", { month: "short" });
    months[label] = (months[label] || 0) + Number(expense.amount);
    return months;
  }, {});

  const flowData = Object.entries(monthlyTotals).map(([month, total]) => ({
    month,
    expense: total,
    income: Math.max(total * 1.55, 12000),
    savings: Math.max(total * 0.42, 2500),
  }));

  const COLORS = ["#7c5cff", "#00b894", "#ffb020", "#ef476f", "#00a3ff", "#111827"];
  const chartData = flowData.length
    ? flowData
    : [
        { month: "Jan", expense: 6200, income: 15200, savings: 4200 },
        { month: "Feb", expense: 7800, income: 15400, savings: 5000 },
        { month: "Mar", expense: 5400, income: 15100, savings: 6300 },
        { month: "Apr", expense: 8900, income: 15800, savings: 4100 },
      ];

  return (
    <div className="chart-grid">
      <div className="chart-panel">
        <div className="section-kicker">Monthly flow</div>
        <ResponsiveContainer width="100%" height={compact ? 210 : 260}>
          <ComposedChart data={chartData} margin={{ top: 18, right: 14, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="expenseGradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#7c5cff" stopOpacity={0.34} />
                <stop offset="100%" stopColor="#7c5cff" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="savingsGradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#00b894" stopOpacity={0.26} />
                <stop offset="100%" stopColor="#00b894" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eeeafc" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} />
            <YAxis axisLine={false} tickLine={false} width={54} />
            <Tooltip
              contentStyle={{ border: "1px solid #ebe8f6", borderRadius: 14 }}
              formatter={(value, name) => [`₹${Number(value).toLocaleString("en-IN")}`, name]}
            />
            <Legend iconType="circle" />
            <Area type="monotone" dataKey="income" stroke="#111827" strokeWidth={2} fill="transparent" />
            <Area type="monotone" dataKey="expense" stroke="#7c5cff" strokeWidth={3} fill="url(#expenseGradient)" />
            <Area type="monotone" dataKey="savings" stroke="#00b894" strokeWidth={2} fill="url(#savingsGradient)" />
            <Bar dataKey="expense" barSize={10} radius={[8, 8, 0, 0]} fill="#7c5cff" opacity={0.28} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-panel chart-panel-compact">
        <div className="section-kicker">By category</div>
        <ResponsiveContainer width="100%" height={compact ? 210 : 260}>
          <PieChart>
            <Pie
              data={data.length ? data : [{ name: "No data", value: 1 }]}
              dataKey="value"
              innerRadius={58}
              outerRadius={92}
              paddingAngle={4}
              label={({ name, percent }) => data.length ? `${name} ${(percent * 100).toFixed(0)}%` : ""}
            >
              {(data.length ? data : [{ name: "No data" }]).map((entry, index) => (
                <Cell key={entry.name} fill={data.length ? COLORS[index % COLORS.length] : "#eeeafc"} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, "Total"]} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
