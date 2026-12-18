import { useEffect, useState } from 'react';

const API_URL = 'http://localhost:5001';

export default function App() {
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [budgetInput, setBudgetInput] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editCategory, setEditCategory] = useState('Food');
  const [error, setError] = useState('');

  async function loadData() {
    try {
      const [budgetRes, expensesRes] = await Promise.all([
        fetch(API_URL + '/api/budget'),
        fetch(API_URL + '/api/expenses')
      ]);
      const budgetData = await budgetRes.json();
      const expensesData = await expensesRes.json();
      setMonthlyBudget(budgetData.monthlyBudget);
      setBudgetInput(String(budgetData.monthlyBudget));
      setExpenses(expensesData);
    } catch {
      setError('Could not load data from backend.');
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleBudgetSave(e) {
    e.preventDefault();
    setError('');
    const res = await fetch(API_URL + '/api/budget', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ monthlyBudget: Number(budgetInput) })
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Failed to update budget');
      return;
    }
    setMonthlyBudget(data.monthlyBudget);
  }

  async function handleAddExpense(e) {
    e.preventDefault();
    setError('');
    const res = await fetch(API_URL + '/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: title,
        amount: Number(amount),
        category: category
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Failed to add expense');
      return;
    }
    setExpenses(function (prev) {
      return prev.concat(data);
    });
    setTitle('');
    setAmount('');
  }

  function startEditing(exp) {
    setError('');
    setEditingId(exp.id);
    setEditTitle(exp.title);
    setEditAmount(String(exp.amount));
    setEditCategory(exp.category);
  }

  async function handleSaveEdit(id) {
    setError('');
    const res = await fetch(API_URL + '/api/expenses/' + id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: editTitle,
        amount: Number(editAmount),
        category: editCategory
      })
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Failed to update expense');
      return;
    }
    setExpenses(function (prev) {
      return prev.map(function (item) {
        return item.id === id ? data : item;
      });
    });
    setEditingId(null);
  }

  async function handleDeleteExpense(id) {
    setError('');
    const res = await fetch(API_URL + '/api/expenses/' + id, {
      method: 'DELETE'
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Failed to delete expense');
      return;
    }
    setExpenses(function (prev) {
      return prev.filter(function (item) {
        return item.id !== id;
      });
    });
    if (editingId === id) {
      setEditingId(null);
    }
  }

  const totalSpent = expenses.reduce(function (sum, item) {
    return sum + Number(item.amount);
  }, 0);
  const remaining = monthlyBudget - totalSpent;

  return (
    <main style={{ maxWidth: 720, margin: '2rem auto', fontFamily: 'sans-serif', padding: '0 1rem' }}>
      <h1>BudgetMate</h1>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <section style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <div><strong>Budget:</strong> {monthlyBudget.toFixed(2)}</div>
        <div><strong>Spent:</strong> {totalSpent.toFixed(2)}</div>
        <div><strong>Remaining:</strong> {remaining.toFixed(2)}</div>
      </section>

      <form onSubmit={handleBudgetSave} style={{ marginBottom: '1.5rem' }}>
        <label>
          Monthly Budget:{' '}
          <input
            type="number"
            step="0.01"
            value={budgetInput}
            onChange={function (e) { setBudgetInput(e.target.value); }}
          />
        </label>{' '}
        <button type="submit">Save Budget</button>
      </form>

      <form onSubmit={handleAddExpense} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <input
          type="text"
          placeholder="Expense title"
          value={title}
          onChange={function (e) { setTitle(e.target.value); }}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Amount"
          value={amount}
          onChange={function (e) { setAmount(e.target.value); }}
        />
        <select
          value={category}
          onChange={function (e) { setCategory(e.target.value); }}
        >
          <option value="Food">Food</option>
          <option value="Transport">Transport</option>
          <option value="Bills">Bills</option>
          <option value="Shopping">Shopping</option>
          <option value="Other">Other</option>
        </select>
        <button type="submit">Add Expense</button>
      </form>

      <h2>Expenses</h2>
      <ul>
        {expenses.map(function (exp) {
          return (
            <li key={exp.id} style={{ marginBottom: '0.5rem' }}>
              {editingId === exp.id ? (
                <>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={function (e) { setEditTitle(e.target.value); }}
                  />{' '}
                  <input
                    type="number"
                    step="0.01"
                    value={editAmount}
                    onChange={function (e) { setEditAmount(e.target.value); }}
                  />{' '}
                  <select
                    value={editCategory}
                    onChange={function (e) { setEditCategory(e.target.value); }}
                  >
                    <option value="Food">Food</option>
                    <option value="Transport">Transport</option>
                    <option value="Bills">Bills</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Other">Other</option>
                  </select>{' '}
                  <button type="button" onClick={function () { handleSaveEdit(exp.id); }}>Save</button>{' '}
                  <button type="button" onClick={function () { setEditingId(null); }}>Cancel</button>
                </>
              ) : (
                <>
                  {exp.title} ({exp.category}) - {Number(exp.amount).toFixed(2)} on {exp.date}{' '}
                  <button type="button" onClick={function () { startEditing(exp); }}>Edit</button>{' '}
                  <button type="button" onClick={function () { handleDeleteExpense(exp.id); }}>Delete</button>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
