// Login Page JavaScript
class LoginManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkRememberedUser();
        this.setupDemoData();
    }

    setupEventListeners() {
        // Login form submission
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Forgot password form submission
        document.getElementById('forgotPasswordForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleForgotPassword();
        });

        // Password toggle
        document.getElementById('passwordToggle').addEventListener('click', (e) => {
            this.togglePasswordVisibility();
        });

        // Real-time validation
        document.getElementById('email').addEventListener('input', (e) => {
            this.validateEmail(e.target.value);
        });

        document.getElementById('password').addEventListener('input', (e) => {
            this.validatePassword(e.target.value);
        });

        // Enter key support
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const activeModal = document.querySelector('.modal[style="display: block"]');
                if (!activeModal) {
                    this.handleLogin();
                }
            }
        });
    }

    setupDemoData() {
        // Demo user data
        this.demoUsers = {
            senior: {
                email: 'senior.demo@mitram.com',
                password: 'demo123',
                name: 'Sarah Johnson',
                type: 'senior'
            },
            caregiver: {
                email: 'caregiver.demo@mitram.com',
                password: 'demo123',
                name: 'Michael Chen',
                type: 'caregiver'
            }
        };
    }

    validateEmail(email) {
        const feedback = document.getElementById('emailFeedback');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email) {
            feedback.textContent = '';
            return false;
        }

        if (!emailRegex.test(email)) {
            feedback.textContent = 'Please enter a valid email address';
            feedback.className = 'input-feedback';
            return false;
        }

        feedback.textContent = '✓ Valid email format';
        feedback.className = 'input-feedback valid';
        return true;
    }

    validatePassword(password) {
        const feedback = document.getElementById('passwordFeedback');

        if (!password) {
            feedback.textContent = '';
            return false;
        }

        if (password.length < 6) {
            feedback.textContent = 'Password must be at least 6 characters';
            feedback.className = 'input-feedback';
            return false;
        }

        feedback.textContent = '✓ Password looks good';
        feedback.className = 'input-feedback valid';
        return true;
    }

    togglePasswordVisibility() {
        const passwordInput = document.getElementById('password');
        const toggleButton = document.getElementById('passwordToggle');
        const icon = toggleButton.querySelector('i');

        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            icon.className = 'fas fa-eye-slash';
            toggleButton.setAttribute('aria-label', 'Hide password');
        } else {
            passwordInput.type = 'password';
            icon.className = 'fas fa-eye';
            toggleButton.setAttribute('aria-label', 'Show password');
        }
    }

    async handleLogin() {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        const loginButton = document.getElementById('loginButton');

        // Validate inputs
        if (!this.validateEmail(email) || !this.validatePassword(password)) {
            this.showError('Please check your email and password');
            return;
        }

        // Show loading state
        loginButton.classList.add('loading');
        loginButton.disabled = true;

        try {
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Check credentials against demo users or stored users
            const user = this.authenticateUser(email, password);

            if (user) {
                // Store user session
                this.createUserSession(user, rememberMe);
                
                // Show success message
                this.showSuccess(`Welcome back, ${user.name}!`);
                
                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } else {
                throw new Error('Invalid email or password');
            }

        } catch (error) {
            this.showError(error.message);
        } finally {
            // Reset loading state
            loginButton.classList.remove('loading');
            loginButton.disabled = false;
        }
    }

    authenticateUser(email, password) {
        // Check demo users first
        for (const [key, user] of Object.entries(this.demoUsers)) {
            if (user.email === email && user.password === password) {
                return user;
            }
        }

        // Check stored users in localStorage
        const storedUsers = JSON.parse(localStorage.getItem('mitramUsers') || '[]');
        const user = storedUsers.find(u => u.email === email && u.password === password);
        
        if (user) {
            return user;
        }

        return null;
    }

    createUserSession(user, rememberMe) {
        const sessionData = {
            user: {
                email: user.email,
                name: user.name,
                type: user.type
            },
            timestamp: new Date().toISOString(),
            expires: rememberMe ? 
                new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : // 30 days
                new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 1 day
        };

        localStorage.setItem('mitramSession', JSON.stringify(sessionData));
        
        if (rememberMe) {
            localStorage.setItem('mitramRememberedEmail', user.email);
        } else {
            localStorage.removeItem('mitramRememberedEmail');
        }
    }

    checkRememberedUser() {
        const rememberedEmail = localStorage.getItem('mitramRememberedEmail');
        if (rememberedEmail) {
            document.getElementById('email').value = rememberedEmail;
            document.getElementById('rememberMe').checked = true;
        }
    }

    async handleForgotPassword() {
        const email = document.getElementById('resetEmail').value;
        const feedback = document.getElementById('resetEmailFeedback');

        if (!this.validateEmail(email)) {
            feedback.textContent = 'Please enter a valid email address';
            return;
        }

        // Show loading state
        const submitButton = document.querySelector('#forgotPasswordForm .btn-primary');
        const originalText = submitButton.innerHTML;
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitButton.disabled = true;

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Check if email exists in demo users or stored users
            const userExists = this.checkUserExists(email);
            
            if (userExists) {
                this.showSuccess('Password reset link sent to your email');
                this.closeForgotPassword();
            } else {
                this.showError('No account found with this email address');
            }

        } catch (error) {
            this.showError('Failed to send reset link. Please try again.');
        } finally {
            // Reset button state
            submitButton.innerHTML = originalText;
            submitButton.disabled = false;
        }
    }

    checkUserExists(email) {
        // Check demo users
        for (const user of Object.values(this.demoUsers)) {
            if (user.email === email) return true;
        }

        // Check stored users
        const storedUsers = JSON.parse(localStorage.getItem('mitramUsers') || '[]');
        return storedUsers.some(user => user.email === email);
    }

    fillDemoCredentials(type) {
        const user = this.demoUsers[type];
        if (user) {
            document.getElementById('email').value = user.email;
            document.getElementById('password').value = user.password;
            this.validateEmail(user.email);
            this.validatePassword(user.password);
            this.showSuccess(`Demo ${type} credentials filled`);
        }
    }

    showSuccess(message) {
        const notification = document.getElementById('successNotification');
        const messageElement = document.getElementById('notificationMessage');
        
        messageElement.textContent = message;
        notification.style.display = 'flex';
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                notification.style.display = 'none';
                notification.style.animation = '';
            }, 300);
        }, 3000);
    }

    showError(message) {
        const notification = document.getElementById('errorNotification');
        const messageElement = document.getElementById('errorMessage');
        
        messageElement.textContent = message;
        notification.style.display = 'flex';
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                notification.style.display = 'none';
                notification.style.animation = '';
            }, 300);
        }, 4000);
    }
}

