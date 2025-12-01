// Dashboard Page JavaScript
class DashboardPage {
    constructor() {
        this.userData = null;
        this.init();
    }

    init() {
        console.log('Mitram Dashboard Initialized');
        this.checkAuthentication();
        this.setupEventListeners();
        this.loadUserData();
        this.updateDateTime();
        this.loadReminders();
        this.startClock();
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

        // Emergency button
        const emergencyBtn = document.querySelector('.btn-emergency');
        if (emergencyBtn) {
            emergencyBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.triggerEmergency();
            });
        }
    }

    loadUserData() {
        if (!this.userData) return;

        // Update user name displays
        const userNameElements = [
            document.getElementById('userName'),
            document.getElementById('userDisplayName'),
            document.getElementById('mobileUserName')
        ];

        userNameElements.forEach(element => {
            if (element) {
                element.textContent = this.userData.fullName || 'User';
            }
        });

        // Update time-based greeting
        this.updateGreeting();
    }

    updateGreeting() {
        const hour = new Date().getHours();
        let greeting = 'Hello';
        
        if (hour < 12) greeting = 'Morning';
        else if (hour < 18) greeting = 'Afternoon';
        else greeting = 'Evening';

        const greetingElement = document.getElementById('timeGreeting');
        if (greetingElement) {
            greetingElement.textContent = greeting;
        }
    }

    updateDateTime() {
        const now = new Date();
        
        // Update date
        const dateElement = document.getElementById('currentDate');
        if (dateElement) {
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            dateElement.textContent = now.toLocaleDateString('en-US', options);
        }
        
        // Update time
        this.updateTime();
    }

    updateTime() {
        const timeElement = document.getElementById('currentTime');
        if (timeElement) {
            const now = new Date();
            timeElement.textContent = now.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: true 
            });
        }
    }

    startClock() {
        // Update time every second
        setInterval(() => {
            this.updateTime();
        }, 1000);
    }

    loadReminders() {
        // Get reminders from localStorage or use sample data
        let reminders = JSON.parse(localStorage.getItem('mitram_reminders')) || this.getSampleReminders();
        
        // Filter today's reminders
        const today = new Date().toDateString();
        const todayReminders = reminders.filter(reminder => {
            const reminderDate = new Date(reminder.datetime).toDateString();
            return reminderDate === today;
        });

        this.displayReminders(todayReminders);
    }

    getSampleReminders() {
        const sampleReminders = [
            {
                id: 1,
                title: 'Morning Medication',
                type: 'medication',
                datetime: new Date(new Date().setHours(8, 0, 0, 0)).toISOString(),
                completed: false
            },
            {
                id: 2,
                title: 'Doctor Appointment',
                type: 'appointment',
                datetime: new Date(new Date().setHours(14, 30, 0, 0)).toISOString(),
                completed: false
            },
            {
                id: 3,
                title: 'Evening Walk',
                type: 'activity',
                datetime: new Date(new Date().setHours(18, 0, 0, 0)).toISOString(),
                completed: false
            }
        ];

        // Save sample reminders to localStorage
        localStorage.setItem('mitram_reminders', JSON.stringify(sampleReminders));
        return sampleReminders;
    }

    displayReminders(reminders) {
        const remindersList = document.getElementById('remindersList');
        const remindersCount = document.getElementById('remindersCount');
        
        if (!remindersList) return;

        if (reminders.length === 0) {
            remindersList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bell-slash"></i>
                    <h3>No reminders for today</h3>
                    <p>Add some reminders to get started</p>
                </div>
            `;
            if (remindersCount) remindersCount.textContent = '0';
            return;
        }

        // Update count
        if (remindersCount) {
            remindersCount.textContent = reminders.length.toString();
        }

        // Display reminders
        remindersList.innerHTML = reminders.map(reminder => `
            <div class="reminder-item" data-id="${reminder.id}">
                <div class="reminder-icon">
                    <i class="fas ${this.getReminderIcon(reminder.type)}"></i>
                </div>
                <div class="reminder-content">
                    <div class="reminder-title">${reminder.title}</div>
                    <div class="reminder-time">${this.formatReminderTime(reminder.datetime)}</div>
                </div>
                <div class="reminder-status ${reminder.completed ? 'completed' : 'pending'}">
                    ${reminder.completed ? 'Completed' : 'Pending'}
                </div>
            </div>
        `).join('');

        // Add click event to reminders
        remindersList.querySelectorAll('.reminder-item').forEach(item => {
            item.addEventListener('click', () => {
                const reminderId = parseInt(item.dataset.id);
                this.toggleReminderStatus(reminderId);
            });
        });
    }

    getReminderIcon(type) {
        const icons = {
            medication: 'fa-pills',
            appointment: 'fa-calendar-alt',
            activity: 'fa-walking',
            default: 'fa-bell'
        };
        return icons[type] || icons.default;
    }

    formatReminderTime(datetime) {
        const date = new Date(datetime);
        return date.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        });
    }

    toggleReminderStatus(reminderId) {
        let reminders = JSON.parse(localStorage.getItem('mitram_reminders')) || [];
        const reminderIndex = reminders.findIndex(r => r.id === reminderId);
        
        if (reminderIndex !== -1) {
            reminders[reminderIndex].completed = !reminders[reminderIndex].completed;
            localStorage.setItem('mitram_reminders', JSON.stringify(reminders));
            this.loadReminders(); // Refresh display
        }
    }

    triggerEmergency() {
        // Show emergency confirmation
        if (confirm('Are you sure you want to trigger emergency assistance? This will notify your emergency contacts.')) {
            // Show emergency alert
            this.showEmergencyAlert();
            
            // In a real app, this would send notifications to emergency contacts
            console.log('Emergency assistance triggered');
            
            // Redirect to emergency page
            setTimeout(() => {
                window.location.href = 'emergency.html';
            }, 2000);
        }
    }

    showEmergencyAlert() {
        const alert = document.createElement('div');
        alert.className = 'emergency-alert';
        alert.innerHTML = `
            <div class="alert-content">
                <i class="fas fa-first-aid"></i>
                <div class="alert-text">
                    <h3>Emergency Assistance Activated</h3>
                    <p>Your emergency contacts are being notified</p>
                </div>
            </div>
        `;
        
        alert.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: linear-gradient(135deg, #E74C3C, #C0392B);
            color: white;
            padding: 1.5rem;
            text-align: center;
            z-index: 3000;
            animation: slideDown 0.3s ease;
        `;
        
        document.body.appendChild(alert);
        
        // Remove alert after 5 seconds
        setTimeout(() => {
            alert.remove();
        }, 5000);
    }
}

