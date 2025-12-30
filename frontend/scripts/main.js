// Main JavaScript for MilkMithas Dairy App

// Global Variables
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let products = [];
let previousOrders = JSON.parse(localStorage.getItem('previousOrders')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    applySubscriptionBenefits();
    optimizeMobilePerformance();
});

// Initialize App
function initializeApp() {
    loadProducts();
    updateCartCount();
    setupEventListeners();
    loadUserData();
    
    if (document.getElementById('products-container')) {
        displayProducts();
    }
    
    if (document.getElementById('reorderContainer')) {
        loadPreviousOrders();
    }
    
    if (document.getElementById('frequentlyBought')) {
        loadFrequentlyBought();
    }
    
    if (document.getElementById('cartItemsContainer')) {
        loadCartItems();
    }
    
    if (document.getElementById('checkoutItems')) {
        loadCheckoutItems();
    }
}

// Load products from JSON
async function loadProducts() {
    try {
        const response = await fetch('scripts/products.json');
        products = await response.json();
        
        if (document.getElementById('products-container')) {
            displayProducts();
        }
    } catch (error) {
        console.error('Error loading products:', error);
        products = getDefaultProducts();
        if (document.getElementById('products-container')) {
            displayProducts();
        }
    }
}

// Default products
function getDefaultProducts() {
    return [
        {
            id: 1,
            name: "Fresh Cow Milk",
            description: "Pure, pasteurized cow milk straight from the farm",
            price: 45,
            oldPrice: 50,
            image: "images/product-placeholder.jpg",
            category: "milk",
            badge: "Chef's Pick",
            rating: 4.8,
            tag: "chef-pick"
        },
        {
            id: 2,
            name: "Homemade Curd",
            description: "Creamy, traditional curd made with love",
            price: 40,
            oldPrice: 45,
            image: "images/product-placeholder.jpg",
            category: "curd",
            badge: "Farm Special",
            rating: 4.7,
            tag: "farm-special"
        },
        {
            id: 3,
            name: "Fresh Paneer",
            description: "Soft, homemade paneer for your favorite dishes",
            price: 80,
            oldPrice: 90,
            image: "images/product-placeholder.jpg",
            category: "paneer",
            badge: "New",
            rating: 4.9,
            tag: "new-arrival"
        },
        {
            id: 4,
            name: "Amul Butter",
            description: "Creamy butter for your bread and cooking",
            price: 50,
            oldPrice: 55,
            image: "images/product-placeholder.jpg",
            category: "butter",
            badge: "Popular",
            rating: 4.6,
            tag: "chef-pick"
        },
        {
            id: 5,
            name: "Desi Ghee",
            description: "Pure clarified butter with authentic flavor",
            price: 120,
            oldPrice: 140,
            image: "images/product-placeholder.jpg",
            category: "ghee",
            badge: "Farm Special",
            rating: 4.8,
            tag: "farm-special"
        },
        {
            id: 6,
            name: "Mango Lassi",
            description: "Refreshing yogurt drink with real mango pulp",
            price: 35,
            oldPrice: 40,
            image: "images/product-placeholder.jpg",
            category: "beverages",
            badge: "New",
            rating: 4.5,
            tag: "new-arrival"
        },
        {
            id: 7,
            name: "Whole Wheat Bread",
            description: "Freshly baked whole wheat bread",
            price: 35,
            oldPrice: 40,
            image: "images/product-placeholder.jpg",
            category: "bread",
            badge: "Healthy",
            rating: 4.3,
            tag: "chef-pick"
        }
    ];
}