// Modal Functions
function showForgotPassword() {
    document.getElementById('forgotPasswordModal').style.display = 'block';
}

function closeForgotPassword() {
    document.getElementById('forgotPasswordModal').style.display = 'none';
    document.getElementById('forgotPasswordForm').reset();
}

function showEmergencyAccess() {
    document.getElementById('emergencyAccessModal').style.display = 'block';
}

function closeEmergencyAccess() {
    document.getElementById('emergencyAccessModal').style.display = 'none';
}

// Navigation Functions
function goToWelcome() {
    window.location.href = 'welcome.html';
}

// Emergency Functions
function callEmergencyServices() {
    if (confirm('This will call emergency services (911). Are you sure?')) {
        // In a real app, this would initiate a phone call
        window.location.href = 'tel:911';
        window.loginManager.showSuccess('Calling emergency services...');
    }
}

function contactFamilyMember() {
    // This would use the user's emergency contact from their profile
    const emergencyContact = '123-456-7890'; // Default number
    if (confirm(`Call your emergency contact at ${emergencyContact}?`)) {
        window.location.href = `tel:${emergencyContact}`;
        window.loginManager.showSuccess('Calling emergency contact...');
    }
}

function showMedicalInfo() {
    // This would display the user's medical information
    const medicalInfo = `
        Blood Type: O+
        Allergies: Penicillin
        Conditions: High Blood Pressure
        Emergency Contact: Jane Doe (123-456-7890)
    `;
    
    alert('Medical Information:\n\n' + medicalInfo);
}

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    const modals = ['forgotPasswordModal', 'emergencyAccessModal'];
    
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (e.target === modal) {
            if (modalId === 'forgotPasswordModal') closeForgotPassword();
            if (modalId === 'emergencyAccessModal') closeEmergencyAccess();
        }
    });
});

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.loginManager = new LoginManager();
});

// Add any missing CSS for animations
const additionalStyles = document.createElement('style');
additionalStyles.textContent = `
    .fa-spin {
        animation: fa-spin 1s infinite linear;
    }
    
    @keyframes fa-spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
`;
document.head.appendChild(additionalStyles);