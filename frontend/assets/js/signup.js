// Signup Page JavaScript

class SignupForm {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 3;
        this.formData = {};
        this.init();
    }

    init() {
        console.log('Mitram Signup Initialized');
        this.setupEventListeners();
        this.showStep(1);
        this.setupPasswordStrength();
        this.setupDemoAccounts();
    }

    setupEventListeners() {
        // Form submission
        const form = document.getElementById('signupForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });

        // Real-time validation
        this.setupRealTimeValidation();

        // Password strength
        const passwordInput = document.getElementById('password');
        if (passwordInput) {
            passwordInput.addEventListener('input', () => {
                this.checkPasswordStrength();
            });
        }

        // Terms agreement
        const termsCheckbox = document.getElementById('terms');
        if (termsCheckbox) {
            termsCheckbox.addEventListener('change', () => {
                this.validateTerms();
            });
        }
    }

    setupRealTimeValidation() {
        // First name validation
        const firstNameInput = document.getElementById('firstName');
        if (firstNameInput) {
            firstNameInput.addEventListener('blur', () => {
                this.validateName('firstName');
            });
        }

        // Last name validation
        const lastNameInput = document.getElementById('lastName');
        if (lastNameInput) {
            lastNameInput.addEventListener('blur', () => {
                this.validateName('lastName');
            });
        }

        // Email validation
        const emailInput = document.getElementById('email');
        if (emailInput) {
            emailInput.addEventListener('blur', () => {
                this.validateEmail();
            });
        }

        // Phone validation
        const phoneInput = document.getElementById('phone');
        if (phoneInput) {
            phoneInput.addEventListener('blur', () => {
                this.validatePhone();
            });
        }

        // Date of birth validation
        const dobInput = document.getElementById('dateOfBirth');
        if (dobInput) {
            dobInput.addEventListener('change', () => {
                this.validateDOB();
            });
        }

        // Emergency contact validation
        const emergencyName1Input = document.getElementById('emergencyName1');
        if (emergencyName1Input) {
            emergencyName1Input.addEventListener('blur', () => {
                this.validateEmergencyContact('emergencyName1');
            });
        }

        const emergencyPhone1Input = document.getElementById('emergencyPhone1');
        if (emergencyPhone1Input) {
            emergencyPhone1Input.addEventListener('blur', () => {
                this.validateEmergencyPhone('emergencyPhone1');
            });
        }

        // Password confirmation
        const confirmPasswordInput = document.getElementById('confirmPassword');
        if (confirmPasswordInput) {
            confirmPasswordInput.addEventListener('blur', () => {
                this.validatePasswordConfirmation();
            });
        }
    }

    setupPasswordStrength() {
        const passwordInput = document.getElementById('password');
        if (passwordInput) {
            passwordInput.addEventListener('input', () => {
                this.checkPasswordStrength();
            });
        }
    }

    setupDemoAccounts() {
        // Close modal when clicking outside
        const modals = document.querySelectorAll('.modal-overlay');
        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    if (modal.id === 'demoAccountsModal') {
                        this.closeDemoModal();
                    } else if (modal.id === 'demoLoadingModal') {
                        // Don't close loading modal by clicking outside
                        return;
                    }
                }
            });
        });

        // Add keyboard escape listener
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeDemoModal();
                const loadingModal = document.getElementById('demoLoadingModal');
                if (loadingModal.classList.contains('active')) {
                    // Don't allow closing loading modal with escape
                    e.preventDefault();
                    return;
                }
            }
        });

        // Check if user came from demo suggestion
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('demo') === 'true') {
            setTimeout(() => {
                this.openDemoModal();
            }, 1000);
        }
    }

    showStep(step) {
        // Hide all steps
        document.querySelectorAll('.form-step').forEach(stepEl => {
            stepEl.classList.remove('active');
        });

        // Show current step
        const currentStepEl = document.querySelector(`[data-step="${step}"]`);
        if (currentStepEl) {
            currentStepEl.classList.add('active');
        }

        // Update progress steps
        document.querySelectorAll('.step').forEach((stepEl, index) => {
            const stepNumber = parseInt(stepEl.dataset.step);
            stepEl.classList.remove('active', 'completed');
            
            if (stepNumber === step) {
                stepEl.classList.add('active');
            } else if (stepNumber < step) {
                stepEl.classList.add('completed');
            }
        });

        this.currentStep = step;
    }

    nextStep() {
        if (this.validateCurrentStep()) {
            this.saveStepData();
            if (this.currentStep < this.totalSteps) {
                this.showStep(this.currentStep + 1);
            }
        }
    }

    prevStep() {
        if (this.currentStep > 1) {
            this.showStep(this.currentStep - 1);
        } else {
            navigateToAuth();
        }
    }

    validateCurrentStep() {
        switch (this.currentStep) {
            case 1:
                return this.validateStep1();
            case 2:
                return this.validateStep2();
            case 3:
                return this.validateStep3();
            default:
                return true;
        }
    }

    validateStep1() {
        let isValid = true;

        // Validate first name
        if (!this.validateName('firstName')) isValid = false;

        // Validate last name
        if (!this.validateName('lastName')) isValid = false;

        // Validate email
        if (!this.validateEmail()) isValid = false;

        // Validate phone
        if (!this.validatePhone()) isValid = false;

        // Validate date of birth
        if (!this.validateDOB()) isValid = false;

        return isValid;
    }

    validateStep2() {
        // Step 2 fields are optional, so always valid
        return true;
    }

    validateStep3() {
        let isValid = true;

        // Validate primary emergency contact
        if (!this.validateEmergencyContact('emergencyName1')) isValid = false;
        if (!this.validateEmergencyPhone('emergencyPhone1')) isValid = false;

        // Validate password
        if (!this.validatePassword()) isValid = false;

        // Validate password confirmation
        if (!this.validatePasswordConfirmation()) isValid = false;

        // Validate terms
        if (!this.validateTerms()) isValid = false;

        return isValid;
    }

    validateName(fieldName) {
        const input = document.getElementById(fieldName);
        const value = input.value.trim();
        
        if (!value) {
            this.showError(fieldName, `${this.getFieldLabel(fieldName)} is required`);
            return false;
        } else if (value.length < 2) {
            this.showError(fieldName, `${this.getFieldLabel(fieldName)} must be at least 2 characters`);
            return false;
        } else {
            this.hideError(fieldName);
            return true;
        }
    }

    validateEmail() {
        const email = document.getElementById('email').value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email) {
            this.showError('email', 'Email address is required');
            return false;
        } else if (!emailRegex.test(email)) {
            this.showError('email', 'Please enter a valid email address');
            return false;
        } else {
            this.hideError('email');
            return true;
        }
    }

    validatePhone() {
        const phone = document.getElementById('phone').value.trim();
        
        if (!phone) {
            this.showError('phone', 'Phone number is required');
            return false;
        } else if (!this.isValidPhone(phone)) {
            this.showError('phone', 'Please enter a valid phone number');
            return false;
        } else {
            this.hideError('phone');
            return true;
        }
    }

    validateDOB() {
        const dob = document.getElementById('dateOfBirth').value;
        const today = new Date();
        const birthDate = new Date(dob);
        const age = today.getFullYear() - birthDate.getFullYear();

        if (!dob) {
            this.showError('dob', 'Date of birth is required');
            return false;
        } else if (age < 18) {
            this.showError('dob', 'You must be at least 18 years old');
            return false;
        } else if (age > 120) {
            this.showError('dob', 'Please enter a valid date of birth');
            return false;
        } else {
            this.hideError('dob');
            return true;
        }
    }

    validateEmergencyContact(fieldName) {
        const input = document.getElementById(fieldName);
        const value = input.value.trim();
        
        if (!value) {
            this.showError(fieldName, 'Emergency contact name is required');
            return false;
        } else if (value.length < 2) {
            this.showError(fieldName, 'Contact name must be at least 2 characters');
            return false;
        } else {
            this.hideError(fieldName);
            return true;
        }
    }

    validateEmergencyPhone(fieldName) {
        const phone = document.getElementById(fieldName).value.trim();
        
        if (!phone) {
            this.showError(fieldName, 'Emergency contact phone is required');
            return false;
        } else if (!this.isValidPhone(phone)) {
            this.showError(fieldName, 'Please enter a valid phone number');
            return false;
        } else {
            this.hideError(fieldName);
            return true;
        }
    }

    validatePassword() {
        const password = document.getElementById('password').value;
        
        if (!password) {
            this.showError('password', 'Password is required');
            return false;
        } else if (password.length < 8) {
            this.showError('password', 'Password must be at least 8 characters');
            return false;
        } else {
            this.hideError('password');
            return true;
        }
    }

    validatePasswordConfirmation() {
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        if (!confirmPassword) {
            this.showError('confirmPassword', 'Please confirm your password');
            return false;
        } else if (password !== confirmPassword) {
            this.showError('confirmPassword', 'Passwords do not match');
            return false;
        } else {
            this.hideError('confirmPassword');
            return true;
        }
    }

    validateTerms() {
        const terms = document.getElementById('terms');
        
        if (!terms.checked) {
            this.showError('terms', 'You must agree to the terms and conditions');
            return false;
        } else {
            this.hideError('terms');
            return true;
        }
    }

    checkPasswordStrength() {
        const password = document.getElementById('password').value;
        const strengthBar = document.querySelector('.strength-bar');
        const strengthText = document.querySelector('.strength-text');
        
        if (!password) {
            strengthBar.className = 'strength-bar';
            strengthText.textContent = 'Password strength';
            return;
        }

        let strength = 0;
        let feedback = '';

        // Length check
        if (password.length >= 8) strength += 1;
        
        // Lowercase check
        if (/[a-z]/.test(password)) strength += 1;
        
        // Uppercase check
        if (/[A-Z]/.test(password)) strength += 1;
        
        // Number check
        if (/[0-9]/.test(password)) strength += 1;
        
        // Special character check
        if (/[^A-Za-z0-9]/.test(password)) strength += 1;

        switch (strength) {
            case 0:
            case 1:
            case 2:
                strengthBar.className = 'strength-bar weak';
                feedback = 'Weak password';
                break;
            case 3:
            case 4:
                strengthBar.className = 'strength-bar medium';
                feedback = 'Medium strength';
                break;
            case 5:
                strengthBar.className = 'strength-bar strong';
                feedback = 'Strong password';
                break;
        }

        strengthText.textContent = feedback;
    }

    isValidPhone(phone) {
        // Simple phone validation - can be enhanced
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
    }

    getFieldLabel(fieldName) {
        const labels = {
            'firstName': 'First name',
            'lastName': 'Last name',
            'email': 'Email address',
            'phone': 'Phone number',
            'dateOfBirth': 'Date of birth'
        };
        return labels[fieldName] || fieldName;
    }

    showError(fieldName, message) {
        const errorElement = document.getElementById(`${fieldName}Error`);
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.add('show');
        }
    }

    hideError(fieldName) {
        const errorElement = document.getElementById(`${fieldName}Error`);
        if (errorElement) {
            errorElement.classList.remove('show');
        }
    }

    saveStepData() {
        const currentStepEl = document.querySelector(`[data-step="${this.currentStep}"]`);
        const inputs = currentStepEl.querySelectorAll('input, textarea, select');
        
        inputs.forEach(input => {
            if (input.type === 'checkbox') {
                if (input.checked) {
                    if (!this.formData[input.name]) {
                        this.formData[input.name] = [];
                    }
                    this.formData[input.name].push(input.value);
                }
            } else if (input.type === 'radio') {
                if (input.checked) {
                    this.formData[input.name] = input.value;
                }
            } else {
                this.formData[input.name] = input.value;
            }
        });
    }

    async handleSubmit() {
        if (this.validateCurrentStep()) {
            this.saveStepData();
            
            // Check if this is a demo submission (for future use)
            this.formData.isDemo = false;
            this.formData.accountType = 'standard';
            
            // Show loading state
            this.showLoading();
            
            try {
                // Simulate API call
                await this.submitFormData();
                
                // Show success modal
                this.showSuccessModal();
                
            } catch (error) {
                this.showError('form', 'Something went wrong. Please try again.');
            }
        }
    }

    async submitFormData() {
        // Simulate API call delay
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log('Form data submitted:', this.formData);
                resolve();
            }, 2000);
        });
    }

    showLoading() {
        const submitButton = document.querySelector('button[type="submit"]');
        const originalText = submitButton.innerHTML;
        
        submitButton.innerHTML = `
            <div class="loading-spinner-small"></div>
            Creating Account...
        `;
        submitButton.disabled = true;
        
        // Re-enable button after 3 seconds (for demo purposes)
        setTimeout(() => {
            submitButton.innerHTML = originalText;
            submitButton.disabled = false;
        }, 3000);
    }

    showSuccessModal() {
        const modal = document.getElementById('successModal');
        modal.classList.add('active');
    }

    // Demo Accounts Methods
    openDemoModal() {
        const modal = document.getElementById('demoAccountsModal');
        modal.classList.add('active');
    }

    closeDemoModal() {
        const modal = document.getElementById('demoAccountsModal');
        modal.classList.remove('active');
    }

    useDemoAccount(accountType) {
        console.log(`Using demo account: ${accountType}`);
        
        // Close demo modal if open
        this.closeDemoModal();
        
        // Show loading modal
        const loadingModal = document.getElementById('demoLoadingModal');
        loadingModal.classList.add('active');
        
        // Store demo account selection
        localStorage.setItem('selectedDemoAccount', accountType);
        
        // Simulate loading and redirect
        setTimeout(() => {
            // Store demo session
            const demoSession = {
                isDemo: true,
                accountType: accountType,
                loginTime: new Date().toISOString(),
                email: `${accountType}@mitram.com`,
                name: this.getDemoAccountName(accountType)
            };
            localStorage.setItem('demoSession', JSON.stringify(demoSession));
            
            // Hide loading modal
            loadingModal.classList.remove('active');
            
            // Show success message
            this.showDemoSuccessMessage(accountType);
            
            // Redirect to dashboard after a brief delay
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
            
        }, 2500);
    }

    getDemoAccountName(accountType) {
        const names = {
            senior: 'Senior User',
            caregiver: 'Caregiver',
            family: 'Family Member'
        };
        return names[accountType] || 'Demo User';
    }

    showDemoSuccessMessage(accountType) {
        const successModal = document.getElementById('successModal');
        const modalTitle = successModal.querySelector('.modal-title');
        const modalMessage = successModal.querySelector('.modal-message');
        
        modalTitle.textContent = `Welcome to ${this.getDemoAccountName(accountType)} Demo!`;
        modalMessage.textContent = 'Your demo session has started. Explore all Mitram features with pre-configured sample data.';
        
        successModal.classList.add('active');
    }

    showNotification(message, type = 'success') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-triangle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? 'var(--accent)' : 'var(--error)'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--radius);
            box-shadow: var(--shadow-lg);
            z-index: 1001;
            animation: slideInRight 0.3s ease;
            max-width: 300px;
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }
}