// Setup Event Listeners
function setupEventListeners() {
    // Search functionality
    const searchInput = document.querySelector('.search-bar input');
    const searchBtn = document.querySelector('.search-bar button');
    
    if (searchInput && searchBtn) {
        searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') performSearch();
        });
    }

    // Categories
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            filterByCategory(category);
        });
    });

    // Product filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            const filter = this.getAttribute('data-filter');
            displayProducts(filter);
        });
    });

    // Add to cart buttons - using event delegation
    document.addEventListener('click', function(e) {
        // Add to cart
        if (e.target.classList.contains('add-to-cart') || e.target.closest('.add-to-cart')) {
            const button = e.target.classList.contains('add-to-cart') ? e.target : e.target.closest('.add-to-cart');
            const productId = parseInt(button.getAttribute('data-id'));
            addToCart(productId);
        }
        
        // Remove from cart
        if (e.target.classList.contains('remove-from-cart') || e.target.closest('.remove-from-cart')) {
            const button = e.target.classList.contains('remove-from-cart') ? e.target : e.target.closest('.remove-from-cart');
            const productId = parseInt(button.getAttribute('data-id'));
            removeFromCart(productId);
        }
        
        // Remove item from cart page
        if (e.target.classList.contains('remove-item') || e.target.closest('.remove-item')) {
            const button = e.target.classList.contains('remove-item') ? e.target : e.target.closest('.remove-item');
            const productId = parseInt(button.getAttribute('data-product-id'));
            removeFromCart(productId);
        }
        
        // Quantity buttons in cart
        if (e.target.classList.contains('quantity-btn') || e.target.closest('.quantity-btn')) {
            const button = e.target.classList.contains('quantity-btn') ? e.target : e.target.closest('.quantity-btn');
            const isMinus = button.classList.contains('minus');
            updateQuantity(button, isMinus ? -1 : 1);
        }
    });

    // Order Now button
    const orderNowBtn = document.getElementById('orderNowBtn');
    if (orderNowBtn) {
        orderNowBtn.addEventListener('click', function() {
            addToCart(1);
            addToCart(2);
            setTimeout(() => {
                window.location.href = 'cart.html';
            }, 500);
        });
    }

    // Subscribe buttons
    const subscribeBtns = document.querySelectorAll('.subscribe-btn');
    subscribeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const plan = this.getAttribute('data-plan');
            window.location.href = `subscription.html?plan=${plan}`;
        });
    });

    // Join Milkman button
    const joinMilkmanBtn = document.getElementById('joinMilkmanBtn');
    if (joinMilkmanBtn) {
        joinMilkmanBtn.addEventListener('click', function() {
            window.location.href = 'milkman-form.html';
        });
    }

    // Location check button
    const checkLocationBtn = document.getElementById('checkLocationBtn');
    if (checkLocationBtn) {
        checkLocationBtn.addEventListener('click', function() {
            showLocationModal();
        });
    }

    // Pincode check button
    const checkPincodeBtn = document.getElementById('checkPincodeBtn');
    if (checkPincodeBtn) {
        checkPincodeBtn.addEventListener('click', checkPincodeAvailability);
    }

    // Offer buttons
    const offerBtns = document.querySelectorAll('.offer-card .btn');
    offerBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const offerCard = this.closest('.offer-card');
            const offerTitle = offerCard.querySelector('h3').textContent;
            activateOffer(offerTitle);
        });
    });

    // Modal close buttons
    const modalCloseBtns = document.querySelectorAll('.modal-close');
    modalCloseBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            closeModal(modal);
        });
    });

    // Close modal when clicking outside
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeModal(e.target);
        }
    });

    // Check pincode availability
    const checkAvailabilityBtn = document.querySelector('.check-availability');
    if (checkAvailabilityBtn) {
        checkAvailabilityBtn.addEventListener('click', checkPincodeAvailability);
    }

    // Place order button
    const placeOrderBtn = document.getElementById('place-order');
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', placeOrder);
    }

    // Proceed to checkout button
    const proceedToCheckoutBtn = document.getElementById('proceedToCheckout');
    if (proceedToCheckoutBtn) {
        proceedToCheckoutBtn.addEventListener('click', function() {
            if (cart.length === 0) {
                showNotification('Your cart is empty!', 'error');
                return;
            }
            window.location.href = 'checkout.html';
        });
    }

    // Form submissions
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    // Social login buttons
    const googleLoginBtn = document.querySelector('.btn-social.google');
    const facebookLoginBtn = document.querySelector('.btn-social.facebook');
    
    if (googleLoginBtn) {
        googleLoginBtn.addEventListener('click', handleGoogleLogin);
    }
    
    if (facebookLoginBtn) {
        facebookLoginBtn.addEventListener('click', handleFacebookLogin);
    }

    // Milkman form submission
    const milkmanForm = document.getElementById('milkmanForm');
    if (milkmanForm) {
        milkmanForm.addEventListener('submit', handleMilkmanForm);
    }

    // Mobile menu toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    }

    // Mobile menu close
    const mobileMenuClose = document.querySelector('.mobile-menu-close');
    if (mobileMenuClose) {
        mobileMenuClose.addEventListener('click', toggleMobileMenu);
    }

    // Close mobile menu when clicking on overlay
    const mobileOverlay = document.querySelector('.mobile-overlay');
    if (mobileOverlay) {
        mobileOverlay.addEventListener('click', toggleMobileMenu);
    }

    // Close mobile menu when clicking on nav links
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', function() {
            toggleMobileMenu();
        });
    });

    // Chatbot toggle
    const chatbot = document.querySelector('.chatbot-icon');
    if (chatbot) {
        chatbot.addEventListener('click', toggleChatbot);
    }

    // Customer care links
    setupCustomerCareLinks();
}

// Search functionality
function performSearch() {
    const searchInput = document.querySelector('.search-bar input');
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (!searchTerm) {
        displayProducts('all');
        return;
    }
    
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );
    
    displaySearchResults(filteredProducts, searchTerm);
}

