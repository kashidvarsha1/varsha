// Emergency Page JavaScript
class EmergencyPage {
    constructor() {
        this.emergencyContacts = [];
        this.medicalInfo = {};
        this.emergencyActive = false;
        this.countdownTimer = null;
        this.countdownSeconds = 5;
        this.init();
    }

    init() {
        console.log('Mitram Emergency Page Initialized');
        this.checkAuthentication();
        this.setupEventListeners();
        this.loadUserData();
        this.loadEmergencyContacts();
        this.loadMedicalInfo();
        this.setupModals();
    }

    checkAuthentication() {
        const isAuthenticated = localStorage.getItem('mitram_is_authenticated');
        const userData = localStorage.getItem('mitram_user');
        
        if (!isAuthenticated || !userData) {
            window.location.href = 'auth.html';
            return;
        }
        
        this.userData = JSON.parse(userData);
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
        const contactForm = document.getElementById('contactForm');
        const medicalForm = document.getElementById('medicalForm');

        if (contactForm) {
            contactForm.addEventListener('submit', (e) => this.handleContactFormSubmit(e));
        }

        if (medicalForm) {
            medicalForm.addEventListener('submit', (e) => this.handleMedicalFormSubmit(e));
        }
    }

    setupModals() {
        // Close modals when clicking outside
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeAllModals();
                }
            });
        });

        // Close modals with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    loadUserData() {
        if (!this.userData) return;

        // Update user name displays
        const userNameElements = [
            document.getElementById('userName'),
            document.getElementById('mobileUserName'),
            document.getElementById('medicalUserName'),
            document.getElementById('displayUserName')
        ];

        userNameElements.forEach(element => {
            if (element) {
                element.textContent = this.userData.fullName || 'User';
            }
        });
    }

    loadEmergencyContacts() {
        this.emergencyContacts = JSON.parse(localStorage.getItem('mitram_emergency_contacts')) || this.getSampleContacts();
        this.renderEmergencyContacts();
    }

    getSampleContacts() {
        const sampleContacts = [
            {
                id: 1,
                name: 'Rahul Sharma',
                relationship: 'family',
                phone: '+91 98765 43210',
                email: 'rahul@family.com',
                isPrimary: true
            },
            {
                id: 2,
                name: 'Priya Patel',
                relationship: 'friend',
                phone: '+91 98765 43211',
                email: 'priya@friend.com',
                isPrimary: false
            },
            {
                id: 3,
                name: 'Dr. Anil Kumar',
                relationship: 'doctor',
                phone: '+91 98765 43212',
                email: 'dr.anil@hospital.com',
                isPrimary: false
            }
        ];

        localStorage.setItem('mitram_emergency_contacts', JSON.stringify(sampleContacts));
        return sampleContacts;
    }

    renderEmergencyContacts() {
        const contactsGrid = document.getElementById('contactsGrid');
        const displayContacts = document.getElementById('displayContacts');
        
        if (!contactsGrid) return;

        if (this.emergencyContacts.length === 0) {
            contactsGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users-slash"></i>
                    <h3>No Emergency Contacts</h3>
                    <p>Add your emergency contacts to get started</p>
                    <button class="btn btn-primary" onclick="openAddContactModal()">
                        <i class="fas fa-plus"></i>
                        <span>Add First Contact</span>
                    </button>
                </div>
            `;
            return;
        }

        // Render contacts grid
        contactsGrid.innerHTML = this.emergencyContacts.map(contact => `
            <div class="contact-card ${contact.isPrimary ? 'primary' : ''}">
                <div class="contact-header">
                    <div class="contact-avatar">
                        <i class="fas ${this.getContactIcon(contact.relationship)}"></i>
                    </div>
                    <div class="contact-info">
                        <div class="contact-name">${contact.name}</div>
                        <div class="contact-relationship">${this.formatRelationship(contact.relationship)}</div>
                    </div>
                    ${contact.isPrimary ? '<div class="primary-badge">Primary</div>' : ''}
                </div>
                
                <div class="contact-details">
                    <div class="contact-detail">
                        <i class="fas fa-phone"></i>
                        <span>${contact.phone}</span>
                    </div>
                    ${contact.email ? `
                    <div class="contact-detail">
                        <i class="fas fa-envelope"></i>
                        <span>${contact.email}</span>
                    </div>
                    ` : ''}
                </div>
                
                <div class="contact-actions">
                    <button class="contact-action call" onclick="callContact('${contact.phone}')">
                        <i class="fas fa-phone"></i>
                        <span>Call</span>
                    </button>
                    <button class="contact-action" onclick="messageContact('${contact.phone}')">
                        <i class="fas fa-sms"></i>
                        <span>Message</span>
                    </button>
                    <button class="contact-action delete" onclick="emergencyPage.deleteContact(${contact.id})">
                        <i class="fas fa-trash"></i>
                        <span>Remove</span>
                    </button>
                </div>
            </div>
        `).join('');

        // Update display contacts for medical info
        if (displayContacts) {
            const primaryContacts = this.emergencyContacts.filter(contact => contact.isPrimary);
            displayContacts.innerHTML = primaryContacts.map(contact => `
                <div class="display-contact">
                    <div class="contact-display-name">${contact.name}</div>
                    <div class="contact-display-phone">${contact.phone}</div>
                </div>
            `).join('');
        }
    }

    getContactIcon(relationship) {
        const icons = {
            family: 'fa-user-friends',
            friend: 'fa-user',
            caregiver: 'fa-hands-helping',
            neighbor: 'fa-home',
            doctor: 'fa-user-md',
            other: 'fa-user'
        };
        return icons[relationship] || icons.other;
    }

    formatRelationship(relationship) {
        const relationships = {
            family: 'Family Member',
            friend: 'Friend',
            caregiver: 'Caregiver',
            neighbor: 'Neighbor',
            doctor: 'Doctor',
            other: 'Emergency Contact'
        };
        return relationships[relationship] || relationship;
    }

    loadMedicalInfo() {
        this.medicalInfo = JSON.parse(localStorage.getItem('mitram_medical_info')) || this.getDefaultMedicalInfo();
        this.renderMedicalInfo();
    }

    getDefaultMedicalInfo() {
        const defaultInfo = {
            bloodType: '',
            allergies: '',
            medications: '',
            conditions: '',
            doctorName: '',
            doctorPhone: ''
        };

        localStorage.setItem('mitram_medical_info', JSON.stringify(defaultInfo));
        return defaultInfo;
    }

    renderMedicalInfo() {
        // Update main medical info display
        const elements = {
            bloodType: document.getElementById('bloodType'),
            allergies: document.getElementById('allergies'),
            medications: document.getElementById('medications'),
            conditions: document.getElementById('conditions'),
            doctorInfo: document.getElementById('doctorInfo'),
            primaryContact: document.getElementById('primaryContact')
        };

        if (elements.bloodType) {
            elements.bloodType.textContent = this.medicalInfo.bloodType || 'Not set';
        }
        if (elements.allergies) {
            elements.allergies.textContent = this.medicalInfo.allergies || 'None listed';
        }
        if (elements.medications) {
            elements.medications.textContent = this.medicalInfo.medications || 'None listed';
        }
        if (elements.conditions) {
            elements.conditions.textContent = this.medicalInfo.conditions || 'None listed';
        }
        if (elements.doctorInfo) {
            const doctorText = this.medicalInfo.doctorName ? 
                `${this.medicalInfo.doctorName}${this.medicalInfo.doctorPhone ? ` - ${this.medicalInfo.doctorPhone}` : ''}` : 
                'Not set';
            elements.doctorInfo.textContent = doctorText;
        }

        // Update primary contact
        const primaryContact = this.emergencyContacts.find(contact => contact.isPrimary);
        if (elements.primaryContact) {
            elements.primaryContact.textContent = primaryContact ? 
                `${primaryContact.name} - ${primaryContact.phone}` : 'Not set';
        }

        // Update medical display modal
        this.updateMedicalDisplay();
    }

    updateMedicalDisplay() {
        const elements = {
            displayBloodType: document.getElementById('displayBloodType'),
            displayAllergies: document.getElementById('displayAllergies'),
            displayMedications: document.getElementById('displayMedications'),
            displayConditions: document.getElementById('displayConditions')
        };

        if (elements.displayBloodType) {
            elements.displayBloodType.textContent = this.medicalInfo.bloodType || 'Not set';
        }
        if (elements.displayAllergies) {
            elements.displayAllergies.textContent = this.medicalInfo.allergies || 'None';
        }
        if (elements.displayMedications) {
            elements.displayMedications.textContent = this.medicalInfo.medications || 'None';
        }
        if (elements.displayConditions) {
            elements.displayConditions.textContent = this.medicalInfo.conditions || 'None';
        }
    }

    openAddContactModal() {
        const modal = document.getElementById('addContactModal');
        const form = document.getElementById('contactForm');
        
        form.reset();
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeAddContactModal() {
        const modal = document.getElementById('addContactModal');
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    openMedicalInfoModal() {
        const modal = document.getElementById('medicalInfoModal');
        const form = document.getElementById('medicalForm');
        
        // Populate form with current data
        form.bloodTypeSelect.value = this.medicalInfo.bloodType || '';
        form.allergiesInput.value = this.medicalInfo.allergies || '';
        form.medicationsInput.value = this.medicalInfo.medications || '';
        form.conditionsInput.value = this.medicalInfo.conditions || '';
        form.doctorName.value = this.medicalInfo.doctorName || '';
        form.doctorPhone.value = this.medicalInfo.doctorPhone || '';
        
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeMedicalInfoModal() {
        const modal = document.getElementById('medicalInfoModal');
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    showMedicalInfoCard() {
        const modal = document.getElementById('medicalDisplayModal');
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeMedicalDisplayModal() {
        const modal = document.getElementById('medicalDisplayModal');
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    closeAllModals() {
        this.closeAddContactModal();
        this.closeMedicalInfoModal();
        this.closeMedicalDisplayModal();
        this.closeEmergencyConfirmModal();
    }

    handleContactFormSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        const newContact = {
            id: Date.now(),
            name: data.name,
            relationship: data.relationship,
            phone: data.phone,
            email: data.email || '',
            isPrimary: data.isPrimary === 'on'
        };

        // If setting as primary, remove primary from others
        if (newContact.isPrimary) {
            this.emergencyContacts.forEach(contact => {
                contact.isPrimary = false;
            });
        }

        this.emergencyContacts.push(newContact);
        localStorage.setItem('mitram_emergency_contacts', JSON.stringify(this.emergencyContacts));

        this.renderEmergencyContacts();
        this.renderMedicalInfo();
        this.closeAddContactModal();

        this.showMessage('Emergency contact added successfully!', 'success');
    }

    handleMedicalFormSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        this.medicalInfo = {
            bloodType: data.bloodType,
            allergies: data.allergies,
            medications: data.medications,
            conditions: data.conditions,
            doctorName: data.doctorName,
            doctorPhone: data.doctorPhone
        };

        localStorage.setItem('mitram_medical_info', JSON.stringify(this.medicalInfo));
        this.renderMedicalInfo();
        this.closeMedicalInfoModal();

        this.showMessage('Medical information updated successfully!', 'success');
    }

    deleteContact(contactId) {
        if (confirm('Are you sure you want to remove this emergency contact?')) {
            this.emergencyContacts = this.emergencyContacts.filter(contact => contact.id !== contactId);
            localStorage.setItem('mitram_emergency_contacts', JSON.stringify(this.emergencyContacts));
            this.renderEmergencyContacts();
            this.renderMedicalInfo();
            this.showMessage('Contact removed successfully!', 'success');
        }
    }

    triggerEmergencyAlert() {
        if (this.emergencyContacts.length === 0) {
            alert('Please add emergency contacts before using the emergency alert system.');
            this.openAddContactModal();
            return;
        }

        this.openEmergencyConfirmModal();
    }

    openEmergencyConfirmModal() {
        const modal = document.getElementById('emergencyConfirmModal');
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';

        this.startCountdown();
    }

    closeEmergencyConfirmModal() {
        const modal = document.getElementById('emergencyConfirmModal');
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
        this.stopCountdown();
    }

    startCountdown() {
        this.countdownSeconds = 5;
        this.updateCountdownDisplay();

        this.countdownTimer = setInterval(() => {
            this.countdownSeconds--;
            this.updateCountdownDisplay();

            if (this.countdownSeconds <= 0) {
                this.confirmEmergency();
            }
        }, 1000);
    }

    stopCountdown() {
        if (this.countdownTimer) {
            clearInterval(this.countdownTimer);
            this.countdownTimer = null;
        }
    }

    updateCountdownDisplay() {
        const countdownElement = document.getElementById('countdownNumber');
        if (countdownElement) {
            countdownElement.textContent = this.countdownSeconds;
        }
    }

    cancelEmergency() {
        this.closeEmergencyConfirmModal();
        this.showMessage('Emergency alert cancelled', 'info');
    }

    confirmEmergency() {
        this.stopCountdown();
        this.closeEmergencyConfirmModal();
        
        // Activate emergency mode
        this.activateEmergencyMode();
        
        // Simulate notifying contacts
        this.notifyEmergencyContacts();
        
        this.showMessage('Emergency alert activated! Contacts have been notified.', 'success');
    }

    activateEmergencyMode() {
        this.emergencyActive = true;
        
        // Show emergency alert banner
        const alertBanner = document.getElementById('emergencyAlert');
        if (alertBanner) {
            alertBanner.classList.add('active');
        }

        // In a real app, this would:
        // 1. Send SMS/email to all emergency contacts
        // 2. Make automated phone calls
        // 3. Share location with contacts
        // 4. Notify emergency services if configured
    }

    dismissEmergencyAlert() {
        this.emergencyActive = false;
        const alertBanner = document.getElementById('emergencyAlert');
        if (alertBanner) {
            alertBanner.classList.remove('active');
        }
    }

    notifyEmergencyContacts() {
        // Simulate sending notifications
        console.log('Notifying emergency contacts:', this.emergencyContacts);
        
        // In a real implementation, this would integrate with:
        // - SMS APIs (Twilio, etc.)
        // - Email services
        // - Push notifications
        // - Phone call APIs
    }

    testEmergencySystem() {
        if (this.emergencyContacts.length === 0) {
            alert('Please add emergency contacts to test the system.');
            return;
        }

        if (confirm('This will send a test notification to your emergency contacts. Continue?')) {
            // Simulate test notification
            this.showMessage('Test emergency notification sent to contacts!', 'success');
            
            // In real implementation, send test messages
            console.log('Test emergency system - Contacts:', this.emergencyContacts);
        }
    }

    callEmergencyNumber(number) {
        if (confirm(`Call ${number}?`)) {
            // In a real app, this would initiate a phone call
            console.log(`Calling emergency number: ${number}`);
            // window.location.href = `tel:${number}`;
            this.showMessage(`Initiating call to ${number}`, 'info');
        }
    }

    showMedicalInfo() {
        this.showMedicalInfoCard();
    }

    shareLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    
                    // In a real app, this would share the location with contacts
                    const locationMessage = `My current location: https://maps.google.com/?q=${lat},${lng}`;
                    console.log('Sharing location:', locationMessage);
                    
                    this.showMessage('Location shared with emergency contacts!', 'success');
                },
                (error) => {
                    console.error('Error getting location:', error);
                    this.showMessage('Unable to get your location. Please check permissions.', 'error');
                }
            );
        } else {
            this.showMessage('Geolocation is not supported by your browser.', 'error');
        }
    }

    showMessage(message, type = 'info') {
        // Remove existing messages
        const existingMsg = document.querySelector('.emergency-message');
        if (existingMsg) {
            existingMsg.remove();
        }

        // Create new message
        const messageEl = document.createElement('div');
        messageEl.className = `emergency-message emergency-message-${type}`;
        
        const icon = type === 'error' ? 'fas fa-exclamation-circle' :
                    type === 'success' ? 'fas fa-check-circle' :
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
            background: ${type === 'error' ? '#E74C3C' : type === 'success' ? '#27AE60' : '#3498DB'};
            color: white;
            padding: 1.5rem;
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-lg);
            z-index: 4000;
            display: flex;
            align-items: center;
            gap: 1rem;
            max-width: 400px;
            animation: slideInRight 0.3s ease;
        `;

        // Close button
        messageEl.querySelector('.message-close').addEventListener('click', () => {
            messageEl.remove();
        });

        document.body.appendChild(messageEl);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.remove();
            }
        }, 5000);
    }
}

// Global functions for HTML onclick attributes
function navigateToDashboard() {
    window.location.href = 'dashboard.html';
}

function navigateToReminders() {
    window.location.href = 'reminders.html';
}

function navigateToEmergency() {
    window.location.href = 'emergency.html';
}

function navigateToChatbot() {
    window.location.href = 'chatbot.html';
}

function navigateToProfile() {
    window.location.href = 'profile.html';
}

function logout() {
    localStorage.removeItem('mitram_is_authenticated');
    localStorage.removeItem('mitram_user_name');
    window.location.href = 'welcome.html';
}

function openAddContactModal() {
    emergencyPage.openAddContactModal();
}

function closeAddContactModal() {
    emergencyPage.closeAddContactModal();
}

function openMedicalInfoModal() {
    emergencyPage.openMedicalInfoModal();
}

function closeMedicalInfoModal() {
    emergencyPage.closeMedicalInfoModal();
}

function showMedicalInfoCard() {
    emergencyPage.showMedicalInfoCard();
}

function closeMedicalDisplayModal() {
    emergencyPage.closeMedicalDisplayModal();
}

function triggerEmergencyAlert() {
    emergencyPage.triggerEmergencyAlert();
}

function cancelEmergency() {
    emergencyPage.cancelEmergency();
}

function confirmEmergency() {
    emergencyPage.confirmEmergency();
}

function dismissEmergencyAlert() {
    emergencyPage.dismissEmergencyAlert();
}

function testEmergencySystem() {
    emergencyPage.testEmergencySystem();
}

function callEmergencyNumber(number) {
    emergencyPage.callEmergencyNumber(number);
}

function showMedicalInfo() {
    emergencyPage.showMedicalInfo();
}

function shareLocation() {
    emergencyPage.shareLocation();
}

function callContact(phoneNumber) {
    // In a real app, this would initiate a phone call
    console.log(`Calling contact: ${phoneNumber}`);
    // window.location.href = `tel:${phoneNumber}`;
    emergencyPage.showMessage(`Calling ${phoneNumber}`, 'info');
}

function messageContact(phoneNumber) {
    // In a real app, this would open messaging app
    console.log(`Messaging contact: ${phoneNumber}`);
    // window.location.href = `sms:${phoneNumber}`;
    emergencyPage.showMessage(`Opening message to ${phoneNumber}`, 'info');
}

// Add message animation
const messageStyle = document.createElement('style');
messageStyle.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .emergency-message .message-icon {
        font-size: 1.2rem;
    }
    
    .emergency-message .message-content {
        flex: 1;
        font-weight: 500;
    }
    
    .emergency-message .message-close {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 0.5rem;
        border-radius: var(--radius);
        opacity: 0.8;
        transition: var(--transition);
    }
    
    .emergency-message .message-close:hover {
        opacity: 1;
        background: rgba(255, 255, 255, 0.1);
    }
`;
document.head.appendChild(messageStyle);

// Initialize when DOM is loaded
let emergencyPage;
document.addEventListener('DOMContentLoaded', () => {
    emergencyPage = new EmergencyPage();
});

// Export for global access
window.MitramEmergency = {
    navigateToDashboard,
    navigateToReminders,
    navigateToEmergency,
    navigateToChatbot,
    navigateToProfile,
    logout
};