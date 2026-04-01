# Finance Dashboard UI

A responsive frontend-only finance dashboard built with React + Vite.  
It demonstrates component design, state management, role-based UI behavior, chart-based insights, and transaction management using mock data.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm run dev
```

3. Build for production:

```bash
npm run build
```

## Features Implemented

### 1) Dashboard Overview
- Summary cards: Total Balance, Income, Expenses
- Time-based visualization: monthly balance/income/expense trend (line chart)
- Categorical visualization: expense breakdown by category (pie chart)

### 2) Transactions Section
- Table with Date, Amount, Category, Type, and Note
- Search by text (category/note/amount/date)
- Filters for transaction type and category
- Sorting by date and amount (asc/desc)
- Empty state when no records match filters

### 3) Basic Role-Based UI (Frontend Simulation)
- Role switcher: `Viewer` / `Admin`
- Viewer: read-only dashboard and transactions
- Admin: can add and edit transactions directly from the UI

### 4) Insights Section
- Highest spending category insight
- Month-over-month expense comparison insight
- Net position observation (positive vs overspending)

### 5) State Management Approach
- `useState` for:
  - transactions
  - filters/search/sort
  - selected role
  - transaction form state
- `useMemo` for derived analytics:
  - totals
  - monthly chart data
  - spending breakdown
  - filtered/sorted transaction list
  - insight messages
- `useEffect` for localStorage persistence

### 6) UI/UX
- Clean card/panel-based layout
- Responsive breakpoints for mobile/tablet/desktop
- Clear visual tags for income vs expense
- Graceful no-data handling in charts and tables

## Optional Enhancements Included
- localStorage persistence for transactions
- lightweight visual polish and role badges

## Assumptions
- Data is mock/static and frontend-only
- Editing is supported, delete is out of scope for this version
- Currency is shown in USD format for consistency
