const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const dataPath = path.join(__dirname, 'users.json');

app.use(express.json());
app.use(express.static(path.join(__dirname)));

function readUsers() {
  try {
    const raw = fs.readFileSync(dataPath, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (err) {
    return [];
  }
}

function saveUsers(users) {
  fs.writeFileSync(dataPath, JSON.stringify(users, null, 2));
}

app.get('/api/menu', (req, res) => {
  const menu = [
    { id: 1, name: 'Margherita Pizza', price: 299, description: 'Classic cheese pizza with fresh basil.', image: 'https://via.placeholder.com/320x200?text=Margherita+Pizza' },
    { id: 2, name: 'Farmhouse Pizza', price: 399, description: 'Pepper, olives, onion, and mushrooms.', image: 'https://via.placeholder.com/320x200?text=Farmhouse+Pizza' },
    { id: 3, name: 'Coke', price: 60, description: 'Chilled soft drink to complete your meal.', image: 'https://via.placeholder.com/320x200?text=Coke' },
    { id: 4, name: 'Veg Burger', price: 149, description: 'Juicy patty with fresh lettuce and sauce.', image: 'https://via.placeholder.com/320x200?text=Veg+Burger' },
    { id: 5, name: 'French Fries', price: 99, description: 'Crispy golden fries with seasoning.', image: 'https://via.placeholder.com/320x200?text=French+Fries' },
    { id: 6, name: 'Pasta', price: 259, description: 'Rich tomato sauce with creamy cheese.', image: 'https://via.placeholder.com/320x200?text=Pasta' },
    { id: 7, name: 'Fresh Salad', price: 119, description: 'Healthy bowl with greens, tomato, and dressing.', image: 'https://via.placeholder.com/320x200?text=Salad' },
    { id: 8, name: 'Ice Cream', price: 89, description: 'Cool dessert with creamy vanilla flavor.', image: 'https://via.placeholder.com/320x200?text=Ice+Cream' }
  ];
  res.json(menu);
});

app.post('/api/signup', (req, res) => {
  const { name, phone, address, email, password } = req.body;

  if (!name || !phone || !address || !email || !password) {
    return res.status(400).json({ success: false, message: 'Sab fields bharna zaroori hai.' });
  }

  const users = readUsers();
  if (users.find(user => user.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ success: false, message: 'Email pehle se registered hai.' });
  }

  users.push({ name, phone, address, email, password });
  saveUsers(users);
  res.json({ success: true, message: `Signup successful! Welcome ${name}` });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email aur password dono chahiye.' });
  }

  const users = readUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.password !== password) {
    return res.status(401).json({ success: false, message: 'Invalid credentials.' });
  }

  res.json({ success: true, message: `Login successful! Welcome ${user.name}` });
});

app.post('/api/order', (req, res) => {
  const { cartItems, orderType, userEmail } = req.body;
  if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
    return res.status(400).json({ success: false, message: 'Cart is empty.' });
  }

  const totalAmount = cartItems.reduce((sum, item) => sum + (item.price || 0), 0);
  const orderId = `DFE-${Date.now()}`;
  res.json({ success: true, orderId, totalAmount, orderType, message: 'Order placed successfully.' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
