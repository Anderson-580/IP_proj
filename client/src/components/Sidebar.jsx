export default function Sidebar({ activeSection, onNavigate }) {
  const navItems = [
    { id: "overview", label: "Dashboard" },
    { id: "transactions", label: "Transactions" },
    { id: "wallet", label: "Wallet" },
    { id: "goals", label: "Goals" },
    { id: "bill-split", label: "Bill split" },
    { id: "budget", label: "Budget" },
    { id: "analytics", label: "Analytics" },
  ];

  return (
    <aside className="sidebar-shell">
      <div className="brand-lockup">
        <div className="brand-mark">
          F
        </div>
        <h2>FinSet</h2>
      </div>

      <nav className="side-nav">
        {navItems.map((item) => (
          <button
            className={activeSection === item.id ? "active" : ""}
            key={item.id}
            onClick={() => onNavigate(item.id)}
          >
            <span>{item.label.slice(0, 1)}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button onClick={() => onNavigate("help")}>
          <span>?</span>
          Help
        </button>
        <button onClick={() => { localStorage.removeItem("token"); window.location.href="/login"; }}>
          <span>↪</span>
          Log out
        </button>
      </div>
    </aside>
  );
}
