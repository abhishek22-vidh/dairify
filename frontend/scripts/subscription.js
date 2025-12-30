// Subscription and Payment Handling

class SubscriptionManager {
    constructor() {
        this.razorpayKey = 'rzp_test_YOUR_KEY_HERE'; // Replace with your Razorpay test key
        this.currentPlan = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadUserSubscription();
    }

    setupEventListeners() {
        // Subscribe buttons
        const subscribeBtns = document.querySelectorAll('.subscribe-plan-btn');
        subscribeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const plan = e.target.getAttribute('data-plan');
                const amount = e.target.getAttribute('data-amount');
                this.handleSubscription(plan, amount);
            });
        });

        // FAQ toggle
        const faqQuestions = document.querySelectorAll('.faq-question');
        faqQuestions.forEach(question => {
            question.addEventListener('click', () => {
                const faqItem = question.parentElement;
                const answer = faqItem.querySelector('.faq-answer');
                
                // Close other open FAQs
                document.querySelectorAll('.faq-item').forEach(item => {
                    if (item !== faqItem) {
                        item.classList.remove('active');
                    }
                });

                // Toggle current FAQ
                faqItem.classList.toggle('active');
            });
        });
    }

    async handleSubscription(plan, amount) {
        this.currentPlan = plan;
        
        // Check if user is logged in
        const isLoggedIn = this.checkUserAuth();
        if (!isLoggedIn) {
            this.showNotification('Please login to subscribe', 'error');
            setTimeout(() => {
                window.location.href = 'login.html?redirect=subscription.html';
            }, 1500);
            return;
        }

        // Show payment modal
        this.showPaymentModal();

        try {
            // Create order on backend
            const orderData = await this.createOrder(amount, plan);
            
            // Initialize Razorpay
            this.initializeRazorpay(orderData, plan, amount);
            
        } catch (error) {
            console.error('Error creating order:', error);
            this.hidePaymentModal();
            this.showNotification('Error processing payment. Please try again.', 'error');
        }
    }

    checkUserAuth() {
        // In a real app, check if user is authenticated
        // For demo, we'll check localStorage
        return localStorage.getItem('userLoggedIn') === 'true';
    }

    async createOrder(amount, plan) {
        // In a real app, this would call your backend API
        // For demo, we'll simulate API call
        
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    id: 'order_' + Math.random().toString(36).substr(2, 9),
                    amount: amount,
                    currency: 'INR'
                });
            }, 1000);
        });
    }

    initializeRazorpay(orderData, plan, amount) {
        const options = {
            key: this.razorpayKey,
            amount: orderData.amount,
            currency: orderData.currency,
            name: 'MilkMithas',
            description: `${this.getPlanName(plan)} Subscription`,
            order_id: orderData.id,
            handler: (response) => {
                this.handlePaymentSuccess(response, plan, amount);
            },
            prefill: {
                name: 'Customer Name',
                email: 'customer@example.com',
                contact: '9999999999'
            },
            notes: {
                plan: plan,
                type: 'subscription'
            },
            theme: {
                color: '#4CAF50'
            },
            modal: {
                ondismiss: () => {
                    this.hidePaymentModal();
                    this.showNotification('Payment cancelled', 'error');
                }
            }
        };

        const razorpay = new Razorpay(options);
        razorpay.open();
        
        // Hide our custom modal when Razorpay opens
        this.hidePaymentModal();
    }

    async handlePaymentSuccess(response, plan, amount) {
        try {
            // Verify payment on backend
            const verification = await this.verifyPayment(response);
            
            if (verification.success) {
                // Activate subscription
                await this.activateSubscription(plan, response);
                
                this.showNotification('Subscription activated successfully!', 'success');
                
                // Redirect to success page or dashboard
                setTimeout(() => {
                    window.location.href = 'subscription-success.html';
                }, 2000);
            } else {
                throw new Error('Payment verification failed');
            }
        } catch (error) {
            console.error('Payment verification error:', error);
            this.showNotification('Payment verification failed. Please contact support.', 'error');
        }
    }

    async verifyPayment(paymentResponse) {
        // In a real app, this would call your backend to verify payment
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    paymentId: paymentResponse.razorpay_payment_id,
                    orderId: paymentResponse.razorpay_order_id
                });
            }, 1500);
        });
    }

    async activateSubscription(plan, paymentDetails) {
        const subscriptionData = {
            plan: plan,
            startDate: new Date().toISOString(),
            endDate: this.calculateEndDate(),
            paymentId: paymentDetails.razorpay_payment_id,
            orderId: paymentDetails.razorpay_order_id,
            status: 'active',
            features: this.getPlanFeatures(plan)
        };

        // Save to localStorage (in real app, this would be saved to backend)
        localStorage.setItem('userSubscription', JSON.stringify(subscriptionData));
        localStorage.setItem('userSubscribed', 'true');

        // Update user benefits
        this.updateUserBenefits(plan);
    }

    calculateEndDate() {
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + 1);
        return endDate.toISOString();
    }

    getPlanName(plan) {
        const planNames = {
            'daily': 'Daily Delight',
            'weekly': 'Weekly Wellness',
            'monthly': 'Monthly Magic'
        };
        return planNames[plan] || 'Unknown Plan';
    }

    getPlanFeatures(plan) {
        const features = {
            'daily': {
                discount: 15,
                freeDelivery: true,
                rewardCoins: 100,
                prioritySupport: true,
                deliveryFrequency: 'daily'
            },
            'weekly': {
                discount: 10,
                freeDelivery: true,
                rewardCoins: 50,
                prioritySupport: true,
                deliveryFrequency: 'weekly'
            },
            'monthly': {
                discount: 7,
                freeDelivery: true,
                rewardCoins: 25,
                prioritySupport: false,
                deliveryFrequency: 'monthly'
            }
        };
        return features[plan] || {};
    }

    updateUserBenefits(plan) {
        const benefits = this.getPlanFeatures(plan);
        
        // Update UI to show subscribed status
        document.querySelectorAll('.subscription-plan-card').forEach(card => {
            if (card.getAttribute('data-plan') === plan) {
                card.classList.add('subscribed');
                const btn = card.querySelector('.subscribe-plan-btn');
                btn.innerHTML = '<i class="fas fa-check"></i> Subscribed';
                btn.disabled = true;
            }
        });

        // Update global benefits
        this.applySubscriptionBenefits(benefits);
    }

    applySubscriptionBenefits(benefits) {
        // Apply benefits across the application
        localStorage.setItem('userBenefits', JSON.stringify(benefits));
        
        // Update cart calculations, prices, etc.
        this.updatePricing(benefits.discount);
    }

    updatePricing(discount) {
        // Update product prices with subscription discount
        const products = JSON.parse(localStorage.getItem('products') || '[]');
        products.forEach(product => {
            product.subscriptionPrice = product.price * (1 - discount / 100);
        });
        localStorage.setItem('products', JSON.stringify(products));
    }

    loadUserSubscription() {
        const subscription = JSON.parse(localStorage.getItem('userSubscription') || 'null');
        if (subscription && subscription.status === 'active') {
            this.updateUserBenefits(subscription.plan);
        }
    }

    showPaymentModal() {
        const modal = document.getElementById('paymentModal');
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    hidePaymentModal() {
        const modal = document.getElementById('paymentModal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }

    showNotification(message, type = 'success') {
        // Reuse the notification system from main.js
        if (typeof showNotification === 'function') {
            showNotification(message, type);
        } else {
            // Fallback notification
            alert(message);
        }
    }
}

// User Subscription Management
class UserSubscription {
    static getBenefits() {
        return JSON.parse(localStorage.getItem('userBenefits') || '{}');
    }

    static isSubscribed() {
        return localStorage.getItem('userSubscribed') === 'true';
    }

    static getCurrentPlan() {
        const subscription = JSON.parse(localStorage.getItem('userSubscription') || 'null');
        return subscription ? subscription.plan : null;
    }

    static getDiscount() {
        const benefits = this.getBenefits();
        return benefits.discount || 0;
    }

    static hasFreeDelivery() {
        const benefits = this.getBenefits();
        return benefits.freeDelivery || false;
    }

    static getRewardCoins() {
        const benefits = this.getBenefits();
        return benefits.rewardCoins || 0;
    }

    static calculateDiscountedPrice(originalPrice) {
        const discount = this.getDiscount();
        return originalPrice * (1 - discount / 100);
    }

    static cancelSubscription() {
        const subscription = JSON.parse(localStorage.getItem('userSubscription') || 'null');
        if (subscription) {
            subscription.status = 'cancelled';
            subscription.cancelledAt = new Date().toISOString();
            localStorage.setItem('userSubscription', JSON.stringify(subscription));
        }
        localStorage.setItem('userSubscribed', 'false');
        localStorage.removeItem('userBenefits');
    }

    static pauseSubscription() {
        const subscription = JSON.parse(localStorage.getItem('userSubscription') || 'null');
        if (subscription) {
            subscription.status = 'paused';
            subscription.pausedAt = new Date().toISOString();
            localStorage.setItem('userSubscription', JSON.stringify(subscription));
        }
    }

    static resumeSubscription() {
        const subscription = JSON.parse(localStorage.getItem('userSubscription') || 'null');
        if (subscription) {
            subscription.status = 'active';
            subscription.resumedAt = new Date().toISOString();
            localStorage.setItem('userSubscription', JSON.stringify(subscription));
        }
        localStorage.setItem('userSubscribed', 'true');
    }
}

// Initialize subscription manager when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    new SubscriptionManager();
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SubscriptionManager, UserSubscription };
}