function displaySearchResults(filteredProducts, searchTerm) {
    const container = document.getElementById('products-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (filteredProducts.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search"></i>
                <h3>No products found for "${searchTerm}"</h3>
                <p>Try searching with different keywords</p>
            </div>
        `;
        return;
    }
    
    filteredProducts.forEach(product => {
        const productCard = createProductCard(product);
        container.appendChild(productCard);
    });
}

// Category filtering
function filterByCategory(category) {
    const filteredProducts = products.filter(product => 
        product.category === category
    );
    
    displayProducts('all', filteredProducts);
    
    // Update UI to show active category
    document.querySelectorAll('.category-card').forEach(card => {
        card.classList.remove('active');
    });
    document.querySelector(`.category-card[data-category="${category}"]`).classList.add('active');
    
    showNotification(`Showing ${category} products`);
}

// Display Products
function displayProducts(filter = 'all', customProducts = null) {
    const container = document.getElementById('products-container');
    if (!container) return;
    
    let filteredProducts = customProducts || products;
    
    if (filter !== 'all') {
        filteredProducts = filteredProducts.filter(product => product.tag === filter);
    }
    
    container.innerHTML = '';
    
    if (filteredProducts.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <i class="fas fa-box-open"></i>
                <h3>No products available</h3>
                <p>Check back later for new arrivals</p>
            </div>
        `;
        return;
    }
    
    filteredProducts.forEach(product => {
        const productCard = createProductCard(product);
        container.appendChild(productCard);
    });
}

// Create Product Card
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        ${product.badge ? `<div class="product-badge">${product.badge}</div>` : ''}
        <img src="${product.image}" alt="${product.name}" class="product-image">
        <div class="product-info">
            <h3 class="product-name">${product.name}</h3>
            <p class="product-desc">${product.description}</p>
            <div class="product-meta">
                <div class="product-price">
                    ₹${product.price}
                    ${product.oldPrice ? `<span class="product-old-price">₹${product.oldPrice}</span>` : ''}
                </div>
                <div class="product-rating">
                    <i class="fas fa-star"></i>
                    <span>${product.rating}</span>
                </div>
            </div>
            <div class="product-actions">
                <button class="btn btn-primary btn-sm add-to-cart" data-id="${product.id}">
                    <i class="fas fa-cart-plus"></i> Add to Cart
                </button>
                <button class="btn btn-outline btn-sm remove-from-cart" data-id="${product.id}" style="display: none;">
                    <i class="fas fa-trash"></i> Remove
                </button>
                <button class="btn btn-outline btn-sm quick-view" data-id="${product.id}">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        </div>
    `;
    
    // Check if product is in cart and update button state
    const isInCart = cart.some(item => item.id === product.id);
    if (isInCart) {
        const addBtn = card.querySelector('.add-to-cart');
        const removeBtn = card.querySelector('.remove-from-cart');
        if (addBtn && removeBtn) {
            addBtn.style.display = 'none';
            removeBtn.style.display = 'inline-flex';
        }
    }
    
    return card;
}

// Cart Functions
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    
    updateCartCount();
    saveCartToStorage();
    showNotification(`${product.name} added to cart!`);
    
    // Update button states
    updateProductButtonStates(productId, true);
    
    // Reload cart if on cart page
    if (window.location.pathname.includes('cart.html')) {
        loadCartItems();
    }
    
    // Reload checkout if on checkout page
    if (window.location.pathname.includes('checkout.html')) {
        loadCheckoutItems();
    }
}

function removeFromCart(productId) {
    const productIndex = cart.findIndex(item => item.id === productId);
    
    if (productIndex > -1) {
        const productName = cart[productIndex].name;
        cart.splice(productIndex, 1);
        
        updateCartCount();
        saveCartToStorage();
        showNotification(`${productName} removed from cart`);
        
        // Update button states
        updateProductButtonStates(productId, false);
        
        // Reload cart if on cart page
        if (window.location.pathname.includes('cart.html')) {
            loadCartItems();
        }
        
        // Reload checkout if on checkout page
        if (window.location.pathname.includes('checkout.html')) {
            loadCheckoutItems();
        }
    }
}

function updateProductButtonStates(productId, isInCart) {
    const addBtn = document.querySelector(`.add-to-cart[data-id="${productId}"]`);
    const removeBtn = document.querySelector(`.remove-from-cart[data-id="${productId}"]`);
    
    if (addBtn && removeBtn) {
        if (isInCart) {
            addBtn.style.display = 'none';
            removeBtn.style.display = 'inline-flex';
        } else {
            addBtn.style.display = 'inline-flex';
            removeBtn.style.display = 'none';
        }
    }
}

function loadCartItems() {
    const container = document.getElementById('cartItemsContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <i class="fas fa-shopping-cart"></i>
                <h3>Your cart is empty</h3>
                <p>Add some delicious dairy products to get started!</p>
                <button class="btn btn-primary" onclick="window.location.href='index.html'">Start Shopping</button>
            </div>
        `;
        updateCartSummary();
        return;
    }
    
    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.setAttribute('data-product-id', item.id);
        cartItem.innerHTML = `
            <div class="item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="item-details">
                <h3 class="item-name">${item.name}</h3>
                <p class="item-desc">Fresh dairy product</p>
                <div class="item-price">₹${item.price}</div>
            </div>
            <div class="item-quantity">
                <button class="quantity-btn minus">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="quantity-btn plus">+</button>
            </div>
            <div class="item-total">₹${item.price * item.quantity}</div>
            <button class="remove-item" data-product-id="${item.id}">
                <i class="fas fa-trash"></i>
            </button>
        `;
        container.appendChild(cartItem);
    });
    
    updateCartSummary();
}

