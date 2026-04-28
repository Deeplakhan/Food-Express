let cart = JSON.parse(localStorage.getItem('deepFoodCart') || '[]');
let total = 0;
let orderType = localStorage.getItem('deepFoodOrderType') || 'Delivery';

function saveCart() {
    localStorage.setItem('deepFoodCart', JSON.stringify(cart));
}

function saveOrderType() {
    localStorage.setItem('deepFoodOrderType', orderType);
}

function addToCart(name, price) {
    cart.push({name, price});
    saveCart();
    updateUI();
    showStatus(`Added ${name} to cart.`);
}

function updateUI() {
    const list = document.getElementById('cart-items');
    const totalDisplay = document.getElementById('total-price');
    const qrContainer = document.getElementById('qr-container');
    if (!list) return;

    list.innerHTML = "";
    total = 0;

    if (cart.length === 0) {
        list.innerHTML = '<p>Your cart is empty.</p>';
    } else {
        cart.forEach((item, index) => {
            total += item.price;
            list.innerHTML += `<div class="cart-item"><span>${item.name} - ₹${item.price}</span><button class="delete-btn" onclick="deleteCartItemByIndex(${index})">Delete</button></div>`;
        });
    }

    if (totalDisplay) {
        totalDisplay.innerText = total;
    }

    if (qrContainer && total === 0) {
        qrContainer.style.display = 'none';
    }
}

function deleteCartItemByIndex(index) {
    if (index >= 0 && index < cart.length) {
        const itemName = cart[index].name;
        cart.splice(index, 1);
        saveCart();
        updateUI();
        showStatus(`Removed ${itemName} from cart.`);
    }
}

function handleRemove(event) {
    event.preventDefault();
    const name = document.getElementById('remove-name').value.trim();

    if (!name) {
        showRemoveMessage('Item name likho pehle.', true);
        return;
    }

    removeFromCart(name);
    document.getElementById('remove-name').value = '';
}

function removeFromCart(name) {
    const index = cart.findIndex(item => item.name.toLowerCase() === name.toLowerCase());

    if (index === -1) {
        showRemoveMessage(`"${name}" cart mein nahi mila.`, true);
        return;
    }

    cart.splice(index, 1);
    saveCart();
    updateUI();
    showRemoveMessage(`"${name}" remove kar diya gaya.`, false);
}

function showRemoveMessage(text, isError = false) {
    const message = document.getElementById('remove-message');
    if (!message) {
        alert(text);
        return;
    }
    message.innerText = text;
    message.style.color = isError ? '#e74c3c' : '#2ecc71';

    setTimeout(() => {
        if (message.innerText === text) {
            message.innerText = '';
        }
    }, 3000);
}

function showStatus(text) {
    const message = document.getElementById('status-message');
    if (!message) return;
    message.innerText = text;
    message.style.color = '#2ecc71';
    setTimeout(() => {
        if (message.innerText === text) {
            message.innerText = '';
        }
    }, 3000);
}

function updateOrderType(value) {
    orderType = value;
    saveOrderType();
    const label = document.getElementById('order-type-label');
    if (label) {
        label.innerText = value;
    }
}

function getUserEmail() {
    return localStorage.getItem('deepFoodUserEmail') || '';
}

function saveUserData(email, name) {
    localStorage.setItem('deepFoodUserEmail', email);
    if (name) {
        localStorage.setItem('deepFoodUserName', name);
    }
}

function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value.trim();
    const message = document.getElementById('login-message');

    if (!email || !password) {
        message.innerText = 'Email aur password dono bharo.';
        message.style.color = '#e74c3c';
        return;
    }

    fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    })
    .then(response => response.json().then(body => ({ status: response.status, body })))
    .then(result => {
        if (result.status === 200 && result.body.success) {
            message.innerText = result.body.message;
            message.style.color = '#2ecc71';
            saveUserData(email);
            document.getElementById('login-form').reset();
        } else {
            message.innerText = result.body.message || 'Login failed.';
            message.style.color = '#e74c3c';
        }
    })
    .catch(() => {
        message.innerText = 'Server error. Thoda baad try karo.';
        message.style.color = '#e74c3c';
    });
}

