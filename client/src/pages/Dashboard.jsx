import { useEffect, useMemo, useState } from "react";
import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";
import ExpenseChart from "../components/ExpenseChart";

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortMode, setSortMode] = useState("newest");
  const [activeSection, setActiveSection] = useState("overview");
  const [compactMode, setCompactMode] = useState(false);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [budgetLimit, setBudgetLimit] = useState(0);
  const [goals, setGoals] = useState([]);
  const [splitBill, setSplitBill] = useState({
    title: "Dinner",
    total: 0,
    paidBy: "",
    people: "You, Friend",
    tip: 0,
  });

  const fetchExpenses = async () => {
    try {
      const response = await api.get("/expenses");
      setExpenses(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    let ignore = false;

    Promise.all([api.get("/expenses"), api.get("/dashboard"), api.get("/auth/me")])
      .then(([expenseResponse, dashboardResponse, userResponse]) => {
        if (!ignore) {
          setExpenses(expenseResponse.data);
          setGoals(dashboardResponse.data.goals);
          setMonthlyIncome(Number(dashboardResponse.data.settings.monthlyIncome) || 0);
          setBudgetLimit(Number(dashboardResponse.data.settings.monthlyBudget) || 0);
          setCompactMode(Boolean(dashboardResponse.data.settings.compactMode));
          setUser(userResponse.data);
          localStorage.setItem("user", JSON.stringify(userResponse.data));
        }
      })
      .catch((error) => {
        console.log(error);
      });

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  const income = monthlyIncome;
  const savings = Math.max(income - totalExpenses, 0);
  const budgetUsed = budgetLimit ? Math.min((totalExpenses / budgetLimit) * 100, 100) : 0;

  const categories = useMemo(() => {
    return ["All", ...new Set(expenses.map((expense) => expense.category || "Other"))];
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter((expense) => {
        const matchesCategory =
          categoryFilter === "All" || (expense.category || "Other") === categoryFilter;
        const searchText = `${expense.title} ${expense.category}`.toLowerCase();
        return matchesCategory && searchText.includes(query.toLowerCase());
      })
      .sort((a, b) => {
        if (sortMode === "highest") return Number(b.amount) - Number(a.amount);
        if (sortMode === "lowest") return Number(a.amount) - Number(b.amount);
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  }, [categoryFilter, expenses, query, sortMode]);

  const categoryTotals = useMemo(() => {
    return expenses.reduce((totals, expense) => {
      const key = expense.category || "Other";
      totals[key] = (totals[key] || 0) + Number(expense.amount);
      return totals;
    }, {});
  }, [expenses]);

  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
  const largestExpense = [...expenses].sort((a, b) => Number(b.amount) - Number(a.amount))[0];
  const averageExpense = expenses.length ? totalExpenses / expenses.length : 0;
  const budgetLeft = Math.max(budgetLimit - totalExpenses, 0);
  const healthScore = Math.max(35, Math.round(100 - budgetUsed / 1.35));
  const budgetStatus = budgetUsed > 90 ? "Tight" : budgetUsed > 70 ? "Watch" : "Healthy";
  const splitPeople = splitBill.people
    .split(",")
    .map((person) => person.trim())
    .filter(Boolean);
  const splitTotal = Number(splitBill.total) + Number(splitBill.tip || 0);
  const splitShare = splitPeople.length ? splitTotal / splitPeople.length : 0;
  const splitPayer = splitBill.paidBy || splitPeople[0] || "payer";

  const updateSettings = async (nextSettings) => {
    try {
      const response = await api.put("/dashboard/settings", {
        monthlyIncome,
        monthlyBudget: budgetLimit,
        compactMode,
        ...nextSettings,
      });

      setMonthlyIncome(Number(response.data.monthlyIncome) || 0);
      setBudgetLimit(Number(response.data.monthlyBudget) || 0);
      setCompactMode(Boolean(response.data.compactMode));
    } catch (error) {
      console.log(error);
    }
  };

  const updateGoal = async (goalId, field, value) => {
    const currentGoal = goals.find((goal) => goal.id === goalId);
    if (!currentGoal) return;

    const nextGoal = {
      ...currentGoal,
      [field]: field === "name" ? value : Number(value),
    };

    setGoals((currentGoals) =>
      currentGoals.map((goal) => (goal.id === goalId ? nextGoal : goal))
    );

    try {
      await api.put(`/dashboard/goals/${goalId}`, nextGoal);
    } catch (error) {
      console.log(error);
    }
  };

  const addGoal = async () => {
    try {
      const response = await api.post("/dashboard/goals", {
        name: "New goal",
        target: 25000,
        saved: 0,
      });

      setGoals((currentGoals) => [...currentGoals, response.data]);
    } catch (error) {
      console.log(error);
    }
  };

  const deleteGoal = async (goalId) => {
    try {
      await api.delete(`/dashboard/goals/${goalId}`);
      setGoals((currentGoals) => currentGoals.filter((goal) => goal.id !== goalId));
    } catch (error) {
      console.log(error);
    }
  };

  const navigateToSection = (sectionId) => {
    setActiveSection(sectionId);
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const updateSplitBill = (field, value) => {
    setSplitBill((currentBill) => ({
      ...currentBill,
      [field]: value,
    }));
  };

  const exportCsv = () => {
    const header = ["Title", "Category", "Amount", "Date"];
    const rows = filteredExpenses.map((expense) => [
      expense.title,
      expense.category || "Other",
      expense.amount,
      expense.createdAt || "",
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "finset-expense-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const printReport = () => {
    const maxCategoryTotal = Math.max(...Object.values(categoryTotals), 1);
    const categoryBars = Object.entries(categoryTotals)
      .map(([category, total]) => {
        const width = Math.max((total / maxCategoryTotal) * 100, 4);
        return `
          <div class="bar-row">
            <span>${category}</span>
            <div><i style="width:${width}%"></i></div>
            <strong>₹${total.toLocaleString("en-IN")}</strong>
          </div>
        `;
      })
      .join("");

    const trendBars = filteredExpenses.slice(0, 8)
      .map((expense, index) => {
        const height = Math.max((Number(expense.amount) / (largestExpense?.amount || 1)) * 160, 14);
        return `<rect x="${24 + index * 54}" y="${188 - height}" width="30" height="${height}" rx="8" fill="#7c5cff" opacity="${0.55 + index * 0.05}" />`;
      })
      .join("");

    const reportRows = filteredExpenses
      .map(
        (expense) =>
          `<tr><td>${expense.title}</td><td>${expense.category || "Other"}</td><td>₹${Number(
            expense.amount
          ).toLocaleString("en-IN")}</td></tr>`
      )
      .join("");
    const reportWindow = window.open("", "_blank");
    if (!reportWindow) return;

    reportWindow.document.write(`
      <html>
        <head>
          <title>FinSet Report</title>
          <style>
            body { margin: 0; font-family: Arial, sans-serif; background: #f4f1ff; color: #17172b; }
            .page { padding: 36px; }
            .hero { border-radius: 24px; padding: 28px; color: white; background: linear-gradient(135deg, #17172b, #7c5cff); }
            h1 { margin: 0; font-size: 34px; }
            .hero p { margin: 8px 0 0; color: #ded8ff; }
            .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 18px 0; }
            .card, .chart, table { background: #fff; border: 1px solid #e7e2fb; border-radius: 18px; box-shadow: 0 16px 42px rgba(53, 42, 118, 0.08); }
            .card { padding: 18px; }
            .card span { display: block; color: #858696; font-size: 12px; font-weight: 700; }
            .card strong { display: block; margin-top: 10px; font-size: 22px; }
            .charts { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
            .chart { padding: 18px; }
            .chart h2 { margin: 0 0 14px; font-size: 18px; }
            .bar-row { display: grid; grid-template-columns: 120px 1fr 100px; gap: 12px; align-items: center; margin: 12px 0; font-size: 13px; }
            .bar-row div { height: 12px; overflow: hidden; border-radius: 999px; background: #eeeafc; }
            .bar-row i { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #7c5cff, #00a3ff); }
            table { width: 100%; border-collapse: collapse; margin-top: 14px; overflow: hidden; }
            th, td { border-bottom: 1px solid #eeeafc; padding: 13px; text-align: left; }
            th { background: #f5f1ff; color: #8a82aa; font-size: 11px; text-transform: uppercase; }
            @media print { body { background: white; } .page { padding: 0; } .card, .chart, table { box-shadow: none; } }
          </style>
        </head>
        <body>
          <div class="page">
          <div class="hero">
            <h1>FinSet Expense Report</h1>
            <p>Generated on ${new Date().toLocaleDateString("en-IN")} · ${filteredExpenses.length} visible transactions</p>
          </div>
          <div class="summary">
            <div class="card"><strong>Total spent</strong><br/>₹${totalExpenses.toLocaleString("en-IN")}</div>
            <div class="card"><strong>Budget left</strong><br/>₹${budgetLeft.toLocaleString("en-IN")}</div>
            <div class="card"><strong>Transactions</strong><br/>${expenses.length}</div>
            <div class="card"><strong>Health score</strong><br/>${healthScore}/100</div>
          </div>
          <div class="charts">
            <div class="chart">
              <h2>Transaction bars</h2>
              <svg viewBox="0 0 470 210" width="100%" height="210">
                <line x1="16" y1="188" x2="454" y2="188" stroke="#e7e2fb" />
                ${trendBars}
              </svg>
            </div>
            <div class="chart">
              <h2>Category split</h2>
              ${categoryBars || "<p>No category data yet.</p>"}
            </div>
          </div>
          <table><thead><tr><th>Payment</th><th>Category</th><th>Amount</th></tr></thead><tbody>${reportRows}</tbody></table>
          </div>
        </body>
      </html>
    `);
    reportWindow.document.close();
    reportWindow.print();
  };

  return (
    <div className={`dashboard-shell ${compactMode ? "compact-shell" : ""} ${theme === "dark" ? "theme-dark" : ""}`}>
      <Sidebar activeSection={activeSection} onNavigate={navigateToSection} />
      <main className="dashboard-main">
        <Navbar
          theme={theme}
          user={user}
          onToggleTheme={() => setTheme((currentTheme) => currentTheme === "dark" ? "light" : "dark")}
        />
        <div className={`dashboard-content ${compactMode ? "compact" : ""}`}>
          <section className="widget-toolbar" id="overview">
            <button
              className="soft-action"
              onClick={() => updateSettings({ compactMode: !compactMode })}
            >
              {compactMode ? "Comfort view" : "Compact view"}
            </button>
            <button className="primary-action" onClick={printReport}>Generate report</button>
          </section>

          <section className="metric-grid" id="wallet">
            <div className="metric-card">
              <span>Total balance</span>
              <strong>₹{(income - totalExpenses).toLocaleString("en-IN")}</strong>
              <small className="positive">Budget left ₹{budgetLeft.toLocaleString("en-IN")}</small>
            </div>
            <div className="metric-card">
              <span>Income</span>
              <strong>₹{income.toLocaleString("en-IN")}</strong>
              <small className="positive">Monthly estimate</small>
            </div>
            <div className="metric-card">
              <span>Expense</span>
              <strong>₹{totalExpenses.toLocaleString("en-IN")}</strong>
              <small className={budgetUsed > 80 ? "danger" : "muted"}>{budgetUsed.toFixed(0)}% of budget used</small>
            </div>
            <div className="metric-card">
              <span>Total savings</span>
              <strong>₹{savings.toLocaleString("en-IN")}</strong>
              <small className="positive">Health score {healthScore}/100</small>
            </div>
          </section>

          <div className="dashboard-grid">
            <section className="panel panel-wide" id="analytics">
              <div className="panel-heading">
                <div>
                  <h2>Money flow</h2>
                  <p>Spending movement and category split</p>
                </div>
                <select value={sortMode} onChange={(event) => setSortMode(event.target.value)} className="compact-select">
                  <option value="newest">Newest</option>
                  <option value="highest">Highest</option>
                  <option value="lowest">Lowest</option>
                </select>
              </div>
              <ExpenseChart expenses={expenses} compact={compactMode} />
            </section>

            <section className="panel" id="budget">
              <div className="panel-heading">
                <div>
                  <h2>Budget</h2>
                  <p>Monthly spending limit</p>
                </div>
                <strong>{budgetUsed.toFixed(0)}%</strong>
              </div>
              <label className="field-label" htmlFor="monthly-income">
                Monthly income
              </label>
              <input
                id="monthly-income"
                type="number"
                value={monthlyIncome}
                onChange={(event) => updateSettings({ monthlyIncome: Number(event.target.value) })}
                className="form-control"
                min="1"
              />
              <label className="field-label" htmlFor="monthly-budget">
                Monthly budget
              </label>
              <input
                id="monthly-budget"
                type="number"
                value={budgetLimit}
                onChange={(event) => updateSettings({ monthlyBudget: Number(event.target.value) })}
                className="form-control"
                min="1"
              />
              <div className="budget-card">
                <div className="budget-card-top">
                  <span>{budgetStatus}</span>
                  <strong>₹{budgetLeft.toLocaleString("en-IN")}</strong>
                  <small>left this month</small>
                </div>
                <div className="budget-meter">
                  <span style={{ height: `${Math.max(budgetUsed, 8)}%` }}></span>
                </div>
                <div className="budget-scale">
                  <span>Spent ₹{totalExpenses.toLocaleString("en-IN")}</span>
                  <span>Limit ₹{budgetLimit.toLocaleString("en-IN")}</span>
                </div>
              </div>
              <div className="budget-strips">
                <div>
                  <span>Daily safe spend</span>
                  <strong>₹{Math.max(Math.round(budgetLeft / 30), 0).toLocaleString("en-IN")}</strong>
                </div>
                <div>
                  <span>Savings pace</span>
                  <strong>{income ? Math.round((savings / income) * 100) : 0}%</strong>
                </div>
              </div>
            </section>

            <section className="panel panel-wide" id="transactions">
              <div className="panel-heading">
                <div>
                  <h2>Recent transactions</h2>
                  <p>{filteredExpenses.length} visible transactions</p>
                </div>
                <button className="soft-action" onClick={exportCsv}>Export CSV</button>
              </div>
              <div className="filter-row">
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search payments"
                  className="form-control"
                />
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  className="form-control"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              <ExpenseList expenses={filteredExpenses} fetchExpenses={fetchExpenses} />
            </section>

            <section className="panel" id="add-transaction">
              <div className="panel-heading">
                <div>
                  <h2>Add transaction</h2>
                  <p>Record expense activity</p>
                </div>
              </div>
              <ExpenseForm fetchExpenses={fetchExpenses} />
            </section>

            <section className="panel" id="goals">
              <div className="panel-heading">
                <div>
                  <h2>Saving goals</h2>
                  <p>Track target progress</p>
                </div>
                <button className="icon-button" onClick={addGoal} title="Add saving goal" aria-label="Add saving goal">+</button>
              </div>
              <div className="goal-list">
                {goals.map((goal) => {
                  const progress = goal.target ? Math.min((goal.saved / goal.target) * 100, 100) : 0;
                  return (
                    <div className="goal-item" key={goal.id}>
                      <div className="goal-title-row">
                        <input value={goal.name} onChange={(event) => updateGoal(goal.id, "name", event.target.value)} />
                        <button onClick={() => deleteGoal(goal.id)} title="Delete goal" aria-label={`Delete ${goal.name}`}>×</button>
                      </div>
                      <div className="goal-values">
                        <input type="number" value={goal.saved} onChange={(event) => updateGoal(goal.id, "saved", event.target.value)} />
                        <span>/</span>
                        <input type="number" value={goal.target} onChange={(event) => updateGoal(goal.id, "target", event.target.value)} />
                      </div>
                      <div className="progress-track small">
                        <span style={{ width: `${progress}%` }}></span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="panel" id="bill-split">
              <div className="panel-heading">
                <div>
                  <h2>Bill split</h2>
                  <p>Calculate shared payments quickly</p>
                </div>
                <strong>₹{splitShare.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</strong>
              </div>

              <div className="split-card">
                <div className="split-form">
                  <label className="field-label">
                    Bill name
                    <input
                      className="form-control"
                      value={splitBill.title}
                      onChange={(event) => updateSplitBill("title", event.target.value)}
                    />
                  </label>
                  <label className="field-label">
                    Total bill
                    <input
                      className="form-control"
                      type="number"
                      min="0"
                      value={splitBill.total}
                      onChange={(event) => updateSplitBill("total", event.target.value)}
                    />
                  </label>
                  <label className="field-label">
                    Tip / extra
                    <input
                      className="form-control"
                      type="number"
                      min="0"
                      value={splitBill.tip}
                      onChange={(event) => updateSplitBill("tip", event.target.value)}
                    />
                  </label>
                  <label className="field-label">
                    People
                    <input
                      className="form-control"
                      value={splitBill.people}
                      onChange={(event) => updateSplitBill("people", event.target.value)}
                    />
                  </label>
                  <label className="field-label">
                    Paid by
                    <select
                      className="form-control"
                      value={splitBill.paidBy}
                      onChange={(event) => updateSplitBill("paidBy", event.target.value)}
                    >
                      <option value="">Auto select</option>
                      {splitPeople.map((person) => (
                        <option key={person} value={person}>{person}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="split-summary">
                  <span>{splitBill.title || "Bill"}</span>
                  <strong>₹{splitTotal.toLocaleString("en-IN")}</strong>
                  <p>{splitPeople.length || 0} people · paid by {splitPayer}</p>
                  <div className="split-list">
                    {splitPeople.map((person) => (
                      <div key={person}>
                        <span>{person}</span>
                        <strong>
                          {person === splitPayer
                            ? `Gets ₹${Math.max(splitTotal - splitShare, 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`
                            : `Pays ₹${splitShare.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Smart insights</h2>
                  <p>Useful signals from your data</p>
                </div>
              </div>
              <div className="insight-list">
                <div>
                  <span>Top category</span>
                  <strong>{topCategory ? `${topCategory[0]} · ₹${topCategory[1].toLocaleString("en-IN")}` : "No data yet"}</strong>
                </div>
                <div>
                  <span>Largest payment</span>
                  <strong>{largestExpense ? `${largestExpense.title} · ₹${Number(largestExpense.amount).toLocaleString("en-IN")}` : "No data yet"}</strong>
                </div>
                <div>
                  <span>Average transaction</span>
                  <strong>₹{averageExpense.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</strong>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