function loadCheckoutItems() {
    const container = document.getElementById('checkoutItems');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (cart.length === 0) {
        container.innerHTML = '<div class="order-item"><span>No items in cart</span><span>₹0</span></div>';
        updateCheckoutSummary();
        return;
    }
    
    cart.forEach(item => {
        const orderItem = document.createElement('div');
        orderItem.className = 'order-item';
        orderItem.innerHTML = `
            <span>${item.name} x${item.quantity}</span>
            <span>₹${item.price * item.quantity}</span>
        `;
        container.appendChild(orderItem);
    });
    
    updateCheckoutSummary();
}

function updateQuantity(button, change) {
    const quantityElement = button.parentElement.querySelector('.quantity');
    let quantity = parseInt(quantityElement.textContent);
    
    quantity += change;
    
    if (quantity < 1) quantity = 1;
    
    quantityElement.textContent = quantity;
    
    // Update cart array
    const cartItem = button.closest('.cart-item');
    const productId = parseInt(cartItem.getAttribute('data-product-id'));
    const cartItemIndex = cart.findIndex(item => item.id === productId);
    
    if (cartItemIndex > -1) {
        cart[cartItemIndex].quantity = quantity;
        saveCartToStorage();
        updateCartItemTotal(cartItem, quantity);
        updateCartSummary();
        updateCartCount();
    }
}

function updateCartItemTotal(cartItem, quantity) {
    const price = parseInt(cartItem.querySelector('.item-price').textContent.replace('₹', ''));
    const totalElement = cartItem.querySelector('.item-total');
    
    const total = price * quantity;
    totalElement.textContent = `₹${total}`;
}

function updateCartCount() {
    const cartCountElements = document.querySelectorAll('.cart-count');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    cartCountElements.forEach(element => {
        element.textContent = totalItems;
    });
}

function updateCartSummary() {
    const subtotalElement = document.getElementById('subtotal');
    const taxElement = document.getElementById('tax');
    const totalElement = document.getElementById('total');
    
    if (subtotalElement && taxElement && totalElement) {
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        const tax = Math.round(subtotal * 0.05); // 5% tax
        const total = subtotal + tax;
        
        subtotalElement.textContent = `₹${subtotal}`;
        taxElement.textContent = `₹${tax}`;
        totalElement.textContent = `₹${total}`;
    }
}

function updateCheckoutSummary() {
    const subtotalElement = document.getElementById('checkoutSubtotal');
    const taxElement = document.getElementById('checkoutTax');
    const totalElement = document.getElementById('checkoutTotal');
    
    if (subtotalElement && taxElement && totalElement) {
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        const tax = Math.round(subtotal * 0.05); // 5% tax
        const total = subtotal + tax;
        
        subtotalElement.textContent = `₹${subtotal}`;
        taxElement.textContent = `₹${tax}`;
        totalElement.textContent = `₹${total}`;
    }
}

function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Previous Orders Functions
function loadPreviousOrders() {
    const container = document.getElementById('reorderContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (previousOrders.length === 0) {
        container.innerHTML = `
            <div class="no-orders">
                <i class="fas fa-shopping-bag"></i>
                <p>No previous orders found</p>
            </div>
        `;
        return;
    }
    
    // Sort orders by date (newest first)
    const sortedOrders = previousOrders.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedOrders.forEach(order => {
        const orderElement = createOrderElement(order);
        container.appendChild(orderElement);
    });
}

