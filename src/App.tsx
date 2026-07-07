import { useState, useEffect } from "react";
import "./App.css";

export default function App() {
  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.reload();
  };
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem("tracker_auth") === "true";
  });
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);

  // Expense Tracker States (Loads previous data if it exists, otherwise starts empty [])
  const [expenseName, setExpenseName] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("Expense");
  const [expenses, setExpenses] = useState<{ name: string; amount: number; type: string }[]>(() => {
    const savedExpenses = localStorage.getItem("tracker_expenses");
    return savedExpenses ? JSON.parse(savedExpenses) : [];
  });

  // 2. AUTOMATICALLY SAVE EXPENSES TO BROWSER WHEN DETECTING CHANGES
  useEffect(() => {
    localStorage.setItem("tracker_expenses", JSON.stringify(expenses));
  }, [expenses]);

 const handleAuthSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!email || !password) {
    alert("Please enter both email and password.");
    return;
  }

  // 🚀 Dynamically choose the correct endpoint based on state
  const endpoint = isSignUp ? "signup" : "login";
  const url = `http://localhost:5000/api/auth/${endpoint}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      // Catches wrong password or existing user errors from the server
      alert(data.message || "Authentication failed!");
      return;
    }

    // ✅ On success: set state and update storage
    setIsAuthenticated(true);
    localStorage.setItem("tracker_auth", "true");
    localStorage.setItem("userId", data.userId);

    if (isSignUp) {
      alert("Account created successfully! Welcome.");
    }

  } catch (error) {
    console.error("Auth error:", error);
    alert("Could not connect to the server. Make sure your backend terminal is running!");
  }
};
    


  // Expense Tracker Handlers
  const addExpense = () => {
    if (!expenseName || !amount) {
      alert("Please fill all fields");
      return;
    }

    const newExpense = {
      name: expenseName,
      amount: Number(amount),
      type: type,
    };

    setExpenses([...expenses, newExpense]);
    setExpenseName("");
    setAmount("");
  };

  const deleteExpense = (indexToDelete: number) => {
    const updatedExpenses = expenses.filter((_, index) => index !== indexToDelete);
    setExpenses(updatedExpenses);
  };

  // Calculations
  const totalIncome = expenses
    .filter((item) => item.type === "Income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpense = expenses
    .filter((item) => item.type === "Expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = totalIncome - totalExpense;

  // Chart Dynamic Math Configuration
  const totalVolume = totalIncome + totalExpense;
  const incomePercentage = totalVolume > 0 ? (totalIncome / totalVolume) * 100 : 50;
  const expensePercentage = totalVolume > 0 ? (totalExpense / totalVolume) * 100 : 50;

  // SVG Circle stroke-dasharray properties
  const strokeDashArrayIncome = `${incomePercentage} ${100 - incomePercentage}`;
  const strokeDashArrayExpense = `${expensePercentage} ${100 - expensePercentage}`;
  const strokeDashOffsetExpense = `-${incomePercentage}`;

  // RENDER LOGIN/SIGNUP PAGE IF NOT AUTHENTICATED
  if (!isAuthenticated) {
    return (
      <div className="auth-wrapper">
        <div className="auth-container">
          <div className="auth-header">
            <div className="auth-logo">₹</div>
            <h2>{isSignUp ? "Create Account" : "Welcome Back"}</h2>
            <p>
              {isSignUp ? "Already have an account? " : "New to Expense Tracker? "}
              <button onClick={() => setIsSignUp(!isSignUp)} className="auth-toggle-btn">
                {isSignUp ? "Sign In" : "Sign Up"}
              </button>
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="auth-form">
            <div className="input-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="auth-submit-btn">
              {isSignUp ? "Sign Up" : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // RENDER MAIN EXPENSE TRACKER DASHBOARD IF LOGGED IN
  return (
    <div className="dashboard-layout">
      <nav className="navbar">
        <div className="nav-brand">
          <span className="nav-icon">₹</span>
          <span>Expense Tracker</span>
        </div>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </nav>

      <div className="container dashboard-grid">
        <div className="main-content-stream">
          <h1>Overview</h1>

          <div className="form">
            <input
              type="text"
              placeholder="Transaction Name"
              value={expenseName}
              onChange={(e) => setExpenseName(e.target.value)}
            />
            <input
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="Expense">Expense</option>
              <option value="Income">Income</option>
            </select>
            <button onClick={addExpense}>Add</button>
          </div>

          <div className="summary">
            <div className="card balance-card">
              <h3>Net Balance</h3>
              <p>₹{balance}</p>
            </div>
            <div className="card income-card">
              <h3>Income</h3>
              <p>+ ₹{totalIncome}</p>
            </div>
            <div className="card expense-card">
              <h3>Expenses</h3>
              <p>- ₹{totalExpense}</p>
            </div>
          </div>

          <div className="expense-list">
            <h2>Transactions History</h2>
            {expenses.length === 0 ? (
              <p className="no-transactions">No transactions added yet</p>
            ) : (
              expenses.map((expense, index) => (
                <div key={index} className={`expense-item ${expense.type.toLowerCase()}`}>
                  <div className="item-details">
                    <span className="item-name">{expense.name}</span>
                    <span className="item-tag">{expense.type}</span>
                  </div>
                  <div className="item-actions">
                    <span className="item-amount">
                      {expense.type === "Income" ? "+ " : "- "}₹{expense.amount}
                    </span>
                    <button onClick={() => deleteExpense(index)}>Delete</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="analytics-sidebar">
          <div className="analytics-sticky-wrapper">
            <h2>Visual Breakdown</h2>
            <div className="chart-card">
              <div className="pie-chart-box">
                <svg viewBox="0 0 64 64" className="pie-svg">
                  {totalVolume === 0 && (
                    <circle r="25" cx="32" cy="32" fill="transparent" stroke="#f1f5f9" strokeWidth="12" />
                  )}
                  
                  {totalVolume > 0 && (
                    <>
                      <circle 
                        r="25" cx="32" cy="32" 
                        fill="transparent" 
                        stroke="#10b981" 
                        strokeWidth="12" 
                        strokeDasharray={strokeDashArrayIncome}
                        transform="rotate(-90 32 32)"
                      />
                      <circle 
                        r="25" cx="32" cy="32" 
                        fill="transparent" 
                        stroke="#ef4444" 
                        strokeWidth="12" 
                        strokeDasharray={strokeDashArrayExpense}
                        strokeDashoffset={strokeDashOffsetExpense}
                        transform="rotate(-90 32 32)"
                      />
                    </>
                  )}
                </svg>
                <div className="chart-inner-label">
                  <span className="label-title">Expenses</span>
                  <span className="label-percentage">{Math.round(expensePercentage)}%</span>
                </div>
              </div>

              <div className="chart-legend">
                <div className="legend-row">
                  <span className="dot income-dot"></span>
                  <span className="legend-name">Income Streams</span>
                  <span className="legend-value">{Math.round(incomePercentage)}%</span>
                </div>
                <div className="legend-row">
                  <span className="dot expense-dot"></span>
                  <span className="legend-name">Expense Spends</span>
                  <span className="legend-value">{Math.round(expensePercentage)}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
