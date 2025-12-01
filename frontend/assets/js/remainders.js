// Reminders Page JavaScript
class RemindersPage {
    constructor() {
        this.reminders = [];
        this.currentFilter = 'all';
        this.currentView = 'list';
        this.editingReminderId = null;
        this.init();
    }

    init() {
        console.log('Mitram Reminders Page Initialized');
        this.checkAuthentication();
        this.setupEventListeners();
        this.loadUserData();
        this.loadReminders();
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

        // Filter tabs
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const filter = tab.dataset.filter;
                this.setFilter(filter);
            });
        });

        // View toggle
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const view = btn.dataset.view;
                this.setView(view);
            });
        });

        // Form submission
        const reminderForm = document.getElementById('reminderForm');
        if (reminderForm) {
            reminderForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // Set default date to today
        this.setDefaultFormDate();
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
            document.getElementById('mobileUserName')
        ];

        userNameElements.forEach(element => {
            if (element) {
                element.textContent = this.userData.fullName || 'User';
            }
        });
    }

    setDefaultFormDate() {
        const dateInput = document.getElementById('reminderDate');
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.value = today;
            dateInput.min = today; // Prevent past dates
        }
    }

    loadReminders() {
        this.reminders = JSON.parse(localStorage.getItem('mitram_reminders')) || this.getSampleReminders();
        this.renderReminders();
        this.updateStats();
    }

    getSampleReminders() {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const sampleReminders = [
            {
                id: 1,
                title: 'Morning Blood Pressure Medication',
                type: 'medication',
                description: 'Take with breakfast',
                date: today.toISOString().split('T')[0],
                time: '08:00',
                datetime: new Date(today.setHours(8, 0, 0, 0)).toISOString(),
                recurring: true,
                completed: false,
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                title: 'Doctor Appointment - Dr. Sharma',
                type: 'appointment',
                description: 'Annual checkup at City Hospital',
                date: today.toISOString().split('T')[0],
                time: '14:30',
                datetime: new Date(today.setHours(14, 30, 0, 0)).toISOString(),
                recurring: false,
                completed: false,
                createdAt: new Date().toISOString()
            },
            {
                id: 3,
                title: 'Evening Walk in Park',
                type: 'activity',
                description: '30 minutes brisk walking',
                date: today.toISOString().split('T')[0],
                time: '18:00',
                datetime: new Date(today.setHours(18, 0, 0, 0)).toISOString(),
                recurring: true,
                completed: true,
                createdAt: new Date().toISOString()
            },
            {
                id: 4,
                title: 'Dinner with Family',
                type: 'meal',
                description: 'Family dinner at home',
                date: tomorrow.toISOString().split('T')[0],
                time: '19:00',
                datetime: new Date(tomorrow.setHours(19, 0, 0, 0)).toISOString(),
                recurring: false,
                completed: false,
                createdAt: new Date().toISOString()
            }
        ];

        localStorage.setItem('mitram_reminders', JSON.stringify(sampleReminders));
        return sampleReminders;
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active tab
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.filter === filter);
        });

        // Update title
        const titleElement = document.getElementById('remindersTitle');
        if (titleElement) {
            const titles = {
                all: 'All Reminders',
                today: "Today's Reminders",
                upcoming: 'Upcoming Reminders',
                completed: 'Completed Reminders'
            };
            titleElement.textContent = titles[filter] || 'All Reminders';
        }

        this.renderReminders();
    }

    setView(view) {
        this.currentView = view;
        
        // Update active view button
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });

        // Show/hide views
        document.getElementById('listView').classList.toggle('active', view === 'list');
        document.getElementById('gridView').classList.toggle('active', view === 'grid');

        this.renderReminders();
    }

    getFilteredReminders() {
        const now = new Date();
        const today = now.toDateString();

        return this.reminders.filter(reminder => {
            const reminderDate = new Date(reminder.datetime);
            const isToday = reminderDate.toDateString() === today;
            const isUpcoming = reminderDate > now;
            const isCompleted = reminder.completed;

            switch (this.currentFilter) {
                case 'today':
                    return isToday;
                case 'upcoming':
                    return isUpcoming && !isCompleted;
                case 'completed':
                    return isCompleted;
                default:
                    return true;
            }
        }).sort((a, b) => new Date(a.datetime) - new Date(b.datetime));
    }

    renderReminders() {
        const filteredReminders = this.getFilteredReminders();
        const emptyState = document.getElementById('emptyState');
        
        if (filteredReminders.length === 0) {
            emptyState.classList.add('active');
            document.getElementById('listView').classList.remove('active');
            document.getElementById('gridView').classList.remove('active');
            return;
        }

        emptyState.classList.remove('active');

        if (this.currentView === 'list') {
            this.renderListView(filteredReminders);
        } else {
            this.renderGridView(filteredReminders);
        }
    }

    renderListView(reminders) {
        const listElement = document.getElementById('remindersList');
        
        listElement.innerHTML = reminders.map(reminder => `
            <div class="reminder-item ${reminder.completed ? 'completed' : ''}" 
                 data-id="${reminder.id}" 
                 onclick="remindersPage.openReminderDetails(${reminder.id})">
                <div class="reminder-icon ${reminder.type}">
                    <i class="fas ${this.getReminderIcon(reminder.type)}"></i>
                </div>
                <div class="reminder-content">
                    <div class="reminder-title">${reminder.title}</div>
                    ${reminder.description ? `<div class="reminder-description">${reminder.description}</div>` : ''}
                    <div class="reminder-meta">
                        <div class="reminder-date">
                            <i class="fas fa-calendar"></i>
                            ${this.formatDate(reminder.date)}
                        </div>
                        <div class="reminder-time">
                            <i class="fas fa-clock"></i>
                            ${reminder.time}
                        </div>
                    </div>
                </div>
                <div class="reminder-actions">
                    <button class="action-btn complete" onclick="event.stopPropagation(); remindersPage.toggleReminderComplete(${reminder.id})">
                        <i class="fas ${reminder.completed ? 'fa-undo' : 'fa-check'}"></i>
                    </button>
                    <button class="action-btn delete" onclick="event.stopPropagation(); remindersPage.deleteReminder(${reminder.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderGridView(reminders) {
        const gridElement = document.getElementById('remindersGrid');
        
        gridElement.innerHTML = reminders.map(reminder => `
            <div class="reminder-card ${reminder.completed ? 'completed' : ''}" 
                 data-id="${reminder.id}"
                 onclick="remindersPage.openReminderDetails(${reminder.id})">
                <div class="reminder-card-header">
                    <div class="reminder-card-icon ${reminder.type}">
                        <i class="fas ${this.getReminderIcon(reminder.type)}"></i>
                    </div>
                    <div class="reminder-card-title">${reminder.title}</div>
                    <div class="reminder-card-time">${reminder.time}</div>
                </div>
                ${reminder.description ? `<div class="reminder-card-description">${reminder.description}</div>` : ''}
                <div class="reminder-card-footer">
                    <div class="reminder-card-date">${this.formatDate(reminder.date)}</div>
                    <div class="reminder-card-status ${reminder.completed ? 'completed' : 'pending'}">
                        ${reminder.completed ? 'Completed' : 'Pending'}
                    </div>
                </div>
            </div>
        `).join('');
    }

    getReminderIcon(type) {
        const icons = {
            medication: 'fa-pills',
            appointment: 'fa-calendar-alt',
            activity: 'fa-walking',
            meal: 'fa-utensils',
            other: 'fa-bell'
        };
        return icons[type] || icons.other;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === tomorrow.toDateString()) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString('en-US', { 
                weekday: 'short', 
                month: 'short', 
                day: 'numeric' 
            });
        }
    }

    updateStats() {
        const totalReminders = this.reminders.length;
        const completedReminders = this.reminders.filter(r => r.completed).length;

        const totalElement = document.getElementById('totalReminders');
        const completedElement = document.getElementById('completedReminders');

        if (totalElement) {
            totalElement.textContent = `${totalReminders} reminder${totalReminders !== 1 ? 's' : ''}`;
        }
        if (completedElement) {
            completedElement.textContent = `${completedReminders} completed`;
        }
    }

    openAddReminderModal() {
        this.editingReminderId = null;
        const modal = document.getElementById('addReminderModal');
        const form = document.getElementById('reminderForm');
        
        // Reset form
        form.reset();
        this.setDefaultFormDate();
        
        // Update modal title
        const title = modal.querySelector('h2');
        title.textContent = 'Add New Reminder';
        
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeAddReminderModal() {
        const modal = document.getElementById('addReminderModal');
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    openReminderDetails(reminderId) {
        const reminder = this.reminders.find(r => r.id === reminderId);
        if (!reminder) return;

        const modal = document.getElementById('reminderDetailsModal');
        const detailsElement = document.getElementById('reminderDetails');
        const titleElement = document.getElementById('detailsTitle');
        const completeBtn = document.getElementById('toggleCompleteBtn');
        const completeText = document.getElementById('completeText');

        // Update modal title
        titleElement.textContent = reminder.title;

        // Update details content
        detailsElement.innerHTML = `
            <div class="detail-item">
                <div class="detail-label">Type</div>
                <div class="detail-value">${this.capitalizeFirstLetter(reminder.type)}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Date & Time</div>
                <div class="detail-value">${this.formatDate(reminder.date)} at ${reminder.time}</div>
            </div>
            ${reminder.description ? `
            <div class="detail-item">
                <div class="detail-label">Description</div>
                <div class="detail-value">${reminder.description}</div>
            </div>
            ` : ''}
            <div class="detail-item">
                <div class="detail-label">Recurring</div>
                <div class="detail-value">${reminder.recurring ? 'Yes, daily' : 'No'}</div>
            </div>
            <div class="detail-item">
                <div class="detail-label">Status</div>
                <div class="detail-value">${reminder.completed ? 'Completed' : 'Pending'}</div>
            </div>
        `;

        // Update complete button
        completeText.textContent = reminder.completed ? 'Mark Incomplete' : 'Mark Complete';
        completeBtn.querySelector('i').className = reminder.completed ? 'fas fa-undo' : 'fas fa-check';

        // Store current reminder ID
        this.editingReminderId = reminderId;

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeReminderDetailsModal() {
        const modal = document.getElementById('reminderDetailsModal');
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
        this.editingReminderId = null;
    }

    closeAllModals() {
        this.closeAddReminderModal();
        this.closeReminderDetailsModal();
    }

    handleFormSubmit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);

        // Create reminder object
        const reminder = {
            id: this.editingReminderId || Date.now(),
            title: data.title,
            type: data.type,
            description: data.description,
            date: data.date,
            time: data.time,
            datetime: new Date(`${data.date}T${data.time}`).toISOString(),
            recurring: data.recurring === 'on',
            completed: false,
            createdAt: new Date().toISOString()
        };

        if (this.editingReminderId) {
            // Update existing reminder
            const index = this.reminders.findIndex(r => r.id === this.editingReminderId);
            if (index !== -1) {
                // Preserve completion status
                reminder.completed = this.reminders[index].completed;
                this.reminders[index] = reminder;
            }
        } else {
            // Add new reminder
            this.reminders.push(reminder);
        }

        // Save to localStorage
        localStorage.setItem('mitram_reminders', JSON.stringify(this.reminders));

        // Refresh display
        this.renderReminders();
        this.updateStats();

        // Close modal
        this.closeAddReminderModal();

        // Show success message
        this.showMessage(
            this.editingReminderId ? 'Reminder updated successfully!' : 'Reminder added successfully!',
            'success'
        );
    }

    toggleReminderComplete(reminderId) {
        const reminder = this.reminders.find(r => r.id === reminderId);
        if (reminder) {
            reminder.completed = !reminder.completed;
            localStorage.setItem('mitram_reminders', JSON.stringify(this.reminders));
            this.renderReminders();
            this.updateStats();

            // If details modal is open, update it
            if (this.editingReminderId === reminderId) {
                this.openReminderDetails(reminderId);
            }
        }
    }

    deleteReminder(reminderId) {
        if (confirm('Are you sure you want to delete this reminder?')) {
            this.reminders = this.reminders.filter(r => r.id !== reminderId);
            localStorage.setItem('mitram_reminders', JSON.stringify(this.reminders));
            this.renderReminders();
            this.updateStats();
            this.closeReminderDetailsModal();
            this.showMessage('Reminder deleted successfully!', 'success');
        }
    }

    capitalizeFirstLetter(string) {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }

    showMessage(message, type = 'info') {
        // Remove existing messages
        const existingMsg = document.querySelector('.reminder-message');
        if (existingMsg) {
            existingMsg.remove();
        }

        // Create new message
        const messageEl = document.createElement('div');
        messageEl.className = `reminder-message reminder-message-${type}`;
        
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

// Global navigation functions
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
    // Clear authentication data
    localStorage.removeItem('mitram_is_authenticated');
    localStorage.removeItem('mitram_user_name');
    
    // Redirect to welcome page
    window.location.href = 'welcome.html';
}

// Modal functions for HTML onclick attributes
function openAddReminderModal() {
    remindersPage.openAddReminderModal();
}

function closeAddReminderModal() {
    remindersPage.closeAddReminderModal();
}

function closeReminderDetailsModal() {
    remindersPage.closeReminderDetailsModal();
}

function deleteReminder() {
    if (remindersPage.editingReminderId) {
        remindersPage.deleteReminder(remindersPage.editingReminderId);
    }
}

function toggleReminderComplete() {
    if (remindersPage.editingReminderId) {
        remindersPage.toggleReminderComplete(remindersPage.editingReminderId);
    }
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
    
    .reminder-message .message-icon {
        font-size: 1.2rem;
    }
    
    .reminder-message .message-content {
        flex: 1;
        font-weight: 500;
    }
    
    .reminder-message .message-close {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 0.5rem;
        border-radius: var(--radius);
        opacity: 0.8;
        transition: var(--transition);
    }
    
    .reminder-message .message-close:hover {
        opacity: 1;
        background: rgba(255, 255, 255, 0.1);
    }
`;
document.head.appendChild(messageStyle);

// Initialize when DOM is loaded
let remindersPage;
document.addEventListener('DOMContentLoaded', () => {
    remindersPage = new RemindersPage();
});

// Export for global access
window.MitramReminders = {
    navigateToDashboard,
    navigateToReminders,
    navigateToEmergency,
    navigateToChatbot,
    navigateToProfile,
    logout
};