function handleSignup(event) {
    event.preventDefault();
    const name = document.getElementById('signup-name').value.trim();
    const phone = document.getElementById('signup-phone').value.trim();
    const address = document.getElementById('signup-address').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value.trim();
    const message = document.getElementById('signup-message');

    if (!name || !phone || !address || !email || !password) {
        message.innerText = 'Sab fields bharna zaroori hai.';
        message.style.color = '#e74c3c';
        return;
    }

    fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, address, email, password })
    })
    .then(response => response.json().then(body => ({ status: response.status, body })))
    .then(result => {
        if (result.status === 200 && result.body.success) {
            message.innerText = result.body.message;
            message.style.color = '#2ecc71';
            saveUserData(email, name);
            document.getElementById('signup-form').reset();
        } else {
            message.innerText = result.body.message || 'Signup failed.';
            message.style.color = '#e74c3c';
        }
    })
    .catch(() => {
        message.innerText = 'Server error. Thoda baad try karo.';
        message.style.color = '#e74c3c';
    });
}

function submitOrder() {
    const orderMessage = document.getElementById('order-message');
    const userEmail = getUserEmail();

    if (!userEmail) {
        if (orderMessage) {
            orderMessage.innerText = 'Please login first to place your order.';
            orderMessage.style.color = '#e74c3c';
        }
        return;
    }

    if (!cart.length) {
        if (orderMessage) {
            orderMessage.innerText = 'Your cart is empty.';
            orderMessage.style.color = '#e74c3c';
        }
        return;
    }

    fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cartItems: cart, orderType, userEmail })
    })
    .then(response => response.json().then(body => ({ status: response.status, body })))
    .then(result => {
        if (result.status === 200 && result.body.success) {
            if (orderMessage) {
                orderMessage.innerText = `${result.body.message} Order ID: ${result.body.orderId}`;
                orderMessage.style.color = '#2ecc71';
            }
            cart = [];
            saveCart();
            updateUI();
        } else {
            if (orderMessage) {
                orderMessage.innerText = result.body.message || 'Order failed.';
                orderMessage.style.color = '#e74c3c';
            }
        }
    })
    .catch(() => {
        if (orderMessage) {
            orderMessage.innerText = 'Server error. Try again later.';
            orderMessage.style.color = '#e74c3c';
        }
    });
}

function loadMenu() {
    const menuGrid = document.getElementById('menu-items');
    if (!menuGrid) return;

    fetch('/api/menu')
        .then(response => response.json())
        .then(items => {
            if (!Array.isArray(items)) {
                return;
            }

            menuGrid.innerHTML = items.map(item => {
                const safeName = item.name.replace(/'/g, "\\'");
                return `
                    <article class="food-card">
                        <img src="${item.image}" alt="${item.name}">
                        <div class="food-info">
                            <h3>${item.name}</h3>
                            <p>${item.description}</p>
                            <div class="food-actions">
                                <span>₹${item.price}</span>
                                <button onclick="addToCart('${safeName}', ${item.price})">Add</button>
                            </div>
                        </div>
                    </article>
                `;
            }).join('');
        })
        .catch(() => {
            const statusMessage = document.getElementById('status-message');
            if (statusMessage) {
                statusMessage.innerText = 'Unable to load backend menu. Showing offline menu cards.';
                statusMessage.style.color = '#e67e22';
            }
        });
}

function initPage() {
    if (document.getElementById('cart-items')) {
        updateUI();
    }
    const orderLabel = document.getElementById('order-type-label');
    if (orderLabel) {
        orderLabel.innerText = orderType;
    }
    const selectedInput = document.querySelector(`input[name='deliveryType'][value='${orderType}']`);
    if (selectedInput) {
        selectedInput.checked = true;
    }
    if (document.getElementById('menu-items')) {
        loadMenu();
    }
}

document.addEventListener('DOMContentLoaded', initPage);

function generateQR() {
    if(total === 0) {
        alert("Pehle items add karein!");
        return;
    }

    const qrContainer = document.getElementById('qr-container');
    const qrImg = document.getElementById('qr-code');
    
    // UPI URL Format: upi://pay?pa=YOUR_UPI_ID&pn=NAME&am=AMOUNT&cu=INR
    // Note: Replace 'yourname@upi' with your actual UPI ID
    const upiID = "yourname@upi"; 
    const upiURL = `upi://pay?pa=${upiID}&pn=DeepFood&am=${total}&cu=INR`;
    
    // Google Chart API for QR Code
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiURL)}`;
    qrContainer.style.display = "block";
}