// Global navigation functions
function navigateToAuth() {
    window.location.href = 'auth.html';
}

function navigateToDashboard() {
    const successModal = document.getElementById('successModal');
    successModal.classList.remove('active');
    
    // Check if it's a demo session
    const demoSession = localStorage.getItem('demoSession');
    if (demoSession) {
        window.location.href = 'dashboard.html?demo=true';
    } else {
        window.location.href = 'dashboard.html';
    }
}

function nextStep() {
    window.signupForm.nextStep();
}

function prevStep() {
    window.signupForm.prevStep();
}

function openDemoModal() {
    window.signupForm.openDemoModal();
}

function closeDemoModal() {
    window.signupForm.closeDemoModal();
}

function useDemoAccount(accountType) {
    window.signupForm.useDemoAccount(accountType);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.signupForm = new SignupForm();
});

// Add utility functions
function formatPhoneNumber(input) {
    // Simple phone formatting - can be enhanced
    let value = input.value.replace(/\D/g, '');
    if (value.length > 0) {
        value = value.match(new RegExp('.{1,4}', 'g')).join(' ');
    }
    input.value = value;
}

// Add CSS for notifications and animations
const additionalStyles = document.createElement('style');
additionalStyles.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .notification-content i {
        font-size: 1.2rem;
    }
    
    .loading-spinner-small {
        width: 16px;
        height: 16px;
        border: 2px solid transparent;
        border-top: 2px solid currentColor;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
    
    .fa-spin {
        animation: spin 1s linear infinite;
    }
`;
document.head.appendChild(additionalStyles);

// Export for global access
window.MitramSignup = {
    navigateToAuth,
    navigateToDashboard,
    nextStep,
    prevStep,
    openDemoModal,
    closeDemoModal,
    useDemoAccount
};

// Handle page visibility changes for demo sessions
document.addEventListener('visibilitychange', function() {
    if (document.visibilityState === 'visible') {
        // Check if we have an active demo session
        const demoSession = localStorage.getItem('demoSession');
        if (demoSession) {
            const session = JSON.parse(demoSession);
            const loginTime = new Date(session.loginTime);
            const now = new Date();
            const hoursDiff = (now - loginTime) / (1000 * 60 * 60);
            
            // Clear demo session if it's older than 24 hours
            if (hoursDiff > 24) {
                localStorage.removeItem('demoSession');
                localStorage.removeItem('selectedDemoAccount');
            }
        }
    }
});

// Prevent form resubmission
if (window.history.replaceState) {
    window.history.replaceState(null, null, window.location.href);
}

// Add smooth scrolling for better UX
function smoothScrollToElement(element) {
    element.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Auto-focus first input on step change
function autoFocusFirstInput(stepElement) {
    const firstInput = stepElement.querySelector('input, textarea, select');
    if (firstInput) {
        setTimeout(() => {
            firstInput.focus();
        }, 300);
    }
}