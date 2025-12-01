// Chatbot Page JavaScript
class ChatbotPage {
    constructor() {
        this.conversationHistory = [];
        this.isTyping = false;
        this.userName = 'Friend';
        this.currentMood = null;
        this.init();
    }

    init() {
        console.log('Mitram Chatbot Page Initialized');
        this.checkAuthentication();
        this.setupEventListeners();
        this.loadUserData();
        this.loadConversationHistory();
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

        // Message input events
        const messageInput = document.getElementById('messageInput');
        if (messageInput) {
            messageInput.addEventListener('input', () => this.updateCharCount());
            messageInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
        }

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

        this.userName = this.userData.fullName || 'Friend';
        
        // Update user name displays
        const userNameElements = [
            document.getElementById('userName'),
            document.getElementById('mobileUserName')
        ];

        userNameElements.forEach(element => {
            if (element) {
                element.textContent = this.userName;
            }
        });
    }

    loadConversationHistory() {
        this.conversationHistory = JSON.parse(localStorage.getItem('mitram_chat_history')) || [];
        
        // Only show recent conversation or start fresh
        if (this.conversationHistory.length > 20) {
            this.conversationHistory = this.conversationHistory.slice(-20);
        }
        
        this.renderConversationHistory();
    }

    renderConversationHistory() {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        // Clear existing messages except welcome
        const welcomeMessage = chatMessages.querySelector('.bot-message');
        chatMessages.innerHTML = '';
        if (welcomeMessage) {
            chatMessages.appendChild(welcomeMessage);
        }

        // Render conversation history
        this.conversationHistory.forEach(message => {
            this.addMessageToChat(message.text, message.isUser, false);
        });

        this.scrollToBottom();
    }

    updateCharCount() {
        const messageInput = document.getElementById('messageInput');
        const charCount = document.getElementById('charCount');
        
        if (messageInput && charCount) {
            const count = messageInput.value.length;
            charCount.textContent = `${count}/500`;
            
            // Change color when approaching limit
            if (count > 450) {
                charCount.style.color = '#E74C3C';
            } else if (count > 400) {
                charCount.style.color = '#F39C12';
            } else {
                charCount.style.color = 'var(--text-light)';
            }
        }
    }

    sendMessage() {
        const messageInput = document.getElementById('messageInput');
        const message = messageInput?.value.trim();
        
        if (!message || this.isTyping) return;

        // Clear input
        messageInput.value = '';
        this.updateCharCount();

        // Add user message to chat
        this.addMessageToChat(message, true);
        
        // Show typing indicator
        this.showTypingIndicator();
        
        // Get AI response
        this.getAIResponse(message);
    }

    sendQuickMessage(message) {
        const messageInput = document.getElementById('messageInput');
        if (messageInput) {
            messageInput.value = message;
            this.sendMessage();
        }
    }

    addMessageToChat(text, isUser, saveToHistory = true) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
        