// Global navigation functions
function navigateToDashboard() {
    window.location.href = 'dashboard.html';
}

function navigateToReminders() {
    window.location.href = 'remainders.html';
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
    // Clear authentication data
    localStorage.removeItem('mitram_is_authenticated');
    localStorage.removeItem('mitram_user_name');
    
    // Redirect to welcome page
    window.location.href = 'welcome.html';
}

// Add emergency alert animation
const emergencyStyle = document.createElement('style');
emergencyStyle.textContent = `
    @keyframes slideDown {
        from {
            transform: translateY(-100%);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
    
    .emergency-alert .alert-content {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 1rem;
        max-width: 1200px;
        margin: 0 auto;
    }
    
    .emergency-alert i {
        font-size: 2rem;
    }
    
    .emergency-alert h3 {
        margin: 0;
        font-size: 1.3rem;
    }
    
    .emergency-alert p {
        margin: 0;
        opacity: 0.9;
    }
`;
document.head.appendChild(emergencyStyle);

// Initialize when DOM is loaded
let dashboardPage;
document.addEventListener('DOMContentLoaded', () => {
    dashboardPage = new DashboardPage();
});

// Export for global access
window.MitramDashboard = {
    navigateToDashboard,
    navigateToReminders,
    navigateToEmergency,
    navigateToChatbot,
    navigateToProfile,
    logout
};