function createOrderElement(order) {
    const orderElement = document.createElement('div');
    orderElement.className = 'reorder-option';
    
    const orderDate = new Date(order.date).toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    orderElement.innerHTML = `
        <div class="reorder-details">
            <h4>Order #${order.id}</h4>
            <p>Placed on ${orderDate}</p>
            <div class="order-items-preview">
                ${order.items.slice(0, 3).map(item => 
                    `<span class="order-item-tag">${item.name} x${item.quantity}</span>`
                ).join('')}
                ${order.items.length > 3 ? `<span class="more-items">+${order.items.length - 3} more</span>` : ''}
            </div>
            <div class="order-total">Total: ₹${order.total}</div>
        </div>
        <button class="btn btn-primary reorder-btn" data-order-id="${order.id}">
            <i class="fas fa-redo"></i> Reorder
        </button>
    `;
    
    // Add event listener to reorder button
    const reorderBtn = orderElement.querySelector('.reorder-btn');
    reorderBtn.addEventListener('click', function() {
        reorderItems(order.id);
    });
    
    return orderElement;
}

function reorderItems(orderId) {
    const order = previousOrders.find(o => o.id === orderId);
    if (!order) {
        showNotification('Order not found', 'error');
        return;
    }
    
    // Clear current cart
    cart = [];
    
    // Add all items from the previous order to cart
    order.items.forEach(item => {
        cart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            image: item.image || 'images/product-placeholder.jpg',
            quantity: item.quantity
        });
    });
    
    saveCartToStorage();
    updateCartCount();
    showNotification('Previous order added to cart!');
    
    // Redirect to cart page
    setTimeout(() => {
        window.location.href = 'cart.html';
    }, 1000);
}