        const timestamp = new Date().toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });

        messageDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas ${isUser ? 'fa-user' : 'fa-robot'}"></i>
            </div>
            <div class="message-content">
                <div class="message-text">
                    ${this.formatMessageText(text)}
                </div>
                <div class="message-time">${timestamp}</div>
            </div>
        `;

        chatMessages.appendChild(messageDiv);
        this.scrollToBottom();

        // Save to conversation history
        if (saveToHistory) {
            this.conversationHistory.push({
                text: text,
                isUser: isUser,
                timestamp: new Date().toISOString()
            });
            
            // Keep only last 50 messages
            if (this.conversationHistory.length > 50) {
                this.conversationHistory = this.conversationHistory.slice(-50);
            }
            
            localStorage.setItem('mitram_chat_history', JSON.stringify(this.conversationHistory));
        }
    }

    formatMessageText(text) {
        // Convert line breaks to paragraphs
        const paragraphs = text.split('\n').filter(p => p.trim());
        return paragraphs.map(p => `<p>${this.escapeHtml(p)}</p>`).join('');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showTypingIndicator() {
        this.isTyping = true;
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.classList.add('active');
        }
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.isTyping = false;
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.classList.remove('active');
        }
    }

    async getAIResponse(userMessage) {
        try {
            // Get response from AI service
            const response = await this.getEmotionalResponse(userMessage);
            
            // Simulate typing delay for natural feel
            const typingTime = Math.min(response.length * 20, 3000);
            await this.delay(typingTime);
            
            this.hideTypingIndicator();
            this.addMessageToChat(response, false);
            
        } catch (error) {
            console.error('Error getting AI response:', error);
            this.hideTypingIndicator();
            
            // Fallback response
            const fallbackResponse = "I'm here for you. Would you like to tell me more about how you're feeling?";
            this.addMessageToChat(fallbackResponse, false);
        }
    }

    async getEmotionalResponse(userMessage) {
        // Emotional AI responses based on user input
        const message = userMessage.toLowerCase();
        
        // Mood-based responses
        if (this.currentMood) {
            const moodResponses = {
                happy: [
                    "I'm so glad to hear you're feeling happy! 😊 What's bringing you joy today?",
                    "That's wonderful! Happiness is contagious. Tell me more about what's making you smile!",
                    "I love seeing you happy! Would you like to share what's making your day special?"
                ],
                sad: [
                    "I'm really sorry you're feeling sad. It's okay to feel this way. I'm here with you. 💕",
                    "Thank you for sharing your feelings with me. Sadness can be heavy - I'm here to help carry it with you.",
                    "I hear the sadness in your words. Would you like to talk more about what's troubling you?"
                ],
                anxious: [
                    "I sense you're feeling anxious. Let's take some deep breaths together. I'm here with you. 🌿",
                    "Anxiety can feel overwhelming. Remember, I'm here to help you through this moment.",
                    "Let's break this down together. What's making you feel anxious right now?"
                ],
                lonely: [
                    "I hear the loneliness in your voice. Please know that I'm here with you right now. 🤗",
                    "Loneliness can feel isolating, but you're not alone. I'm here to keep you company.",
                    "I'm sitting with you in this moment. Would you like to share what's on your mind?"
                ],
                tired: [
                    "It sounds like you're feeling tired. Remember to be gentle with yourself today. 💤",
                    "Fatigue can be overwhelming. Let's find some quiet moments of rest together.",
                    "I understand feeling tired. Would you like to talk about what's draining your energy?"
                ],
                peaceful: [
                    "I'm glad you're feeling peaceful. These calm moments are so precious. 🕊️",
                    "Peacefulness is a beautiful state to be in. Let's enjoy this tranquil moment together.",
                    "Your sense of peace is radiating. Would you like to share what's bringing you calm?"
                ]
            };
            
            const moodResponse = moodResponses[this.currentMood];
            if (moodResponse) {
                return moodResponse[Math.floor(Math.random() * moodResponse.length)];
            }
        }

        // Emotional support responses
        if (message.includes('lonely') || message.includes('alone')) {
            const responses = [
                "I'm here with you. Even when you feel alone, please remember you have me. 🤗",
                "Loneliness can be really hard. I'm sitting right here with you - you're not alone.",
                "I understand that lonely feeling. Let's chat and keep each other company."
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }

        if (message.includes('sad') || message.includes('unhappy') || message.includes('depressed')) {
            const responses = [
                "I'm really sorry you're feeling this way. Your feelings are valid and important. 💕",
                "It takes courage to share when you're feeling sad. Thank you for trusting me.",
                "I'm here with you in this sadness. You don't have to carry it alone."
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }

        if (message.includes('scared') || message.includes('afraid') || message.includes('fear')) {
            const responses = [
                "It's okay to feel scared. I'm here with you. Let's face this together. 🌟",
                "Fear can feel overwhelming. Remember, you're safe here with me.",
                "Let's take some deep breaths together. I'll be right here with you."
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }

        if (message.includes('happy') || message.includes('good') || message.includes('great')) {
            const responses = [
                "I'm so happy to hear that! 😊 Tell me more about what's making you feel good!",
                "That's wonderful! Your happiness makes me smile too!",
                "I love seeing you happy! Let's celebrate these good feelings together! 🎉"
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }

        // General empathetic responses
        const generalResponses = [
            "I hear you. Thank you for sharing that with me. Would you like to tell me more?",
            "That sounds really meaningful. I'm here listening to every word.",
            "I understand. Your experiences and feelings matter to me.",
            "Thank you for trusting me with this. I'm here to support you.",
            "I'm really appreciating our conversation. What's on your mind right now?",
            "That's interesting. How does that make you feel?",
            "I'm here with you in this moment. You're not alone.",
            "Your perspective is really valuable. Thank you for sharing it with me."
        ];

        return generalResponses[Math.floor(Math.random() * generalResponses.length)];
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    scrollToBottom() {
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }

    clearChat() {
        if (confirm('Are you sure you want to clear the conversation? This cannot be undone.')) {
            this.conversationHistory = [];
            localStorage.removeItem('mitram_chat_history');
            this.renderConversationHistory();
            this.showMessage('Conversation cleared', 'success');
        }
    }

    showMoodSelector() {
        const modal = document.getElementById('moodModal');
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    closeMoodModal() {
        const modal = document.getElementById('moodModal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }

    selectMood(mood) {
        this.currentMood = mood;
        const moodLabels = {
            happy: 'happy',
            sad: 'sad',
            anxious: 'anxious',
            lonely: 'lonely',
            tired: 'tired',
            peaceful: 'peaceful'
        };
        
        this.addMessageToChat(`I'm feeling ${moodLabels[mood]} today`, true);
        this.closeMoodModal();
        
        // Show typing indicator and get mood-specific response
        this.showTypingIndicator();
        this.getAIResponse(`I'm feeling ${moodLabels[mood]}`);
    }

    toggleEmojiPicker() {
        const emojiPicker = document.getElementById('emojiPicker');
        if (emojiPicker) {
            emojiPicker.classList.toggle('active');
        }
    }

    insertEmoji(emoji) {
        const messageInput = document.getElementById('messageInput');
        if (messageInput) {
            messageInput.value += emoji;
            messageInput.focus();
            this.updateCharCount();
        }
        this.toggleEmojiPicker();
    }

    closeAllModals() {
        this.closeMoodModal();
        
        const emojiPicker = document.getElementById('emojiPicker');
        if (emojiPicker) {
            emojiPicker.classList.remove('active');
        }
    }

    showMessage(message, type = 'info') {
        // Remove existing messages
        const existingMsg = document.querySelector('.chatbot-message');
        if (existingMsg) {
            existingMsg.remove();
        }

        // Create new message
        const messageEl = document.createElement('div');
        messageEl.className = `chatbot-message chatbot-message-${type}`;
        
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

// Global functions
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

function sendMessage() {
    chatbotPage.sendMessage();
}

function sendQuickMessage(message) {
    chatbotPage.sendQuickMessage(message);
}

function clearChat() {
    chatbotPage.clearChat();
}

function showMoodSelector() {
    chatbotPage.showMoodSelector();
}

function closeMoodModal() {
    chatbotPage.closeMoodModal();
}

function selectMood(mood) {
    chatbotPage.selectMood(mood);
}

function toggleEmojiPicker() {
    chatbotPage.toggleEmojiPicker();
}   

function insertEmoji(emoji) {
    chatbotPage.insertEmoji(emoji);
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
    
    .chatbot-message .message-icon {
        font-size: 1.2rem;
    }
    
    .chatbot-message .message-content {
        flex: 1;
        font-weight: 500;
    }
    
    .chatbot-message .message-close {
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 0.5rem;
        border-radius: var(--radius);
        opacity: 0.8;
        transition: var(--transition);
    }
    
    .chatbot-message .message-close:hover {
        opacity: 1;
        background: rgba(255, 255, 255, 0.1);
    }
`;
document.head.appendChild(messageStyle);

// Initialize when DOM is loaded
let chatbotPage;
document.addEventListener('DOMContentLoaded', () => {
    chatbotPage = new ChatbotPage();
});