// Authentication Page JavaScript
class AuthPage {
    constructor() {
        this.currentForm = 'signup';
        this.init();
    }

    init() {
        console.log('Mitram Auth Page Initialized');
        this.setupEventListeners();
        this.setupFormToggle();
        this.setupPasswordStrength();
    }

    setupEventListeners() {
        // Mobile menu
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        const mobileCloseBtn = document.querySelector('.mobile-close-btn');
        const mobileNav = document.getElementById('mobileNav');

        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', () => {
                mobileNav.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        }

        if (mobileCloseBtn) {
            mobileCloseBtn.addEventListener('click', () => {
                mobileNav.classList.remove('active');
                document.body.style.overflow = 'auto';
            });
        }

        // Close mobile nav when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.mobile-nav-content') && !e.target.closest('.mobile-menu-btn')) {
                mobileNav.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        });

        // Form submissions
        const signupForm = document.getElementById('signupForm');
        const loginForm = document.getElementById('loginForm');

        if (signupForm) {
            signupForm.addEventListener('submit', (e) => this.handleSignup(e));
        }

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Real-time password validation
        const passwordInput = document.getElementById('password');
        const confirmPasswordInput = document.getElementById('confirmPassword');

        if (passwordInput && confirmPasswordInput) {
            passwordInput.addEventListener('input', () => {
                this.validatePasswords();
            });
            confirmPasswordInput.addEventListener('input', () => {
                this.validatePasswords();
            });
        }

        // Enter key navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const focused = document.activeElement;
                if (focused && focused.type !== 'textarea' && focused.type !== 'submit') {
                    e.preventDefault();
                }
            }
        });
    }

    setupFormToggle() {
        const toggleBtns = document.querySelectorAll('.toggle-btn');
        const forms = document.querySelectorAll('.auth-form');

        toggleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.target;
                
                // Update active button
                toggleBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Show target form
                forms.forEach(form => {
                    form.classList.remove('active');
                    if (form.id === target + 'Form') {
                        form.classList.add('active');
                    }
                });
                
                this.currentForm = target;
                
                // Reset form validations
                this.resetFormValidations();
            });
        });
    }

    setupPasswordStrength() {
        const passwordInput = document.getElementById('password');
        if (passwordInput) {
            passwordInput.addEventListener('input', (e) => {
                this.updatePasswordStrength(e.target.value);
            });
        }
    }

    updatePasswordStrength(password) {
        const strengthBar = document.querySelector('.strength-bar');
        if (!strengthBar) return;

        let strength = 0;
        let color = '#E74C3C';
        let message = 'Weak';

        // Length check
        if (password.length >= 8) strength += 25;
        // Uppercase check
        if (/[A-Z]/.test(password)) strength += 25;
        // Number check
        if (/[0-9]/.test(password)) strength += 25;
        // Special character check
        if (/[^A-Za-z0-9]/.test(password)) strength += 25;

        if (strength >= 75) {
            color = '#27AE60';
            message = 'Strong';
        } else if (strength >= 50) {
            color = '#F39C12';
            message = 'Medium';
        }

        strengthBar.style.setProperty('--strength-width', strength + '%');
        strengthBar.style.setProperty('--strength-color', color);
        
        // Update strength message
        let strengthMessage = strengthBar.parentElement.querySelector('.strength-message');
        if (!strengthMessage) {
            strengthMessage = document.createElement('div');
            strengthMessage.className = 'strength-message';
            strengthBar.parentElement.appendChild(strengthMessage);
        }
        strengthMessage.textContent = message;
        strengthMessage.style.color = color;
    }

    validatePasswords() {
        const password = document.getElementById('password')?.value;
        const confirmPassword = document.getElementById('confirmPassword')?.value;
        const confirmGroup = document.getElementById('confirmPassword')?.closest('.form-group');

        if (!password || !confirmPassword || !confirmGroup) return;

        if (confirmPassword && password !== confirmPassword) {
            confirmGroup.classList.add('error');
            this.showFieldError(confirmGroup, 'Passwords do not match');
        } else {
            confirmGroup.classList.remove('error');
            this.clearFieldError(confirmGroup);
        }
    }

    showFieldError(fieldGroup, message) {
        let errorElement = fieldGroup.querySelector('.field-error');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'field-error';
            fieldGroup.appendChild(errorElement);
        }
        errorElement.textContent = message;
        errorElement.style.color = '#E74C3C';
        errorElement.style.fontSize = '0.8rem';
        errorElement.style.marginTop = '0.5rem';
    }

    clearFieldError(fieldGroup) {
        const errorElement = fieldGroup.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    }

    resetFormValidations() {
        document.querySelectorAll('.form-group').forEach(group => {
            group.classList.remove('error');
            this.clearFieldError(group);
        });
    }

    handleSignup(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        // Validation
        if (!this.validateSignupForm(data)) {
            return;
        }

        // Store user data
        const userData = {
            fullName: data.fullName,
            email: data.email,
            joinedDate: new Date().toISOString(),
            isLoggedIn: true
        };
        
        // Store in localStorage
        localStorage.setItem('mitram_user', JSON.stringify(userData));
        localStorage.setItem('mitram_user_name', data.fullName);
        localStorage.setItem('mitram_is_authenticated', 'true');

        console.log('User data stored:', userData);

        // Show success message
        this.showMessage('Creating your account...', 'loading');
        
        // Simulate API call - ONLY redirect after successful form submission
        setTimeout(() => {
            this.showMessage('Account created successfully!', 'success');
            // Redirect to dashboard ONLY after successful signup
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        }, 2000);
    }

    validateSignupForm(data) {
        let isValid = true;

        // Clear previous errors
        this.resetFormValidations();

        // Name validation
        if (!data.fullName || data.fullName.trim().length < 2) {
            this.showFieldError(document.getElementById('fullName').closest('.form-group'), 'Please enter your full name');
            isValid = false;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!data.email || !emailRegex.test(data.email)) {
            this.showFieldError(document.getElementById('email').closest('.form-group'), 'Please enter a valid email address');
            isValid = false;
        }

        // Password validation
        if (!data.password || data.password.length < 8) {
            this.showFieldError(document.getElementById('password').closest('.form-group'), 'Password must be at least 8 characters long');
            isValid = false;
        }

        // Confirm password
        if (data.password !== data.confirmPassword) {
            this.showFieldError(document.getElementById('confirmPassword').closest('.form-group'), 'Passwords do not match');
            isValid = false;
        }

        return isValid;
    }

    handleLogin(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        // Validation
        if (!this.validateLoginForm(data)) {
            return;
        }

        // For demo - Create user data (in real app, this would come from backend)
        const userData = {
            fullName: this.extractNameFromEmail(data.email),
            email: data.email,
            joinedDate: new Date().toISOString(),
            isLoggedIn: true
        };
        
        // Store in localStorage
        localStorage.setItem('mitram_user', JSON.stringify(userData));
        localStorage.setItem('mitram_user_name', userData.fullName);
        localStorage.setItem('mitram_is_authenticated', 'true');

        console.log('User login data stored:', userData);

        // Show success message
        this.showMessage('Signing you in...', 'loading');
        
        // Simulate API call - ONLY redirect after successful login
        setTimeout(() => {
            this.showMessage('Welcome back!', 'success');
            // Redirect to dashboard ONLY after successful login
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        }, 2000);
    }

    extractNameFromEmail(email) {
        // Extract name from email (e.g., "varsha@gmail.com" -> "Varsha")
        const namePart = email.split('@')[0];
        return namePart.charAt(0).toUpperCase() + namePart.slice(1);
    }

    validateLoginForm(data) {
        let isValid = true;

        // Clear previous errors
        this.resetFormValidations();

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!data.email || !emailRegex.test(data.email)) {
            this.showFieldError(document.getElementById('loginEmail').closest('.form-group'), 'Please enter a valid email address');
            isValid = false;
        }

        // Password validation
        if (!data.password) {
            this.showFieldError(document.getElementById('loginPassword').closest('.form-group'), 'Please enter your password');
            isValid = false;
        }

        return isValid;
    }

    showMessage(message, type = 'info') {
        // Remove existing messages
        const existingMsg = document.querySelector('.auth-message');
        if (existingMsg) {
            existingMsg.remove();
        }

        // Create new message
        const messageEl = document.createElement('div');
        messageEl.className = `auth-message auth-message-${type}`;
        
        const icon = type === 'error' ? 'fas fa-exclamation-circle' :
                    type === 'success' ? 'fas fa-check-circle' :
                    type === 'loading' ? 'fas fa-spinner fa-spin' :
                    'fas fa-info-circle';
        
        messageEl.innerHTML = `
            <div class="message-icon">
                <i class="${icon}"></i>
            </div>
            <div class="message-content">${message}</div>
            <button class="message-close">
                <i class="fas fa-times"></i>
            </button>
        `;

        // Add styles
        messageEl.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'error' ? '#E74C3C' : type === 'success' ? '#27AE60' : type === 'loading' ? '#2E86AB' : '#3498DB'};
            color: white;
            padding: 1.5rem;
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            display: flex;
            align-items: center;
            gap: 1rem;
            max-width: 400px;
            animation: slideInRight 0.3s ease;
        `;

        // Close button
        messageEl.querySelector('.message-close').addEventListener('click', () => {
            this.closeMessage(messageEl);
        });

        document.body.appendChild(messageEl);

        // Auto remove after 5 seconds (except loading messages)
        if (type !== 'loading') {
            setTimeout(() => {
                this.closeMessage(messageEl);
            }, 5000);
        }

        return messageEl;
    }

    closeMessage(messageEl) {
        if (messageEl && messageEl.parentNode) {
            messageEl.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (messageEl.parentNode) {
                    messageEl.remove();
                }
            }, 300);
        }
    }
}

// Global navigation functions
function navigateToWelcome() {
    window.location.href = 'welcome.html';
}

// Initialize when DOM is loaded
let authPage;
document.addEventListener('DOMContentLoaded', () => {
    authPage = new AuthPage();
});

// Export for global access
window.MitramAuth = {
    navigateToWelcome
};