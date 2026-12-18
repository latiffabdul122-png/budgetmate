const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5001;

app.use(cors());
app.use(express.json());

let monthlyBudget = 500;
let expenses = [
  { id: 1, title: 'Lunch', amount: 12, category: 'Food', date: '2026-12-13' }
];
let nextId = 2;

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'BudgetMate API' });
});

app.get('/api/budget', (req, res) => {
  res.json({ monthlyBudget });
});

app.put('/api/budget', (req, res) => {
  const value = Number(req.body.monthlyBudget);
  if (Number.isNaN(value) || value < 0) {
    return res.status(400).json({ error: 'Invalid budget amount' });
  }
  monthlyBudget = value;
  res.json({ monthlyBudget });
});

app.get('/api/expenses', (req, res) => {
  res.json(expenses);
});

app.post('/api/expenses', (req, res) => {
  const { title, amount, category, date } = req.body;
  const numericAmount = Number(amount);
  if (!title || Number.isNaN(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({ error: 'Title and positive amount are required' });
  }
  const newExpense = {
    id: nextId++,
    title: title.trim(),
    amount: numericAmount,
    category: category || 'Other',
    date: date || new Date().toISOString().slice(0, 10)
  };
  expenses.push(newExpense);
  res.status(201).json(newExpense);
});

app.put('/api/expenses/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = expenses.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Expense not found' });
  }

  const { title, amount, category } = req.body;
  const numericAmount = Number(amount);
  if (!title || Number.isNaN(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({ error: 'Title and positive amount are required' });
  }

  expenses[index] = {
    ...expenses[index],
    title: title.trim(),
    amount: numericAmount,
    category: category || expenses[index].category
  };
  res.json(expenses[index]);
});

app.delete('/api/expenses/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = expenses.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Expense not found' });
  }

  expenses.splice(index, 1);
  res.json({ deletedId: id });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
