document.addEventListener('DOMContentLoaded', () => {
  const coverOverlay = document.getElementById('cover-overlay');
  const openBtn = document.getElementById('open-invitation-btn');
  const bgMusic = document.getElementById('bg-music');
  const musicBtn = document.getElementById('music-btn');
  const scrollToggleBtn = document.getElementById('scroll-toggle-btn');

  let isMusicPlaying = false;
  let isAutoScrolling = false;
  let autoScrollFrame = null;

  
(() => {
    const form = document.getElementById("rsvp-form");
    const message = document.getElementById("rsvp-message");
    const submitBtn = form.querySelector(".btn-submit");

    const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwkGOOrHMInjlFU0EGuXeuTksP3RLgHwCzsmVxwyGRbE_64cyoBl2-1WrLv3XMclXA/exec";

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const guestName = document
            .getElementById("guest-name")
            .value.trim();

        const attendance = form.querySelector(
            'input[name="attendance"]:checked'
        )?.value;

        if (!guestName || !attendance) {
            message.textContent = "Vui lòng điền đầy đủ thông tin!";
            return;
        }

        // Chống gửi nhiều lần
        submitBtn.disabled = true;
        submitBtn.textContent = "Đang gửi...";

        message.textContent = "";

        const formData = new URLSearchParams();
        formData.append("name", guestName);
        formData.append("attendance", attendance);

        try {
            await fetch(GOOGLE_SCRIPT_URL, {
                method: "POST",
                mode: "no-cors",
                body: formData
            });

            message.textContent =
                "Cảm ơn bạn! Xác nhận tham dự đã được gửi.";

            message.style.color = "#2e8b57";

            form.reset();

        } catch (error) {
            console.error("Lỗi gửi RSVP:", error);

            message.textContent =
                "Không thể gửi xác nhận. Vui lòng thử lại!";

            message.style.color = "#c62828";

        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = "Gửi xác nhận";
        }
    });
})();

  
  // 1. Hàm bật/tắt nhạc
  function playMusic() {
    bgMusic.play().then(() => {
      isMusicPlaying = true;
      musicBtn.classList.add('playing');
    }).catch((err) => {
      console.log('Trình duyệt cần tương tác để phát nhạc:', err);
    });
  }

  function pauseMusic() {
    bgMusic.pause();
    isMusicPlaying = false;
    musicBtn.classList.remove('playing');
  }

  musicBtn.addEventListener('click', () => {
    if (isMusicPlaying) {
      pauseMusic();
    } else {
      playMusic();
    }
  });

  // 2. Hàm tự động cuộn trang mượt mà
  function startAutoScroll() {
    if (isAutoScrolling) return;
    isAutoScrolling = true;
    scrollToggleBtn.classList.add('auto-on');

    const scrollStep = () => {
      if (!isAutoScrolling) return;
      // Tốc độ cuộn (0.8px mỗi khung hình - êm ái để khách kịp đọc)
      window.scrollBy(0, 0.8);

      // Dừng khi cuộn đến cuối trang
      if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 2) {
        stopAutoScroll();
        return;
      }
      autoScrollFrame = requestAnimationFrame(scrollStep);
    };

    autoScrollFrame = requestAnimationFrame(scrollStep);
  }

  function stopAutoScroll() {
    isAutoScrolling = false;
    scrollToggleBtn.classList.remove('auto-on');
    if (autoScrollFrame) {
      cancelAnimationFrame(autoScrollFrame);
      autoScrollFrame = null;
    }
  }

  scrollToggleBtn.addEventListener('click', () => {
    if (isAutoScrolling) {
      stopAutoScroll();
    } else {
      startAutoScroll();
    }
  });

  // Tự động dừng cuộn nếu khách tự vuốt màn hình / lăn chuột
  ['wheel', 'touchstart'].forEach((evt) => {
    window.addEventListener(evt, () => {
      if (isAutoScrolling) stopAutoScroll();
    }, { passive: true });
  });

  // 3. Sự kiện nhấn mở phong bì thiệp cưới
  openBtn.addEventListener('click', () => {
    openBtn.classList.add('open');
    document.querySelector('.envelope-stage').classList.add('open'); // Thêm dòng này
    
    // Phát nhạc ngay khi người dùng nhấn mở thiệp
    playMusic();

    // Đợi 900ms để hiệu ứng mở nắp phong bì hoàn tất rồi mở nội dung & tự động cuộn
    setTimeout(() => {
      coverOverlay.classList.add('hidden');
      document.body.classList.remove('locked');
      checkReveal();

      // Đợi thêm 1.2 giây để khách ngắm bìa rồi bắt đầu tự động cuộn
      setTimeout(() => {
        startAutoScroll();
      }, 1200);
    }, 1250);
  });

  // 4. Hiệu ứng hiện dần khi cuộn trang
  const reveals = document.querySelectorAll('.reveal');
  function checkReveal() {
    const triggerBottom = window.innerHeight * 0.9;
    reveals.forEach((el) => {
      const boxTop = el.getBoundingClientRect().top;
      if (boxTop < triggerBottom) {
        el.classList.add('active');
      }
    });
  }
  window.addEventListener('scroll', checkReveal);

  // 5. Đếm ngược đến ngày tiệc cưới (11:00 ngày 26/01/2027)
  const weddingDate = new Date('2027-01-26T11:00:00+07:00').getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = weddingDate - now;

    if (distance <= 0) {
      document.getElementById('days').textContent = '0';
      document.getElementById('hours').textContent = '0';
      document.getElementById('minutes').textContent = '0';
      document.getElementById('seconds').textContent = '0';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    document.getElementById('days').textContent = days;
    document.getElementById('hours').textContent = hours;
    document.getElementById('minutes').textContent = minutes;
    document.getElementById('seconds').textContent = seconds;
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
RSVP
  // 6. Xử lý Form Xác nhận tham dự ()
  const rsvpForm = document.getElementById('rsvp-form');
  const rsvpMessage = document.getElementById('rsvp-message');

  rsvpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('guest-name').value.trim();
    const attendance = document.querySelector('input[name="attendance"]:checked').value;

    rsvpMessage.textContent = `Cảm ơn ${name}! Chúng mình đã ghi nhận: "${attendance}".`;
    rsvpForm.reset();
  });

  // 7. Popup Gửi Quà Mừng (Mã QR)
  const giftModal = document.getElementById('gift-modal');
  const openGiftBtn = document.getElementById('open-gift-btn');
  const closeGiftBtn = document.getElementById('close-gift-btn');

  openGiftBtn.addEventListener('click', () => {
    stopAutoScroll();
    giftModal.classList.add('show');
  });

  closeGiftBtn.addEventListener('click', () => {
    giftModal.classList.remove('show');
  });

  window.addEventListener('click', (e) => {
    if (e.target === giftModal) {
      giftModal.classList.remove('show');
    }
  });
});


