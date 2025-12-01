// Global Navigation System
class NavigationSystem {
    constructor() {
        this.currentPage = this.getCurrentPage();
        this.userData = this.getUserData();
        this.init();
    }

    getCurrentPage() {
        return window.location.pathname.split('/').pop() || 'dashboard.html';
    }

    getUserData() {
        try {
            return JSON.parse(localStorage.getItem('user')) || { name: 'User' };
        } catch (e) {
            console.error('Error parsing user data:', e);
            return { name: 'User' };
        }
    }

    init() {
        this.checkAuthentication();
        this.setupEventListeners();
        this.updateUserInterface();
        this.setupPageTransitions();
    }

    checkAuthentication() {
        const protectedPages = [
            'dashboard.html',
            'reminders.html', 
            'emergency.html',
            'profile.html',
            'chatbot.html'
        ];
        
        if (protectedPages.includes(this.currentPage)) {
            const token = localStorage.getItem('authToken');
            if (!token) {
                this.navigateTo('login.html');
                return false;
            }
        }
        return true;
    }

    setupEventListeners() {
        // Logout buttons
        const logoutBtn = document.getElementById('logoutBtn');
        const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');
        
        if (logoutBtn) logoutBtn.addEventListener('click', () => this.logout());
        if (mobileLogoutBtn) mobileLogoutBtn.addEventListener('click', () => this.logout());

        // Mobile menu
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const mobileCloseBtn = document.getElementById('mobileCloseBtn');
        const mobileNav = document.getElementById('mobileNav');

        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', () => {
                mobileNav.classList.add('active');
            });
        }

        if (mobileCloseBtn) {
            mobileCloseBtn.addEventListener('click', () => {
                mobileNav.classList.remove('active');
            });
        }

        // Quick question modal
        const quickQuestionModal = document.getElementById('quickQuestionModal');
        const closeQuestionModal = document.getElementById('closeQuestionModal');

        if (closeQuestionModal) {
            closeQuestionModal.addEventListener('click', () => {
                quickQuestionModal.style.display = 'none';
            });
        }

        // Close modal when clicking outside
        if (quickQuestionModal) {
            quickQuestionModal.addEventListener('click', (e) => {
                if (e.target === quickQuestionModal) {
                    quickQuestionModal.style.display = 'none';
                }
            });
        }
    }

    updateUserInterface() {
        // Update user name
        const userNameElements = document.querySelectorAll('#userName');
        userNameElements.forEach(element => {
            if (element && this.userData.name) {
                element.textContent = this.userData.name;
            }
        });

        // Update active navigation
        this.updateActiveNav();
    }

    updateActiveNav() {
        // Update desktop nav
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === this.currentPage) {
                item.classList.add('active');
            }
        });

        // Update mobile nav
        const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
        mobileNavItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === this.currentPage) {
                item.classList.add('active');
            }
        });
    }

    setupPageTransitions() {
        document.body.style.opacity = '0';
        document.body.style.transition = 'opacity 0.3s ease';
        
        setTimeout(() => {
            document.body.style.opacity = '1';
        }, 100);
    }

    navigateTo(page) {
        document.body.style.opacity = '0';
        document.body.style.transition = 'opacity 0.3s ease';
        
        setTimeout(() => {
            window.location.href = page;
        }, 300);
    }

    goBack() {
        document.body.style.opacity = '0';
        document.body.style.transition = 'opacity 0.3s ease';
        
        setTimeout(() => {
            window.history.back();
        }, 300);
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            // Clear all stored data
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            localStorage.removeItem('userPreferences');
            localStorage.removeItem('reminders');
            localStorage.removeItem('emergencyContacts');
            
            // Redirect to welcome page
            this.navigateTo('welcome.html');
        }
    }
}

// Global navigation functions
function navigateTo(page) {
    const nav = new NavigationSystem();
    nav.navigateTo(page);
}

function goBack() {
    const nav = new NavigationSystem();
    nav.goBack();
}

function logout() {
    const nav = new NavigationSystem();
    nav.logout();
}

function askQuickQuestion() {
    const modal = document.getElementById('quickQuestionModal');
    if (modal) {
        modal.style.display = 'flex';
        const input = document.getElementById('quickQuestion');
        if (input) input.focus();
    }
}

function submitQuickQuestion() {
    const input = document.getElementById('quickQuestion');
    const question = input?.value.trim();
    
    if (question) {
        // Store the question and redirect to chatbot
        localStorage.setItem('pendingQuestion', question);
        navigateTo('chatbot.html');
    } else {
        alert('Please enter a question');
    }
}

// Initialize navigation when page loads
document.addEventListener('DOMContentLoaded', () => {
    new NavigationSystem();
});