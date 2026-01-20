/**
 * Falface Landing Page - Main JavaScript
 * Performance otimizado, sem dependências externas
 */

(function() {
    'use strict';

    // ============================================
    // DATA LAYER - Event Tracking
    // ============================================
    function trackEvent(eventName, eventData) {
        if (typeof window.dataLayer !== 'undefined') {
            window.dataLayer.push({
                event: eventName,
                ...eventData
            });
        }
        
        // Log para debug (remover em produção se necessário)
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            console.log('Event tracked:', eventName, eventData);
        }
    }

    // ============================================
    // HEADER SCROLL EFFECT
    // ============================================
    const header = document.getElementById('header');
    let lastScroll = 0;

    function handleHeaderScroll() {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        lastScroll = currentScroll;
    }

    window.addEventListener('scroll', handleHeaderScroll, { passive: true });
    handleHeaderScroll(); // Initial check

    // ============================================
    // MOBILE MENU TOGGLE
    // ============================================
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', function() {
            const isActive = navMenu.classList.toggle('active');
            menuToggle.classList.toggle('active');
            menuToggle.setAttribute('aria-expanded', isActive);
        });

        // Close menu when clicking on a link
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
                menuToggle.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(event) {
            const isClickInside = navMenu.contains(event.target) || menuToggle.contains(event.target);
            if (!isClickInside && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                menuToggle.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // ============================================
    // SMOOTH SCROLL FOR ANCHOR LINKS
    // ============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#' || href === '#!') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const headerHeight = header ? header.offsetHeight : 0;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ============================================
    // INTERSECTION OBSERVER - REVEAL ANIMATIONS
    // ============================================
    const revealElements = document.querySelectorAll('.reveal');
    
    if (revealElements.length > 0 && 'IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Unobserve after animation to improve performance
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    } else {
        // Fallback: show all elements immediately if IntersectionObserver is not supported
        revealElements.forEach(element => {
            element.classList.add('active');
        });
    }

    // ============================================
    // FAQ ACCORDION
    // ============================================
    const faqList = document.querySelector('.faq-list');
    
    if (faqList) {
        // Use event delegation for stable listeners
        faqList.addEventListener('click', function(e) {
            const question = e.target.closest('.faq-question');
            if (!question) return;
            
            e.preventDefault();
            const faqItem = question.closest('.faq-item');
            const answer = faqItem.querySelector('.faq-answer');
            const isExpanded = question.getAttribute('aria-expanded') === 'true';
            
            // Toggle current item
            if (isExpanded) {
                question.setAttribute('aria-expanded', 'false');
                answer.setAttribute('aria-hidden', 'true');
                faqItem.classList.remove('active');
            } else {
                question.setAttribute('aria-expanded', 'true');
                answer.setAttribute('aria-hidden', 'false');
                faqItem.classList.add('active');
            }
        });

        // Keyboard navigation
        faqList.addEventListener('keydown', function(e) {
            const question = e.target.closest('.faq-question');
            if (!question) return;
            
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                question.click();
            }
        });

        // Initialize aria attributes
        const faqItems = document.querySelectorAll('.faq-item');
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            const answer = item.querySelector('.faq-answer');
            if (question && answer) {
                question.setAttribute('aria-expanded', 'false');
                answer.setAttribute('aria-hidden', 'true');
            }
        });
    }

    // ============================================
    // CONVERSION EVENT TRACKING
    // ============================================
    // Track all CTA clicks
    const ctaButtons = document.querySelectorAll('[data-event]');
    
    ctaButtons.forEach(button => {
        button.addEventListener('click', function() {
            const eventName = this.getAttribute('data-event');
            const buttonText = this.textContent.trim();
            const href = this.getAttribute('href') || '';
            
            trackEvent('cta_click', {
                event_name: eventName,
                button_text: buttonText,
                destination: href,
                timestamp: new Date().toISOString()
            });
        });
    });

    // Track WhatsApp float button specifically
    const whatsappFloat = document.querySelector('.whatsapp-float');
    if (whatsappFloat) {
        whatsappFloat.addEventListener('click', function() {
            trackEvent('whatsapp_float_click', {
                position: 'floating_button',
                timestamp: new Date().toISOString()
            });
        });
    }

    // ============================================
    // PERFORMANCE: LAZY LOADING IMAGES
    // ============================================
    if ('loading' in HTMLImageElement.prototype) {
        // Native lazy loading supported
        const images = document.querySelectorAll('img[loading="lazy"]');
        images.forEach(img => {
            img.src = img.src; // Trigger load
        });
    } else {
        // Fallback: IntersectionObserver for lazy loading
        const lazyImages = document.querySelectorAll('img[loading="lazy"]');
        
        if (lazyImages.length > 0 && 'IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src || img.src;
                        img.classList.remove('lazy');
                        imageObserver.unobserve(img);
                    }
                });
            });

            lazyImages.forEach(img => {
                imageObserver.observe(img);
            });
        }
    }

    // ============================================
    // FORM VALIDATION (if forms are added later)
    // ============================================
    // Placeholder for future form handling

    // ============================================
    // ACCESSIBILITY: SKIP TO CONTENT
    // ============================================
    // Add skip to content link if needed
    const skipLink = document.createElement('a');
    skipLink.href = '#hero';
    skipLink.className = 'skip-to-content';
    skipLink.textContent = 'Pular para o conteúdo';
    skipLink.style.cssText = 'position: absolute; left: -9999px; z-index: 9999; padding: 1rem; background: var(--color-navy); color: white;';
    skipLink.addEventListener('focus', function() {
        this.style.left = '1rem';
        this.style.top = '1rem';
    });
    skipLink.addEventListener('blur', function() {
        this.style.left = '-9999px';
    });
    document.body.insertBefore(skipLink, document.body.firstChild);

    // ============================================
    // INITIALIZATION COMPLETE
    // ============================================
    // Track page view
    trackEvent('page_view', {
        page: window.location.pathname,
        timestamp: new Date().toISOString()
    });

    // Log initialization
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        console.log('Falface Landing Page initialized successfully');
    }
})();

