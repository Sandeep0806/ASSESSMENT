import { useEffect, useMemo, useState } from 'react'
import {
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import './App.css'

const ROLES = {
  viewer: 'viewer',
  admin: 'admin',
}

const STORAGE_KEY = 'finance-dashboard-transactions'

const CATEGORY_COLORS = ['#4f46e5', '#0f766e', '#f59e0b', '#be123c', '#2563eb', '#9333ea']

const initialTransactions = [
  { id: 1, date: '2026-01-05', amount: 6500, category: 'Salary', type: 'income', note: 'Monthly salary' },
  { id: 2, date: '2026-01-07', amount: 1250, category: 'Housing', type: 'expense', note: 'Rent' },
  { id: 3, date: '2026-01-11', amount: 230, category: 'Groceries', type: 'expense', note: 'Weekly groceries' },
  { id: 4, date: '2026-01-14', amount: 400, category: 'Freelance', type: 'income', note: 'Landing page project' },
  { id: 5, date: '2026-02-02', amount: 6500, category: 'Salary', type: 'income', note: 'Monthly salary' },
  { id: 6, date: '2026-02-03', amount: 900, category: 'Travel', type: 'expense', note: 'Weekend trip' },
  { id: 7, date: '2026-02-10', amount: 280, category: 'Utilities', type: 'expense', note: 'Electricity + internet' },
  { id: 8, date: '2026-02-18', amount: 350, category: 'Investments', type: 'income', note: 'Dividend payout' },
  { id: 9, date: '2026-03-01', amount: 6500, category: 'Salary', type: 'income', note: 'Monthly salary' },
  { id: 10, date: '2026-03-05', amount: 620, category: 'Shopping', type: 'expense', note: 'Office setup' },
  { id: 11, date: '2026-03-12', amount: 300, category: 'Groceries', type: 'expense', note: 'Bulk purchase' },
  { id: 12, date: '2026-03-21', amount: 520, category: 'Health', type: 'expense', note: 'Insurance + medicine' },
]

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)

const monthLabel = (dateStr) =>
  new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })

