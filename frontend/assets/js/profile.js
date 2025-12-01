// Profile Page JavaScript
class ProfileManager {
    constructor() {
        this.userData = this.loadUserData();
        this.init();
    }

    init() {
        this.loadUserProfile();
        this.setupEventListeners();
        this.updateStats();
        this.loadEmergencyContacts();
        this.loadSettings();
    }

    loadUserData() {
        // Try to load from localStorage, fallback to default data
        const savedData = localStorage.getItem('mitramUserData');
        if (savedData) {
            return JSON.parse(savedData);
        }

        // Default user data structure
        return {
            profile: {
                fullName: '',
                email: '',
                phone: '',
                dob: '',
                street: '',
                city: '',
                state: '',
                zip: '',
                bloodType: '',
                allergies: '',
                doctor: '',
                insurance: ''
            },
            settings: {
                reminderNotifications: true,
                emergencyAlerts: true,
                dailyCheckins: true,
                largeText: false,
                highContrast: false,
                voiceAssistance: false,
                biometricLogin: false,
                autoLock: true,
                dataBackup: true
            },
            stats: {
                remindersCount: 0,
                emergencyContactsCount: 0,
                memberSince: new Date().toISOString()
            },
            emergencyContacts: []
        };
    }

    saveUserData() {
        localStorage.setItem('mitramUserData', JSON.stringify(this.userData));
    }

    loadUserProfile() {
        const profile = this.userData.profile;
        
        // Update profile overview
        document.getElementById('profileName').textContent = profile.fullName || 'User Name';
        document.getElementById('profileEmail').textContent = profile.email || 'user@example.com';
        document.getElementById('userName').textContent = profile.fullName || 'Welcome!';
        document.getElementById('mobileUserName').textContent = profile.fullName || 'User';

        // Update personal information
        document.getElementById('infoFullName').textContent = profile.fullName || 'Not set';
        document.getElementById('infoEmail').textContent = profile.email || 'Not set';
        document.getElementById('infoPhone').textContent = profile.phone || 'Not set';
        document.getElementById('infoDob').textContent = profile.dob ? new Date(profile.dob).toLocaleDateString() : 'Not set';
        document.getElementById('infoStreet').textContent = profile.street || 'Not set';
        document.getElementById('infoCity').textContent = profile.city || 'Not set';
        document.getElementById('infoState').textContent = profile.state || 'Not set';
        document.getElementById('infoZip').textContent = profile.zip || 'Not set';
        document.getElementById('infoBloodType').textContent = profile.bloodType || 'Not set';
        document.getElementById('infoAllergies').textContent = profile.allergies || 'None';
        document.getElementById('infoDoctor').textContent = profile.doctor || 'Not set';
        document.getElementById('infoInsurance').textContent = profile.insurance || 'Not set';
    }

    updateStats() {
        const stats = this.userData.stats;
        
        // Calculate days since member joined
        const joinDate = new Date(stats.memberSince);
        const today = new Date();
        const daysWithMitram = Math.floor((today - joinDate) / (1000 * 60 * 60 * 24));
        
        document.getElementById('remindersCount').textContent = stats.remindersCount;
        document.getElementById('emergencyContactsCount').textContent = stats.emergencyContactsCount;
        document.getElementById('memberSince').textContent = daysWithMitram;
    }

