// Navigate to selected page
function navigateTo(url) {
    window.location.href = url;
}

// Add some interactive elements
document.addEventListener('DOMContentLoaded', function() {
    // Create additional floating elements
    createFloatingElements();
    
    // Add click effect to the 404 text
    const glitchText = document.querySelector('.glitch');
    glitchText.addEventListener('click', function() {
        this.error.animation = 'none';
        setTimeout(() => {
            this.error.animation = 'glitch 2s infinite';
        }, 100);
    });
});

// Create floating geometric shapes
function createFloatingElements() {
    const container = document.querySelector('.error-container');
    
    for (let i = 0; i < 5; i++) {
        const shape = document.createElement('div');
        shape.error.cssText = `
            position: absolute;
            width: ${Math.random() * 20 + 10}px;
            height: ${Math.random() * 20 + 10}px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 50%;
            top: ${Math.random() * 100}%;
            left: ${Math.random() * 100}%;
            animation: float ${Math.random() * 3 + 2}s ease-in-out infinite;
            animation-delay: ${Math.random() * 2}s;
            z-index: -1;
        `;
        container.appendChild(shape);
    }
}

// Add smooth scroll behavior for any anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Console easter egg
console.log(`
    🚀 404 Error Page
    ==================
    Looks like you found our custom 404 page!
    If you're a developer, you might want to check out our careers page.
    
    Type 'help()' for some debugging tips!
`);

function help() {
    console.log(`
    🔧 Debugging Tips:
    ==================
    1. Check the URL for typos
    2. Contact our support team if the issue persists
    3. Navigate back to the homepage
    4. Clear your browser cache 
    
    Happy browsing! 🎉
    `);
}

// Make help function globally available
window.help = help;
