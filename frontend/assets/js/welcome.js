// Welcome Page JavaScript - Fresh Start

class WelcomePage {
    constructor() {
        this.init();
    }

    init() {
        console.log('Mitram Welcome Page Initialized');
        this.setupEventListeners();
        this.setupAnimations();
        this.handleNavbarScroll();
    }

    setupEventListeners() {
        // Mobile menu toggle
        const mobileToggle = document.querySelector('.mobile-toggle');
        const navLinks = document.querySelector('.nav-links');
        
        if (mobileToggle) {
            mobileToggle.addEventListener('click', () => {
                navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
            });
        }

        // Smooth scroll for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Navbar scroll effect
        window.addEventListener('scroll', () => {
            this.handleNavbarScroll();
        });

        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.nav-container')) {
                const navLinks = document.querySelector('.nav-links');
                if (window.innerWidth <= 768) {
                    navLinks.style.display = 'none';
                }
            }
        });
    }

    handleNavbarScroll() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    }

    setupAnimations() {
        // Initialize counter animations when in viewport
        this.initializeCounters();
        
        // Add random delays to floating cards
        const floatingCards = document.querySelectorAll('.floating-card');
        floatingCards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.5}s`;
        });

        // Add interaction to avatars
        this.setupAvatarInteractions();
    }

    setupAvatarInteractions() {
        const avatars = document.querySelectorAll('.avatar');
        
        avatars.forEach(avatar => {
            avatar.addEventListener('mouseenter', () => {
                avatar.style.transform = 'scale(1.1)';
                this.createBubble(avatar);
            });
            
            avatar.addEventListener('mouseleave', () => {
                avatar.style.transform = 'scale(1)';
            });
        });
    }

    createBubble(avatar) {
        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble';
        bubble.textContent = this.getRandomGreeting();
        bubble.style.cssText = `
            position: absolute;
            background: white;
            color: #333;
            padding: 0.5rem 1rem;
            border-radius: 20px;
            font-size: 0.8rem;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            z-index: 100;
            white-space: nowrap;
            top: -40px;
            left: 50%;
            transform: translateX(-50%);
            animation: bubblePop 0.3s ease;
        `;
        
        avatar.appendChild(bubble);
        
        setTimeout(() => {
            bubble.remove();
        }, 2000);
    }

    getRandomGreeting() {
        const greetings = [
            "Hello! 👋",
            "Welcome! 🌟",
            "So happy! 😊",
            "Love Mitram! 💙",
            "Best companion! 🎉"
        ];
        return greetings[Math.floor(Math.random() * greetings.length)];
    }

    initializeCounters() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        document.querySelectorAll('.stat-number').forEach(counter => {
            observer.observe(counter);
        });
    }

    animateCounter(element) {
        const target = parseInt(element.textContent);
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;

        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                element.textContent = target + '+';
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current) + '+';
            }
        }, 16);
    }
}

// Global navigation functions
function navigateToAuth() {
    window.location.href = 'auth.html';
}

function scrollToFeatures() {
    document.getElementById('features').scrollIntoView({
        behavior: 'smooth'
    });
}

// Add bubble animation
const bubbleStyle = document.createElement('style');
bubbleStyle.textContent = `
    @keyframes bubblePop {
        0% { transform: translateX(-50%) scale(0); opacity: 0; }
        70% { transform: translateX(-50%) scale(1.1); opacity: 1; }
        100% { transform: translateX(-50%) scale(1); opacity: 1; }
    }
    
    .chat-bubble::after {
        content: '';
        position: absolute;
        bottom: -8px;
        left: 50%;
        transform: translateX(-50%);
        border: 8px solid transparent;
        border-top-color: white;
    }
`;
document.head.appendChild(bubbleStyle);

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WelcomePage();
});

// Export for global access
window.MitramWelcome = {
    navigateToAuth,
    scrollToFeatures
};                                      