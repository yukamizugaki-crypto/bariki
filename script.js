document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================================================
  // NAVIGATION & HAMBURGER MENU
  // ==========================================================================
  const header = document.getElementById('header');
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');
  const navLinks = nav.querySelectorAll('a');

  // Toggle Hamburger & Menu Drawer
  hamburger.addEventListener('click', () => {
    const isExpanded = hamburger.getAttribute('aria-expanded') === 'true';
    hamburger.setAttribute('aria-expanded', !isExpanded);
    nav.classList.toggle('header__nav--active');
  });

  // Close Menu Drawer when clicking nav links
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.setAttribute('aria-expanded', 'false');
      nav.classList.remove('header__nav--active');
    });
  });

  // Change Header Style on Scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
  });


  // ==========================================================================
  // SCROLL REVEAL ANIMATION (Intersection Observer)
  // ==========================================================================
  const revealElements = document.querySelectorAll('.reveal');
  
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target); // Trigger only once
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));


  // ==========================================================================
  // GALLERY CAROUSEL
  // ==========================================================================
  const track = document.getElementById('galleryTrack');
  const slides = Array.from(track.children);
  const prevBtn = document.getElementById('galleryPrev');
  const nextBtn = document.getElementById('galleryNext');
  const dotsContainer = document.getElementById('galleryDots');
  
  let currentIndex = 0;
  let slidesPerPage = getSlidesPerPage();

  // Get current number of slides shown per page
  function getSlidesPerPage() {
    const width = window.innerWidth;
    if (width > 1024) return 3;
    if (width > 768) return 2;
    return 1;
  }

  // Create Pagination Dots dynamically
  function setupDots() {
    dotsContainer.innerHTML = '';
    const totalDots = slides.length - getSlidesPerPage() + 1;
    
    // Safety check if totalDots is less than 1
    const dotsCount = Math.max(1, totalDots);
    
    for (let i = 0; i < dotsCount; i++) {
      const dot = document.createElement('button');
      dot.classList.add('gallery__dot');
      dot.setAttribute('aria-label', `スライド ${i + 1} を表示`);
      if (i === currentIndex) dot.classList.add('gallery__dot--active');
      
      dot.addEventListener('click', () => {
        moveToSlide(i);
      });
      dotsContainer.appendChild(dot);
    }
  }

  // Update Dots active state
  function updateDots() {
    const dots = Array.from(dotsContainer.children);
    dots.forEach((dot, index) => {
      if (index === currentIndex) {
        dot.classList.add('gallery__dot--active');
      } else {
        dot.classList.remove('gallery__dot--active');
      }
    });
  }

  // Slide to target index
  function moveToSlide(index) {
    const maxIndex = slides.length - slidesPerPage;
    // Bound the index
    currentIndex = Math.max(0, Math.min(index, maxIndex));
    
    // Calculate slide percentage width including margins
    // Note: CSS uses: flex: 0 0 calc(33.333% - 20px) and margin: 0 10px;
    // That means one slide takes 100% / slidesPerPage.
    const slidePercentage = 100 / slidesPerPage;
    const offset = -(currentIndex * slidePercentage);
    
    track.style.transform = `translateX(${offset}%)`;
    updateDots();
    updateButtons();
  }

  // Disable buttons at boundaries
  function updateButtons() {
    if (currentIndex === 0) {
      prevBtn.style.opacity = '0.3';
      prevBtn.style.pointerEvents = 'none';
    } else {
      prevBtn.style.opacity = '1';
      prevBtn.style.pointerEvents = 'auto';
    }

    if (currentIndex >= slides.length - slidesPerPage) {
      nextBtn.style.opacity = '0.3';
      nextBtn.style.pointerEvents = 'none';
    } else {
      nextBtn.style.opacity = '1';
      nextBtn.style.pointerEvents = 'auto';
    }
  }

  // Next Slide Button Click
  nextBtn.addEventListener('click', () => {
    moveToSlide(currentIndex + 1);
  });

  // Prev Slide Button Click
  prevBtn.addEventListener('click', () => {
    moveToSlide(currentIndex - 1);
  });

  // Swipe Support for Touch Devices
  let startX = 0;
  let isSwiping = false;

  track.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    isSwiping = true;
  }, { passive: true });

  track.addEventListener('touchmove', (e) => {
    if (!isSwiping) return;
    const currentX = e.touches[0].clientX;
    const diffX = startX - currentX;
    
    // If user swiped significantly
    if (Math.abs(diffX) > 50) {
      if (diffX > 0) {
        moveToSlide(currentIndex + 1);
      } else {
        moveToSlide(currentIndex - 1);
      }
      isSwiping = false; // Prevents multiple slides on single touch
    }
  }, { passive: true });

  track.addEventListener('touchend', () => {
    isSwiping = false;
  });

  // Handle Resize Events (Re-align carousel layout)
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      const newSlidesPerPage = getSlidesPerPage();
      if (newSlidesPerPage !== slidesPerPage) {
        slidesPerPage = newSlidesPerPage;
        currentIndex = Math.min(currentIndex, slides.length - slidesPerPage);
        setupDots();
        moveToSlide(currentIndex);
      }
    }, 150);
  });

  // Initial Carousel Setup
  setupDots();
  moveToSlide(0);
  
});
