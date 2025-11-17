
(() => {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('header');
    const navLinks = Array.from(document.querySelectorAll('header nav a'));
    const sections = Array.from(document.querySelectorAll('section[id], main section[id]'));
    const exploreBtn = document.querySelector('.hero .btn, .hero .explore-btn');
    const SCROLL_OFFSET = 90; // header height approx for offset calculations


    window.addEventListener("scroll", () => {
    const hero = document.querySelector(".hero");
    let offset = window.pageYOffset * 0.5;
    hero.style.backgroundPositionY = offset + "px";
});


   
    function smoothScrollTo(targetY, duration = 550) {
      const startY = window.scrollY || window.pageYOffset;
      const distance = targetY - startY;
      let startTime = null;

      function easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }

      function animate(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeInOutCubic(progress);
        window.scrollTo(0, startY + distance * eased);
        if (progress < 1) requestAnimationFrame(animate);
      }
      requestAnimationFrame(animate);
    }

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const id = href.slice(1);
        const target = document.getElementById(id);
        if (target) {
          const rect = target.getBoundingClientRect();
          const targetY = rect.top + window.scrollY - SCROLL_OFFSET + 6;
          smoothScrollTo(targetY);
        }
      });
    });

    if (exploreBtn) {
      exploreBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const about = document.querySelector('#about, section#about');
        if (about) {
          const y = about.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET + 6;
          smoothScrollTo(y);
        }
      });
    }

    function updateHeaderOnScroll() {
      if (!header) return;
      const threshold = 30;
      if (window.scrollY > threshold) {
        header.classList.add('header-scrolled');
      } else {
        header.classList.remove('header-scrolled');
      }
    }
    updateHeaderOnScroll();
    window.addEventListener('scroll', throttle(updateHeaderOnScroll, 100));

   
    function updateActiveNav() {
      const viewportTop = window.scrollY + SCROLL_OFFSET + 10;
      let currentId = null;
      for (let i = 0; i < sections.length; i++) {
        const sec = sections[i];
        const top = sec.offsetTop;
        const bottom = top + sec.offsetHeight;
        if (viewportTop >= top && viewportTop < bottom) {
          currentId = sec.id;
          break;
        }
      }
      navLinks.forEach((a) => {
        const href = a.getAttribute('href') || '';
        if (href === `#${currentId}`) {
          a.classList.add('active');
        } else {
          a.classList.remove('active');
        }
      });
    }
    updateActiveNav();
    window.addEventListener('scroll', throttle(updateActiveNav, 120));

  
    let backToTop = document.querySelector('.back-to-top');
    if (!backToTop) {
      backToTop = document.createElement('button');
      backToTop.className = 'back-to-top';
      backToTop.setAttribute('aria-label', 'Back to top');
      backToTop.innerHTML = '↑';
      document.body.appendChild(backToTop);

      // Basic styles injected (if site css lacks it)
      const style = document.createElement('style');
      style.textContent = `
        .back-to-top{
          position:fixed;
          right:20px;
          bottom:30px;
          width:48px;
          height:48px;
          border-radius:50%;
          border:none;
          background:#a00032;
          color:#fff;
          font-weight:700;
          cursor:pointer;
          display:flex;
          align-items:center;
          justify-content:center;
          box-shadow:0 6px 18px rgba(0,0,0,0.18);
          opacity:0;
          transform:translateY(10px);
          transition:opacity .28s ease, transform .28s ease;
          z-index:9999;
        }
        .back-to-top.visible{ opacity:1; transform:translateY(0); }
      `;
      document.head.appendChild(style);
    }

    function updateBackToTop() {
      if (window.scrollY > 400) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }
    backToTop.addEventListener('click', () => smoothScrollTo(0, 600));
    updateBackToTop();
    window.addEventListener('scroll', throttle(updateBackToTop, 120));

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.12
    });

  
    const revealCandidates = document.querySelectorAll('.section, .service-box, .grid > div, .title, .subtitle, #about .video, .service-card, .story-collage, .gallery img');
    revealCandidates.forEach(el => {
      el.classList.add('reveal'); // ensures baseline class present
      revealObserver.observe(el);
    });

  
    function createLightbox() {
      const lb = document.createElement('div');
      lb.className = 'simple-lightbox';
      lb.innerHTML = `
        <div class="lb-backdrop" style="position:fixed;inset:0;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;z-index:10000;padding:20px;">
          <button class="lb-close" style="position:absolute;right:20px;top:20px;background:transparent;border:none;color:#fff;font-size:28px;cursor:pointer;">×</button>
          <img class="lb-img" src="" alt="" style="max-width:100%;max-height:90vh;border-radius:8px;box-shadow:0 8px 30px rgba(0,0,0,.5)"/>
        </div>`;
      lb.style.display = 'none';
      document.body.appendChild(lb);

      lb.querySelector('.lb-close').addEventListener('click', () => { lb.style.display = 'none'; });
      lb.addEventListener('click', (e) => {
        if (e.target === lb) lb.style.display = 'none';
      });
      return lb;
    }
    const lightbox = createLightbox();

    document.querySelectorAll('.gallery img, .gallery-item, .service-box img').forEach(img => {
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', () => {
        const lbImg = lightbox.querySelector('.lb-img');
        lbImg.src = img.src || img.dataset.src || img.getAttribute('data-large') || '';
        lightbox.style.display = 'block';
      });
    });

    document.querySelectorAll('[data-video-toggle]').forEach(container => {
      const video = container.querySelector('video');
      if (!video) return;
      // create mute/unmute button
      const btn = document.createElement('button');
      btn.className = 'video-toggle';
      btn.type = 'button';
      btn.textContent = video.muted ? '🔇' : '🔊';
      btn.setAttribute('aria-label', 'Toggle sound');
      Object.assign(btn.style, {
        position: 'absolute',
        right: '12px',
        top: '12px',
        padding: '8px 10px',
        borderRadius: '28px',
        border: 'none',
        background: 'rgba(0,0,0,0.4)',
        color: '#fff',
        cursor: 'pointer',
        zIndex: 5
      });
      container.style.position = 'relative';
      container.appendChild(btn);
      btn.addEventListener('click', () => {
        video.muted = !video.muted;
        btn.textContent = video.muted ? '🔇' : '🔊';
      });
    });

    document.querySelectorAll('form').forEach(form => {
      form.addEventListener('submit', (e) => {
        const required = form.querySelectorAll('[required]');
        let valid = true;
        required.forEach(input => {
          if (!input.value.trim()) {
            input.classList.add('invalid');
            valid = false;
          } else {
            input.classList.remove('invalid');
          }
        });
        if (!valid) {
          e.preventDefault();
          const first = form.querySelector('.invalid');
          if (first) first.focus();
        }
      });
    });

 
    function throttle(fn, wait = 100) {
      let last = 0;
      let timeout = null;
      return function (...args) {
        const now = Date.now();
        const remaining = wait - (now - last);
        if (remaining <= 0) {
          if (timeout) {
            clearTimeout(timeout);
            timeout = null;
          }
          last = now;
          fn.apply(this, args);
        } else if (!timeout) {
          timeout = setTimeout(() => {
            last = Date.now();
            timeout = null;
            fn.apply(this, args);
          }, remaining);
        }
      };
    }

    document.addEventListener('click', (e) => {
      // If you later implement a mobile menu with .mobile-nav and .nav-open on body,
      // this will close it when clicking outside.
      const mobileOpen = document.body.classList.contains('nav-open');
      if (mobileOpen) {
        const menu = document.querySelector('.mobile-nav, header nav');
        if (menu && !menu.contains(e.target)) {
          document.body.classList.remove('nav-open');
        }
      }
    });
  }); // DOMContentLoaded
})();
// Testimonial Slider JavaScript

let currentIndex = 0;
const slides = document.querySelectorAll(".testimonial-slide");
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");

// Function to show specific slide
function showSlide(index) {
    slides.forEach(slide => slide.classList.remove("active"));
    slides[index].classList.add("active");
}

// Next Button
nextBtn.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % slides.length;
    showSlide(currentIndex);
});

// Previous Button
prevBtn.addEventListener("click", () => {
    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    showSlide(currentIndex);
});
function logoutUser() {
        // Clear stored auth info if any (localStorage/sessionStorage)
        localStorage.removeItem('authToken'); // Example for frontend simulation
        alert('You have successfully logged out!');
        window.location.href = 'logout.html'; // Redirect to logout page
    }

// Optional Auto Slide (turn ON if needed)
// setInterval(() => {
//     currentIndex = (currentIndex + 1) % slides.length;
//     showSlide(currentIndex);
// }, 4000);
// Initial display
showSlide(currentIndex);