document.addEventListener("DOMContentLoaded", () => {
  const gallery = document.querySelector(".gallery-large");
  if (!gallery) return;

  const slides = gallery.querySelectorAll(".gallery-slide");
  const prevBtn = gallery.querySelector(".gallery-prev");
  const nextBtn = gallery.querySelector(".gallery-next");

  if (!slides.length) return;

  let index = 0;
  let autoTimer;

  function renderSlide(nextIndex) {
    index = (nextIndex + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle("active", i === index);
    });
  }

  function resetTimer() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => renderSlide(index + 1), 1000);
  }

  nextBtn?.addEventListener("click", () => {
    renderSlide(index + 1);
    resetTimer();
  });

  prevBtn?.addEventListener("click", () => {
    renderSlide(index - 1);
    resetTimer();
  });

  resetTimer();
});

document.addEventListener("DOMContentLoaded", () => {
  const announcement = document.querySelector(".wedding-announcement");
  if (!announcement) return;

  // Nếu trình duyệt cũ không hỗ trợ IntersectionObserver thì hiện luôn cho chắc
  if (!("IntersectionObserver" in window)) {
    announcement.classList.add("is-gliding");
    return;
  }

  const glideObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Đợi 1 khung hình để trình duyệt áp dụng transition đúng lúc lướt tới
          requestAnimationFrame(() => {
            announcement.classList.add("is-gliding");
          });
          observer.unobserve(announcement);
        }
      });
    },
    {
      threshold: 0.25, // Khách lướt tới khi 25% khối thông báo lộ diện thì bắt đầu
      rootMargin: "0px 0px -40px 0px" // Hơi nhích vào trong khung nhìn một chút trước khi chạy
    }
  );

  glideObserver.observe(announcement);
});

document.addEventListener("DOMContentLoaded", () => {
    const photo = document.querySelector(".quote-photo-col");

    if (!photo) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                photo.classList.add("show");
                observer.unobserve(photo);
            }
        });
    }, {
        threshold: 0.1
    });

    observer.observe(photo);
});

document.addEventListener("DOMContentLoaded", () => {
    const photo = document.querySelector(".quote-photo-col1");

    if (!photo) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                photo.classList.add("show");
                observer.unobserve(photo);
            }
        });
    }, {
        threshold: 0.1
    });

    observer.observe(photo);
});

const verticalQuotes = document.querySelectorAll(".vertical-quotes");

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.2
});

verticalQuotes.forEach((element) => {
    observer.observe(element);
});

document.addEventListener("DOMContentLoaded", () => {
    const photo = document.querySelector(".calendar-photo-box");

    if (!photo) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                photo.classList.add("show");
                observer.unobserve(photo);
            }
        });
    }, {
        threshold: 0.1
    });

    observer.observe(photo);
});

const calendarTable = document.querySelector(".calendar-table");

const calendarObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
            calendarObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.3
});

if (calendarTable) {
    calendarObserver.observe(calendarTable);
}

document.addEventListener("DOMContentLoaded", () => {
    const photo = document.querySelector(".family-col");

    if (!photo) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                photo.classList.add("show");
                observer.unobserve(photo);
            }
        });
    }, {
        threshold: 0.1
    });

    observer.observe(photo);
});

document.addEventListener("DOMContentLoaded", () => {
    const photo = document.querySelector(".family-col1");

    if (!photo) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                photo.classList.add("show");
                observer.unobserve(photo);
            }
        });
    }, {
        threshold: 0.1
    });

    observer.observe(photo);
});

