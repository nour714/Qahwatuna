document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Global Setup (Lenis & GSAP) ---
    const lenis = new Lenis({
        duration: 1.4,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    gsap.registerPlugin(ScrollTrigger);

    // --- 2. Custom Cursor Enhancement ---
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');

    window.addEventListener('mousemove', (e) => {
        const { clientX: x, clientY: y } = e;
        
        gsap.to(cursorDot, { x, y, duration: 0.1 });
        gsap.to(cursorOutline, { x: x - 17.5, y: y - 17.5, duration: 0.5, ease: "expo.out" });
    });

    // --- 3. Magnetic Elements Logic ---
    const magneticElements = document.querySelectorAll('.magnetic');
    magneticElements.forEach(el => {
        el.addEventListener('mousemove', function(e) {
            const bound = this.getBoundingClientRect();
            const x = e.clientX - bound.left - bound.width / 2;
            const y = e.clientY - bound.top - bound.height / 2;
            
            gsap.to(this, {
                x: x * 0.3,
                y: y * 0.3,
                duration: 0.8,
                ease: "power2.out"
            });
        });
        
        el.addEventListener('mouseleave', function() {
            gsap.to(this, {
                x: 0,
                y: 0,
                duration: 0.8,
                ease: "elastic.out(1, 0.3)"
            });
        });
    });

    // --- 4. 3D Tilt Card Effect ---
    const cards = document.querySelectorAll('.card-3d');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = -(x - centerX) / 10;
            
            gsap.to(card, {
                rotateX: rotateX,
                rotateY: rotateY,
                duration: 0.5,
                ease: "power2.out",
                perspective: 1000
            });
        });
        
        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotateX: 0,
                rotateY: 0,
                duration: 0.5,
                ease: "power2.out"
            });
        });
    });

    // --- 5. Navigation Logic ---
    const header = document.querySelector('.header');
    const backToTop = document.getElementById('backToTop');

    window.addEventListener('scroll', () => {
        const scrollPos = window.scrollY;

        if (scrollPos > 80) {
            header.classList.add('scrolled');
            gsap.to(backToTop, { opacity: 1, pointerEvents: 'auto', y: 0, duration: 0.4 });
        } else {
            header.classList.remove('scrolled');
            gsap.to(backToTop, { opacity: 0, pointerEvents: 'none', y: 20, duration: 0.4 });
        }

        // Active Link Tracking
        const sections = document.querySelectorAll('section');
        const navLinks = document.querySelectorAll('.nav-link');
        
        sections.forEach(sec => {
            const top = sec.offsetTop - 150;
            const height = sec.offsetHeight;
            const id = sec.getAttribute('id');

            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach(link => {
                    link.classList.remove('active-link');
                    if (link.getAttribute('href') === '#' + id) {
                        link.classList.add('active-link');
                    }
                });
            }
        });
    });

    // --- Navigation Indicator Logic ---
    const navItems = document.querySelectorAll('.nav-link');
    const indicator = document.querySelector('.nav-indicator');
    const navWrap = document.querySelector('.nav-links');

    function updateIndicator(target) {
        if (!target || !indicator || !navWrap) return;
        const rect = target.getBoundingClientRect();
        const navRect = navWrap.getBoundingClientRect();
        
        gsap.to(indicator, {
            left: rect.left - navRect.left,
            width: rect.width,
            opacity: 1,
            duration: 0.5,
            ease: "power3.out"
        });
    }

    navItems.forEach(link => {
        link.addEventListener('mouseenter', (e) => updateIndicator(e.target));
    });

    navWrap.addEventListener('mouseleave', () => {
        const activeLink = document.querySelector('.nav-link.active-link');
        if (activeLink) {
            updateIndicator(activeLink);
        } else {
            gsap.to(indicator, { opacity: 0, duration: 0.3 });
        }
    });

    // Initial position after header animation
    setTimeout(() => {
        const firstActive = document.querySelector('.nav-link.active-link') || navItems[0];
        if (firstActive) updateIndicator(firstActive);
    }, 2500);

    window.addEventListener('resize', () => {
        const currentActive = document.querySelector('.nav-link.active-link') || navItems[0];
        if (currentActive) updateIndicator(currentActive);
    });

    backToTop.addEventListener('click', () => {
        lenis.scrollTo(0, { duration: 1.5 });
    });

    // --- 6. Preloader & Initial Timeline ---
    window.addEventListener('load', () => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

        tl.to('.preloader', {
            y: "-100%",
            duration: 1.5,
            delay: 1.5
        })
        .from('.header', {
            y: -100,
            opacity: 0,
            duration: 1.2
        }, "-=0.8")
        .from('.hero h1', {
            y: 100,
            opacity: 0,
            duration: 1.5
        }, "-=1")
        .from('.hero p', {
            y: 50,
            opacity: 0,
            duration: 1.2
        }, "-=1.2")
        .from('.hero-btns .btn', {
            y: 30,
            opacity: 0,
            stagger: 0.2,
            duration: 1,
            onComplete: startTyping
        }, "-=1")
        .add(() => {
            document.body.classList.remove('loading');
        }, "-=1.5");
    });

    // --- 7. Typing Effect ---
    function startTyping() {
        const typingTextElement = document.getElementById('typing-text');
        if (!typingTextElement) return;

        const words = ['Specialty Beans', 'Artisanal Roasts', 'Coffee Culture', 'Pure Essence'];
        let wordIndex = 0;
        let charIndex = 0;
        let isDeleting = false;

        function type() {
            const currentWord = words[wordIndex];
            const displayWord = isDeleting 
                ? currentWord.substring(0, charIndex--) 
                : currentWord.substring(0, charIndex++);

            typingTextElement.textContent = displayWord;

            let typeSpeed = isDeleting ? 50 : 100;

            if (!isDeleting && charIndex === currentWord.length + 1) {
                isDeleting = true;
                typeSpeed = 2500;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                typeSpeed = 500;
            }

            setTimeout(type, typeSpeed);
        }
        type();
    }

    // --- 8. Advanced Scroll Reveals ---
    
    // Left & Right Reveals
    gsap.utils.toArray('.reveal-left').forEach(el => {
        gsap.from(el, {
            scrollTrigger: { trigger: el, start: "top 85%" },
            x: -100,
            opacity: 0,
            duration: 1.5,
            ease: "expo.out"
        });
    });

    gsap.utils.toArray('.reveal-right').forEach(el => {
        gsap.from(el, {
            scrollTrigger: { trigger: el, start: "top 85%" },
            x: 100,
            opacity: 0,
            duration: 1.5,
            ease: "expo.out"
        });
    });

    // Mosaic Gallery Reveal
    gsap.from('.gallery-item', {
        scrollTrigger: {
            trigger: '.gallery-mosaic',
            start: "top 80%"
        },
        y: 80,
        opacity: 0,
        stagger: 0.15,
        duration: 1.2,
        ease: "power3.out"
    });

    // Menu Item Entrance
    gsap.from('.menu-item', {
        scrollTrigger: {
            trigger: '.menu-grid',
            start: "top 80%"
        },
        y: 60,
        scale: 0.9,
        opacity: 0,
        stagger: 0.1,
        duration: 1,
        ease: "back.out(1.7)"
    });

    // Feature Cards
    gsap.from('.feature-card', {
        scrollTrigger: {
            trigger: '.about-features',
            start: "top 90%"
        },
        y: 40,
        opacity: 0,
        stagger: 0.2,
        duration: 1,
        ease: "power2.out"
    });

    // --- 9. Menu Filter Logic ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-item');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            gsap.to('.menu-grid', {
                opacity: 0,
                y: 10,
                duration: 0.3,
                onComplete: () => {
                    menuItems.forEach(item => {
                        const category = item.getAttribute('data-category');
                        if (filterValue === 'all' || filterValue === category) {
                            item.style.display = 'block';
                        } else {
                            item.style.display = 'none';
                        }
                    });
                    gsap.to('.menu-grid', { opacity: 1, y: 0, duration: 0.5 });
                    ScrollTrigger.refresh();
                }
            });
        });
    });
});
