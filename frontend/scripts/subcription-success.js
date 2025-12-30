// Subscription Success Page
document.addEventListener('DOMContentLoaded', function() {
    const subscription = JSON.parse(localStorage.getItem('userSubscription') || '{}');
    
    if (subscription.plan) {
        document.getElementById('planName').textContent = getPlanName(subscription.plan);
        
        const nextBilling = new Date(subscription.startDate);
        nextBilling.setMonth(nextBilling.getMonth() + 1);
        document.getElementById('nextBilling').textContent = nextBilling.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    // Update cart count
    updateCartCount();
});

function getPlanName(plan) {
    const planNames = {
        'daily': 'Daily Delight',
        'weekly': 'Weekly Wellness', 
        'monthly': 'Monthly Magic'
    };
    return planNames[plan] || 'Unknown Plan';
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    const cartCountElements = document.querySelectorAll('.cart-count');
    cartCountElements.forEach(element => {
        element.textContent = totalItems;
    });
}