    loadEmergencyContacts() {
        const contactsContainer = document.getElementById('contactsPreview');
        const contacts = this.userData.emergencyContacts;

        if (contacts.length === 0) {
            contactsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users-slash"></i>
                    <h3>No Emergency Contacts</h3>
                    <p>Add emergency contacts for quick access during emergencies</p>
                    <button class="btn btn-primary" onclick="navigateToEmergency()">
                        <i class="fas fa-plus"></i>
                        <span>Add Contacts</span>
                    </button>
                </div>
            `;
            return;
        }

        let contactsHTML = '<div class="contacts-grid">';
        contacts.forEach(contact => {
            contactsHTML += `
                <div class="contact-card">
                    <div class="contact-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="contact-info">
                        <div class="contact-name">${contact.name}</div>
                        <div class="contact-phone">${contact.phone}</div>
                    </div>
                    <span class="contact-relationship">${contact.relationship}</span>
                </div>
            `;
        });
        contactsHTML += '</div>';

        contactsContainer.innerHTML = contactsHTML;
    }

    loadSettings() {
        const settings = this.userData.settings;
        
        Object.keys(settings).forEach(setting => {
            const checkbox = document.getElementById(setting);
            if (checkbox) {
                checkbox.checked = settings[setting];
            }
        });
    }

    setupEventListeners() {
        // Profile form submission
        document.getElementById('profileForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveProfile();
        });

        // Password form submission
        document.getElementById('passwordForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.changePassword();
        });

        // Settings change listeners
        const settingCheckboxes = document.querySelectorAll('.setting-content input[type="checkbox"]');
        settingCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.userData.settings[e.target.id] = e.target.checked;
                this.saveUserData();
                this.showNotification('Settings updated successfully');
            });
        });

        // Password strength indicator
        const newPasswordInput = document.getElementById('newPassword');
        if (newPasswordInput) {
            newPasswordInput.addEventListener('input', (e) => {
                this.updatePasswordStrength(e.target.value);
            });
        }
    }

    saveProfile() {
        const formData = new FormData(document.getElementById('profileForm'));
        
        this.userData.profile = {
            fullName: document.getElementById('editFullName').value,
            email: document.getElementById('editEmail').value,
            phone: document.getElementById('editPhone').value,
            dob: document.getElementById('editDob').value,
            street: document.getElementById('editStreet').value,
            city: document.getElementById('editCity').value,
            state: document.getElementById('editState').value,
            zip: document.getElementById('editZip').value,
            bloodType: document.getElementById('editBloodType').value,
            allergies: document.getElementById('editAllergies').value,
            doctor: document.getElementById('editDoctor').value,
            insurance: document.getElementById('editInsurance').value
        };

        this.saveUserData();
        this.loadUserProfile();
        this.closeEditProfileModal();
        this.showNotification('Profile updated successfully');
    }

    changePassword() {
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // Basic validation
        if (newPassword !== confirmPassword) {
            this.showNotification('New passwords do not match', 'error');
            return;
        }

        if (newPassword.length < 6) {
            this.showNotification('Password must be at least 6 characters long', 'error');
            return;
        }

        // In a real app, you would send this to your backend
        console.log('Password change requested:', { currentPassword, newPassword });
        
        this.closeChangePasswordModal();
        this.showNotification('Password changed successfully');
        
        // Clear form
        document.getElementById('passwordForm').reset();
    }

    updatePasswordStrength(password) {
        const strengthBar = document.querySelector('.strength-bar');
        let strength = 0;

        if (password.length >= 6) strength += 1;
        if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength += 1;
        if (password.match(/\d/)) strength += 1;
        if (password.match(/[^a-zA-Z\d]/)) strength += 1;

        strengthBar.className = 'strength-bar';
        if (strength === 0) {
            strengthBar.style.width = '0%';
        } else if (strength === 1) {
            strengthBar.className += ' weak';
        } else if (strength === 2 || strength === 3) {
            strengthBar.className += ' medium';
        } else {
            strengthBar.className += ' strong';
        }
    }

    showNotification(message, type = 'success') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check' : 'exclamation'}-circle"></i>
            <span>${message}</span>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? 'var(--success)' : 'var(--error)'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--radius);
            display: flex;
            align-items: center;
            gap: 0.75rem;
            box-shadow: var(--shadow-lg);
            z-index: 3000;
            animation: slideIn 0.3s ease-out;
        `;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Modal Functions
function openEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    const profile = window.profileManager.userData.profile;

    // Populate form with current data
    document.getElementById('editFullName').value = profile.fullName || '';
    document.getElementById('editEmail').value = profile.email || '';
    document.getElementById('editPhone').value = profile.phone || '';
    document.getElementById('editDob').value = profile.dob || '';
    document.getElementById('editStreet').value = profile.street || '';
    document.getElementById('editCity').value = profile.city || '';
    document.getElementById('editState').value = profile.state || '';
    document.getElementById('editZip').value = profile.zip || '';
    document.getElementById('editBloodType').value = profile.bloodType || '';
    document.getElementById('editAllergies').value = profile.allergies || '';
    document.getElementById('editDoctor').value = profile.doctor || '';
    document.getElementById('editInsurance').value = profile.insurance || '';

    modal.style.display = 'block';
}

function closeEditProfileModal() {
    document.getElementById('editProfileModal').style.display = 'none';
}

function changePassword() {
    document.getElementById('changePasswordModal').style.display = 'block';
}

function closeChangePasswordModal() {
    document.getElementById('changePasswordModal').style.display = 'none';
}

// Navigation Functions
function navigateToDashboard() {
    window.location.href = 'dashboard.html';
}

function navigateToReminders() {
    window.location.href = 'reminders.html';
}

function navigateToEmergency() {
    window.location.href = 'emergency.html';
}

function navigateToProfile() {
    window.location.href = 'profile.html';
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear any session data
        localStorage.removeItem('userSession');
        window.location.href = 'login.html';
    }
}

// Utility Functions
function exportData() {
    const data = window.profileManager.userData;
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'mitram-data-backup.json';
    link.click();
    
    window.profileManager.showNotification('Data exported successfully');
}

function clearData() {
    if (confirm('Are you sure you want to clear all your data? This action cannot be undone.')) {
        localStorage.removeItem('mitramUserData');
        window.location.reload();
    }
}

function deleteAccount() {
    if (confirm('Are you absolutely sure you want to delete your account? All your data will be permanently lost.')) {
        if (confirm('This is your final warning. Your account and all data will be permanently deleted.')) {
            localStorage.clear();
            window.location.href = 'welcome.html';
        }
    }
}

function changeAvatar() {
    // In a real app, this would open a file picker
    window.profileManager.showNotification('Avatar change functionality coming soon');
}

function toggleMobileNav() {
    const mobileNav = document.getElementById('mobileNav');
    mobileNav.classList.toggle('active');
}

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    const editModal = document.getElementById('editProfileModal');
    const passwordModal = document.getElementById('changePasswordModal');
    
    if (e.target === editModal) {
        closeEditProfileModal();
    }
    if (e.target === passwordModal) {
        closeChangePasswordModal();
    }
});

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.profileManager = new ProfileManager();
});

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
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
    
    .contacts-grid {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }
`;
document.head.appendChild(style);