function App() {
  const [role, setRole] = useState(ROLES.viewer)
  const [transactions, setTransactions] = useState(initialTransactions)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState('date_desc')
  const [editingTxId, setEditingTxId] = useState(null)
  const [form, setForm] = useState({
    date: '',
    amount: '',
    category: '',
    type: 'expense',
    note: '',
  })

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          setTransactions(parsed)
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY)
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))
  }, [transactions])

  const totals = useMemo(() => {
    const income = transactions.filter((tx) => tx.type === 'income').reduce((acc, tx) => acc + tx.amount, 0)
    const expenses = transactions.filter((tx) => tx.type === 'expense').reduce((acc, tx) => acc + tx.amount, 0)
    return {
      income,
      expenses,
      balance: income - expenses,
    }
  }, [transactions])

  const monthlyData = useMemo(() => {
    const byMonth = transactions.reduce((acc, tx) => {
      const key = tx.date.slice(0, 7)
      if (!acc[key]) acc[key] = { income: 0, expense: 0 }
      acc[key][tx.type] += tx.amount
      return acc
    }, {})

    return Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, totalsByMonth]) => ({
        month: new Date(`${month}-01`).toLocaleDateString('en-US', { month: 'short' }),
        balance: totalsByMonth.income - totalsByMonth.expense,
        income: totalsByMonth.income,
        expense: totalsByMonth.expense,
      }))
  }, [transactions])

  const spendingBreakdown = useMemo(() => {
    const byCategory = transactions
      .filter((tx) => tx.type === 'expense')
      .reduce((acc, tx) => {
        acc[tx.category] = (acc[tx.category] || 0) + tx.amount
        return acc
      }, {})

    return Object.entries(byCategory)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [transactions])

  const categories = useMemo(
    () => ['all', ...new Set(transactions.map((tx) => tx.category))],
    [transactions],
  )

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase()
    const list = transactions.filter((tx) => {
      const matchesSearch =
        query.length === 0 ||
        tx.category.toLowerCase().includes(query) ||
        tx.note.toLowerCase().includes(query) ||
        tx.amount.toString().includes(query) ||
        tx.date.includes(query)
      const matchesType = typeFilter === 'all' || tx.type === typeFilter
      const matchesCategory = categoryFilter === 'all' || tx.category === categoryFilter
      return matchesSearch && matchesType && matchesCategory
    })

    const sorted = [...list]
    if (sortBy === 'date_desc') sorted.sort((a, b) => b.date.localeCompare(a.date))
    if (sortBy === 'date_asc') sorted.sort((a, b) => a.date.localeCompare(b.date))
    if (sortBy === 'amount_desc') sorted.sort((a, b) => b.amount - a.amount)
    if (sortBy === 'amount_asc') sorted.sort((a, b) => a.amount - b.amount)
    return sorted
  }, [transactions, search, typeFilter, categoryFilter, sortBy])

  const insights = useMemo(() => {
    const highest = spendingBreakdown[0]
    const monthly = [...monthlyData]
    const current = monthly.at(-1)
    const previous = monthly.at(-2)
    const trendText =
      current && previous
        ? current.expense >= previous.expense
          ? `Expenses increased by ${formatCurrency(current.expense - previous.expense)} vs last month.`
          : `Expenses dropped by ${formatCurrency(previous.expense - current.expense)} vs last month.`
        : 'Add at least two months of data to unlock month-over-month comparison.'

    return {
      highest: highest
        ? `${highest.name} is your highest spend category at ${formatCurrency(highest.value)}.`
        : 'No expense data yet.',
      trendText,
      savings: totals.balance > 0 ? `You are net positive by ${formatCurrency(totals.balance)}.` : 'Spending is higher than income right now.',
    }
  }, [spendingBreakdown, monthlyData, totals.balance])

  const resetForm = () => {
    setForm({ date: '', amount: '', category: '', type: 'expense', note: '' })
    setEditingTxId(null)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (role !== ROLES.admin) return

    const normalized = {
      id: editingTxId ?? Date.now(),
      date: form.date,
      amount: Number(form.amount),
      category: form.category.trim(),
      type: form.type,
      note: form.note.trim() || '-',
    }

    if (!normalized.date || !normalized.amount || !normalized.category) return

    setTransactions((prev) =>
      editingTxId ? prev.map((tx) => (tx.id === editingTxId ? normalized : tx)) : [normalized, ...prev],
    )
    resetForm()
  }

  const startEdit = (tx) => {
    if (role !== ROLES.admin) return
    setEditingTxId(tx.id)
    setForm({
      date: tx.date,
      amount: String(tx.amount),
      category: tx.category,
      type: tx.type,
      note: tx.note === '-' ? '' : tx.note,
    })
  }

  return (
    <div className="dashboard">
      <header className="topbar">
        <div>
          <p className="eyebrow">Finance Dashboard</p>
          <h1>Personal Overview</h1>
        </div>
        <label className="role-switch">
          Role
          <select value={role} onChange={(event) => setRole(event.target.value)}>
            <option value={ROLES.viewer}>Viewer</option>
            <option value={ROLES.admin}>Admin</option>
          </select>
        </label>
      </header>

      <section className="cards">
        <article className="card">
          <p>Total Balance</p>
          <h2>{formatCurrency(totals.balance)}</h2>
        </article>
        <article className="card">
          <p>Total Income</p>
          <h2>{formatCurrency(totals.income)}</h2>
        </article>
        <article className="card">
          <p>Total Expenses</p>
          <h2>{formatCurrency(totals.expenses)}</h2>
        </article>
      </section>

      <section className="charts-grid">
        <article className="panel">
          <h3>Balance Trend</h3>
          <div className="chart-wrap">
            {monthlyData.length === 0 ? (
              <p className="empty">No trend data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={monthlyData}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                  <Line type="monotone" dataKey="balance" stroke="#4f46e5" strokeWidth={3} />
                  <Line type="monotone" dataKey="income" stroke="#15803d" strokeWidth={2} />
                  <Line type="monotone" dataKey="expense" stroke="#be123c" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <article className="panel">
          <h3>Spending Breakdown</h3>
          <div className="chart-wrap">
            {spendingBreakdown.length === 0 ? (
              <p className="empty">No expense categories yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={spendingBreakdown} dataKey="value" nameKey="name" outerRadius={90} label>
                    {spendingBreakdown.map((entry, index) => (
                      <Cell key={entry.name} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>
      </section>

      <section className="panel insights">
        <h3>Insights</h3>
        <div className="insights-list">
          <p>{insights.highest}</p>
          <p>{insights.trendText}</p>
          <p>{insights.savings}</p>
        </div>
      </section>

      <section className="panel transactions">
        <div className="panel-header">
          <h3>Transactions</h3>
          <span className={`role-badge ${role}`}>{role}</span>
        </div>

        <div className="filters">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by category, note, amount..."
          />
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === 'all' ? 'All categories' : category}
              </option>
            ))}
          </select>
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
            <option value="date_desc">Date: newest first</option>
            <option value="date_asc">Date: oldest first</option>
            <option value="amount_desc">Amount: high to low</option>
            <option value="amount_asc">Amount: low to high</option>
          </select>
        </div>

        {role === ROLES.admin && (
          <form className="tx-form" onSubmit={handleSubmit}>
            <h4>{editingTxId ? 'Edit transaction' : 'Add transaction'}</h4>
            <div className="form-grid">
              <input type="date" value={form.date} onChange={(event) => setForm((prev) => ({ ...prev, date: event.target.value }))} />
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Amount"
                value={form.amount}
                onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
              />
              <input
                type="text"
                placeholder="Category"
                value={form.category}
                onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
              />
              <select value={form.type} onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value }))}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
              <input
                type="text"
                placeholder="Note"
                value={form.note}
                onChange={(event) => setForm((prev) => ({ ...prev, note: event.target.value }))}
              />
            </div>
            <div className="form-actions">
              <button type="submit">{editingTxId ? 'Update' : 'Add'}</button>
              {editingTxId && (
                <button type="button" className="ghost" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}

        <div className="table-wrap">
          {filteredTransactions.length === 0 ? (
            <p className="empty">No transactions found for current filters.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Note</th>
                  {role === ROLES.admin && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{monthLabel(tx.date)}</td>
                    <td>{tx.category}</td>
                    <td>
                      <span className={`pill ${tx.type}`}>{tx.type}</span>
                    </td>
                    <td>{formatCurrency(tx.amount)}</td>
                    <td>{tx.note}</td>
                    {role === ROLES.admin && (
                      <td>
                        <button className="table-btn" onClick={() => startEdit(tx)}>
                          Edit
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  )
}

export default App
