document.addEventListener('DOMContentLoaded', () => {
    console.log("Cart System Active");
    initCart();
});

function initCart() {
    let cart = JSON.parse(localStorage.getItem('myStoreCart')) || [];
    updateCartUI(cart);

    // This listens for ANY click on the page
    document.addEventListener('click', (e) => {
        // Find the closest "card" regardless of which page we are on
        const shopCard = e.target.closest('.adv-card');
        const homeCard = e.target.closest('.minimal-card');
        
        // Only proceed if the user clicked something inside a card that looks like a button/link
        if ((shopCard && e.target.classList.contains('adv-cart-btn')) || 
            (homeCard && e.target.classList.contains('view-link'))) {
            
            e.preventDefault();
            console.log("Add to cart clicked!");

            let name, price, image;

            if (shopCard) {
                name = shopCard.querySelector('h3').innerText;
                price = shopCard.querySelector('.adv-price').innerText;
                image = shopCard.querySelector('img').src;
            } else if (homeCard) {
                name = homeCard.querySelector('h3').innerText;
                price = homeCard.querySelector('.price').innerText;
                image = homeCard.querySelector('img').src;
            }

            const product = {
                id: name.trim().replace(/\s+/g, '-').toLowerCase(),
                name: name.trim(),
                price: parseFloat(price.replace(/[^0-9.]/g, '')),
                image: image,
                quantity: 1
            };

            console.log("Product captured:", product);
            addToCart(product);
        }
    });
}

function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem('myStoreCart')) || [];
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push(product);
    }

    localStorage.setItem('myStoreCart', JSON.stringify(cart));
    updateCartUI(cart);
    
    // Force open the cart drawer
    const overlay = document.getElementById('cartOverlay');
    if(overlay) overlay.classList.add('active');
}

function updateCartUI(cart) {
    const cartContainer = document.querySelector('.cart-content');
    const badge = document.querySelector('.cart-badge');
    const totalDisplay = document.querySelector('.checkout-btn span:last-child');
    
    // Update Badge Count
    if (badge) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.innerText = totalItems;
        badge.style.display = totalItems > 0 ? 'flex' : 'none';
    }

    if (!cartContainer) return;

    if (cart.length === 0) {
        cartContainer.innerHTML = `<div class="empty-cart-msg"><p>Your bag is currently empty.</p></div>`;
        if(totalDisplay) totalDisplay.innerText = "PKR 0.00";
        return;
    }

    let cartHTML = '';
    let grandTotal = 0;

    cart.forEach(item => {
        grandTotal += (item.price * item.quantity);
        cartHTML += `
            <div class="cart-item" style="display: flex; gap: 15px; margin-bottom: 20px; align-items: center; border-bottom: 1px solid #222; padding-bottom: 10px;">
                <img src="${item.image}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;">
                <div style="flex: 1;">
                    <h4 style="color: white; margin: 0; font-size: 0.9rem;">${item.name}</h4>
                    <p style="color: #30a632; margin: 5px 0;">PKR ${item.price.toLocaleString()}</p>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <button onclick="changeQty('${item.id}', -1)" style="background: #222; border: none; color: white; cursor: pointer; padding: 2px 8px;">-</button>
                        <span style="color: white;">${item.quantity}</span>
                        <button onclick="changeQty('${item.id}', 1)" style="background: #222; border: none; color: white; cursor: pointer; padding: 2px 8px;">+</button>
                    </div>
                </div>
                <button onclick="removeFromCart('${item.id}')" style="background: transparent; border: none; color: #ff4d4d; cursor: pointer; font-size: 1.2rem;">&times;</button>
            </div>`;
    });

    cartContainer.innerHTML = cartHTML;
    if(totalDisplay) totalDisplay.innerText = `PKR ${grandTotal.toLocaleString()}`;
}

window.changeQty = (id, delta) => {
    let cart = JSON.parse(localStorage.getItem('myStoreCart'));
    const item = cart.find(i => i.id === id);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) return removeFromCart(id);
        localStorage.setItem('myStoreCart', JSON.stringify(cart));
        updateCartUI(cart);
    }
};

window.removeFromCart = (id) => {
    let cart = JSON.parse(localStorage.getItem('myStoreCart'));
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem('myStoreCart', JSON.stringify(cart));
    updateCartUI(cart);
};