// Frequently Bought Together
function loadFrequentlyBought() {
    const container = document.getElementById('frequentlyBought');
    if (!container) return;
    
    // Get random products for demonstration
    const frequentlyBoughtProducts = products.slice(0, 4);
    
    container.innerHTML = '';
    
    frequentlyBoughtProducts.forEach(product => {
        const productElement = document.createElement('div');
        productElement.className = 'frequently-bought-item';
        productElement.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="product-details">
                <h5>${product.name}</h5>
                <p class="price">₹${product.price}</p>
                <button class="btn btn-outline btn-sm add-to-cart" data-id="${product.id}">
                    Add to Cart
                </button>
            </div>
        `;
        container.appendChild(productElement);
    });
}

// Location Access
function setupLocationAccess() {
    const locationAccess = document.querySelector('.location-access');
    
    if (locationAccess) {
        locationAccess.addEventListener('click', function() {
            showLocationModal();
        });
    }
}

// Modal Functions
function showLocationModal() {
    const modal = document.getElementById('locationModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modal) {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Pincode Availability Check
function checkPincodeAvailability() {
    const pincodeInput = document.getElementById('homePincode') || document.getElementById('pincode');
    const resultDiv = document.getElementById('locationResult') || document.getElementById('registerLocationResult');
    
    if (!pincodeInput) return;
    
    const pincode = pincodeInput.value.trim();
    
    if (!pincode || pincode.length !== 6 || !/^\d+$/.test(pincode)) {
        if (resultDiv) {
            resultDiv.style.display = 'block';
            resultDiv.innerHTML = '<p class="error">Please enter a valid 6-digit pincode</p>';
            resultDiv.className = 'location-result error';
        } else {
            showNotification('Please enter a valid 6-digit pincode', 'error');
        }
        return;
    }
    
    // Show loading
    if (resultDiv) {
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = '<p class="loading">Checking availability...</p>';
        resultDiv.className = 'location-result loading';
    }
    
    // Simulate API call
    setTimeout(() => {
        const availablePincodes = ['400001', '400053', '400051', '400049', '400050', '400094', '400092', '100001', '110001', '560001'];
        
        if (availablePincodes.includes(pincode)) {
            if (resultDiv) {
                resultDiv.innerHTML = `
                    <p class="success">🎉 Service available in your area!</p>
                    <p>We deliver to pincode: ${pincode}</p>
                    <button class="btn btn-primary" onclick="closeModal(document.getElementById('locationModal'))">
                        Start Shopping
                    </button>
                `;
                resultDiv.className = 'location-result success';
            } else {
                showNotification(`Service available in your area! Pincode: ${pincode}`);
            }
            
            // Save pincode
            localStorage.setItem('userPincode', pincode);
        } else {
            if (resultDiv) {
                resultDiv.innerHTML = `
                    <p class="error">😔 Sorry, we don't deliver to this pincode yet</p>
                    <p>We're expanding quickly! Please check back soon.</p>
                `;
                resultDiv.className = 'location-result error';
            } else {
                showNotification('Sorry, we currently don\'t deliver to this pincode', 'error');
            }
        }
    }, 1500);
}

// Offer Activation
function activateOffer(offerTitle) {
    let discount = 0;
    let productsToAdd = [];
    
    switch(offerTitle) {
        case 'First Order':
            discount = 50;
            showNotification(`🎉 ${discount}% off applied on your first order!`);
            break;
        case 'Milk & Curd Combo':
            productsToAdd = [1, 2]; // Milk and Curd
            productsToAdd.forEach(id => addToCart(id));
            showNotification('Milk & Curd combo added to cart with special price!');
            break;
        case 'Free Butter':
            addToCart(4); // Butter
            showNotification('Free butter will be added to your order above ₹200!');
            break;
        default:
            showNotification('Offer activated!');
    }
    
    if (discount > 0) {
        localStorage.setItem('activeOffer', JSON.stringify({
            title: offerTitle,
            discount: discount,
            type: 'percentage'
        }));
    }
}

// Form Handlers
function handleLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const password = formData.get('password');
    
    // Simple validation
    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    // Simulate login
    currentUser = {
        email: email,
        name: email.split('@')[0],
        loginTime: new Date().toISOString()
    };
    
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem('userLoggedIn', 'true');
    showNotification('Login successful!');
    
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

function handleRegister(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');
    
    if (!email || !password || !confirmPassword) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    
    // Save user data
    const userData = {
        email: email,
        name: formData.get('firstName') + ' ' + formData.get('lastName'),
        phone: formData.get('phone'),
        pincode: formData.get('pincode'),
        joinDate: new Date().toISOString()
    };
    
    localStorage.setItem('userData', JSON.stringify(userData));
    localStorage.setItem('userLoggedIn', 'true');
    
    showNotification('Account created successfully!');
    
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

function handleGoogleLogin() {
    showNotification('Google login would open here. For demo, redirecting to home.', 'info');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
}

function handleFacebookLogin() {
    showNotification('Facebook login would open here. For demo, redirecting to home.', 'info');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
}

function handleMilkmanForm(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const formDataObj = Object.fromEntries(formData.entries());
    
    // Validate required fields
    const requiredFields = ['fullName', 'email', 'phone', 'address', 'experience', 'milkSource', 'dailyCapacity', 'deliveryArea', 'vehicleType', 'storage', 'whyJoin'];
    for (let field of requiredFields) {
        if (!formDataObj[field]) {
            showNotification(`Please fill in ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`, 'error');
            return;
        }
    }
    
    // Save application
    const applications = JSON.parse(localStorage.getItem('milkmanApplications') || '[]');
    applications.push({
        ...formDataObj,
        applicationDate: new Date().toISOString(),
        status: 'pending'
    });
    
    localStorage.setItem('milkmanApplications', JSON.stringify(applications));
    
    showNotification('Application submitted successfully! We will contact you soon.');
    
    // Reset form
    e.target.reset();
    
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
}

// Order Placement
function placeOrder() {
    if (cart.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    
    // Create order
    const newOrder = {
        id: 'ORD' + Date.now(),
        date: new Date().toISOString(),
        items: [...cart],
        total: cart.reduce((total, item) => total + (item.price * item.quantity), 0),
        status: 'confirmed'
    };
    
    // Save to previous orders
    previousOrders.push(newOrder);
    localStorage.setItem('previousOrders', JSON.stringify(previousOrders));
    
    // Clear cart
    cart = [];
    saveCartToStorage();
    updateCartCount();
    
    showNotification('Order placed successfully! You will receive a confirmation on WhatsApp.');
    
    // Simulate WhatsApp tracking
    setTimeout(() => {
        showNotification('Your order is being prepared and will be delivered in 10 minutes!');
        
        // Redirect to home page
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    }, 2000);
}

// Customer Care Links
function setupCustomerCareLinks() {
    const aboutLinks = document.querySelectorAll('.about-link');
    const contactLinks = document.querySelectorAll('.contact-link');
    const privacyLinks = document.querySelectorAll('.privacy-link');
    const faqLinks = document.querySelectorAll('.faq-link');
    
    aboutLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            showCustomerCareModal('About Us', `
                <h3>About MilkMithas</h3>
                <p>MilkMithas is your trusted partner for fresh dairy products delivered right to your doorstep. We connect you directly with local farmers and milkmen to ensure you get the freshest, purest dairy products.</p>
                <p>Founded in 2023, we're committed to revolutionizing the dairy industry with technology and quality assurance.</p>
                <p><strong>Our Mission:</strong> To deliver farm-fresh dairy products within 10 minutes while supporting local dairy farmers.</p>
                <p><strong>Our Vision:</strong> To become India's most trusted dairy delivery platform.</p>
            `);
        });
    });
    
    contactLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            showCustomerCareModal('Contact Us', `
                <h3>Contact MilkMithas</h3>
                <div class="contact-info">
                    <p><strong>Customer Support:</strong> +91 98765 43210</p>
                    <p><strong>Email:</strong> support@milkMithas.com</p>
                    <p><strong>Address:</strong> 123 Dairy Street, Mumbai, India - 400053</p>
                    <p><strong>Business Hours:</strong> 6:00 AM - 10:00 PM (Everyday)</p>
                    <p><strong>Emergency Support:</strong> 24/7 available for delivery issues</p>
                </div>
            `);
        });
    });
    
    privacyLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            showCustomerCareModal('Privacy Policy', `
                <h3>Privacy Policy</h3>
                <p>We value your privacy and are committed to protecting your personal information.</p>
                
                <h4>Data Collection</h4>
                <p>We collect only necessary information for order processing and delivery:</p>
                <ul>
                    <li>Contact information (name, email, phone)</li>
                    <li>Delivery address and location data</li>
                    <li>Payment information (processed securely via Razorpay)</li>
                    <li>Order history and preferences</li>
                </ul>
                
                <h4>Data Usage</h4>
                <p>Your data is used solely for:</p>
                <ul>
                    <li>Order processing and delivery</li>
                    <li>Customer support</li>
                    <li>Service improvement</li>
                    <li>Personalized recommendations</li>
                </ul>
                
                <h4>Data Protection</h4>
                <p>We implement industry-standard security measures including encryption and secure servers to protect your information.</p>
                
                <h4>Your Rights</h4>
                <p>You have the right to access, correct, or delete your personal data at any time through your account settings.</p>
            `);
        });
    });
    
    faqLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            showCustomerCareModal('FAQs', `
                <h3>Frequently Asked Questions</h3>
                <div class="faq-content">
                    <div class="faq-item">
                        <h4>How fast is your delivery?</h4>
                        <p>We deliver within 10 minutes in serviced areas. Our optimized delivery network ensures you get fresh dairy products in record time.</p>
                    </div>
                    <div class="faq-item">
                        <h4>What are your delivery charges?</h4>
                        <p>Delivery is free for all orders above ₹100. For orders below ₹100, a nominal delivery fee of ₹10 applies.</p>
                    </div>
                    <div class="faq-item">
                        <h4>Can I modify my order?</h4>
                        <p>You can cancel or modify orders within 5 minutes of placing. After that, the order enters processing and cannot be changed.</p>
                    </div>
                    <div class="faq-item">
                        <h4>Do you offer subscriptions?</h4>
                        <p>Yes, we offer daily, weekly, and monthly subscription plans with attractive discounts and free delivery.</p>
                    </div>
                    <div class="faq-item">
                        <h4>What payment methods do you accept?</h4>
                        <p>We accept UPI, credit/debit cards, net banking, and cash on delivery through our secure payment partners.</p>
                    </div>
                    <div class="faq-item">
                        <h4>How do I track my order?</h4>
                        <p>You can track your order in real-time through WhatsApp notifications or in your order history section.</p>
                    </div>
                    <div class="faq-item">
                        <h4>What if I receive a damaged product?</h4>
                        <p>We offer instant refunds or replacements for damaged products. Contact our support within 2 hours of delivery.</p>
                    </div>
                    <div class="faq-item">
                        <h4>Do you deliver in my area?</h4>
                        <p>Check service availability by entering your pincode on our homepage. We're expanding to new areas regularly.</p>
                    </div>
                </div>
            `);
        });
    });
}

function showCustomerCareModal(title, content) {
    const modal = document.createElement('div');
    modal.className = 'modal customer-care-modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
            <div class="modal-footer">
                <button class="btn btn-primary close-modal-btn">Close</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
    
    // Add event listeners
    modal.querySelector('.modal-close').addEventListener('click', () => closeModal(modal));
    modal.querySelector('.close-modal-btn').addEventListener('click', () => closeModal(modal));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal);
    });
}

// Mobile Menu
function toggleMobileMenu() {
    const mobileMenu = document.querySelector('.mobile-menu');
    const overlay = document.querySelector('.mobile-overlay') || createMobileOverlay();
    
    if (mobileMenu) {
        mobileMenu.classList.toggle('active');
        overlay.classList.toggle('active');
        
        if (mobileMenu.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
    }
}

function createMobileOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'mobile-overlay';
    document.body.appendChild(overlay);
    return overlay;
}

// Chatbot
function toggleChatbot() {
    showCustomerCareModal('Chat Support', `
        <h3>Chat with Us</h3>
        <div class="chat-demo">
            <div class="chat-message bot">
                <p>Hello! I'm your MilkMithas assistant. How can I help you today?</p>
            </div>
            <div class="chat-options">
                <button class="chat-option" onclick="handleChatOption('tracking')">Track my order</button>
                <button class="chat-option" onclick="handleChatOption('products')">Product information</button>
                <button class="chat-option" onclick="handleChatOption('complaint')">File a complaint</button>
                <button class="chat-option" onclick="handleChatOption('other')">Other queries</button>
            </div>
        </div>
    `);
}

function handleChatOption(option) {
    let response = '';
    
    switch(option) {
        case 'tracking':
            response = 'Your order is being prepared and will be delivered in the next 10 minutes. You can track it in your orders section or through WhatsApp notifications.';
            break;
        case 'products':
            response = 'We offer fresh milk, curd, paneer, butter, ghee, and other dairy products. All products are sourced directly from farms and undergo quality checks. Is there a specific product you\'d like to know about?';
            break;
        case 'complaint':
            response = 'I\'m sorry to hear that. Please share your order details and the issue you\'re facing, and our team will resolve it within 2 hours. You can also call our support at +91 98765 43210.';
            break;
        default:
            response = 'Please contact our customer support at +91 98765 43210 for further assistance. Our team is available 24/7 to help you with any queries.';
    }
    
    const chatDemo = document.querySelector('.chat-demo');
    chatDemo.innerHTML += `
        <div class="chat-message user">
            <p>Selected: ${option}</p>
        </div>
        <div class="chat-message bot">
            <p>${response}</p>
        </div>
        <div class="chat-options">
            <button class="chat-option" onclick="handleChatOption('tracking')">Track my order</button>
            <button class="chat-option" onclick="handleChatOption('products')">Product information</button>
            <button class="chat-option" onclick="handleChatOption('complaint')">File a complaint</button>
            <button class="chat-option" onclick="handleChatOption('other')">Other queries</button>
        </div>
    `;
    
    // Scroll to bottom
    chatDemo.scrollTop = chatDemo.scrollHeight;
}

// Load User Data
function loadUserData() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
    
    const savedPincode = localStorage.getItem('userPincode');
    if (savedPincode && document.getElementById('pincode')) {
        document.getElementById('pincode').value = savedPincode;
    }
}

// Notification System
function showNotification(message, type = 'success') {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
}

// Mobile Performance Optimizations
function optimizeMobilePerformance() {
    // Lazy loading for images
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy-load');
                    img.classList.add('loaded');
                    imageObserver.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }

    // Debounce resize events
    let resizeTimeout;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(function() {
            updateMobileLayout();
        }, 250);
    });

    // Touch device detection
    function isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }

    if (isTouchDevice()) {
        document.body.classList.add('touch-device');
    }
}

function updateMobileLayout() {
    const isMobile = window.innerWidth <= 768;
    
    if (isMobile) {
        document.body.classList.add('mobile-view');
        document.body.classList.remove('desktop-view');
        
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) {
            document.documentElement.style.setProperty('--animation-duration', '0.1s');
        }
    } else {
        document.body.classList.add('desktop-view');
        document.body.classList.remove('mobile-view');
    }
}

// Apply Subscription Benefits
function applySubscriptionBenefits() {
    // This would apply subscription discounts if user is subscribed
    // Implementation depends on subscription system
}

// Add dynamic styles
if (!document.querySelector('#dynamic-styles')) {
    const styles = document.createElement('style');
    styles.id = 'dynamic-styles';
    styles.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            background: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            z-index: 10000;
            border-left: 4px solid #4CAF50;
            animation: slideIn 0.3s ease;
        }
        
        .notification.error {
            border-left-color: #f44336;
        }
        
        .notification.info {
            border-left-color: #2196F3;
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .notification.success i {
            color: #4CAF50;
        }
        
        .notification.error i {
            color: #f44336;
        }
        
        .notification.info i {
            color: #2196F3;
        }
        
        .no-results, .no-orders {
            text-align: center;
            padding: 3rem 1rem;
            color: var(--text-light);
        }
        
        .no-results i, .no-orders i {
            font-size: 3rem;
            margin-bottom: 1rem;
            color: var(--border);
        }
        
        .category-card.active {
            border-color: var(--primary);
            background: var(--primary-light);
        }
        
        .frequently-bought-item {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem;
            background: white;
            border-radius: var(--radius);
            box-shadow: var(--shadow);
        }
        
        .chat-demo {
            max-height: 300px;
            overflow-y: auto;
        }
        
        .chat-message {
            padding: 0.8rem;
            margin: 0.5rem 0;
            border-radius: var(--radius);
            max-width: 80%;
        }
        
        .chat-message.bot {
            background: var(--primary-light);
            align-self: flex-start;
        }
        
        .chat-message.user {
            background: var(--background-light);
            align-self: flex-end;
            margin-left: auto;
        }
        
        .chat-options {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
            margin-top: 1rem;
        }
        
        .chat-option {
            padding: 0.8rem;
            background: var(--background-light);
            border: none;
            border-radius: var(--radius);
            cursor: pointer;
            text-align: left;
        }
        
        .chat-option:hover {
            background: var(--primary-light);
        }
        
        .order-item-tag {
            background: var(--primary-light);
            padding: 0.3rem 0.6rem;
            border-radius: 15px;
            font-size: 0.8rem;
            margin-right: 0.5rem;
            display: inline-block;
            margin-bottom: 0.5rem;
        }
        
        .contact-info {
            line-height: 1.8;
        }
        
        .contact-info p {
            margin-bottom: 0.8rem;
        }
        
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(styles);
}