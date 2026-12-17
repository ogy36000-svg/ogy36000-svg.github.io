// Hero Slider (supports multiple independent carousels)
function initHeroSliders() {
    const carousels = document.querySelectorAll(".hero-bg");
    carousels.forEach((carousel) => {
        const slides = carousel.querySelectorAll(".hero-slide");
        if (slides.length <= 1) return;

        let currentSlide = 0;

        function showSlide(index) {
            slides.forEach((slide) => slide.classList.remove("active"));
            slides[index].classList.add("active");
            currentSlide = index;
        }

        function nextSlide() {
            const next = (currentSlide + 1) % slides.length;
            showSlide(next);
        }

        setInterval(nextSlide, 5000);
    });
}

initHeroSliders();

// Homepage hero dots (legacy support for single carousel with dots)
const heroDots = document.querySelectorAll(".hero-dots .hero-dot");
if (heroDots.length > 0) {
    const heroCarousel = document.querySelector("#home .hero-bg");
    if (heroCarousel) {
        const slides = heroCarousel.querySelectorAll(".hero-slide");
        heroDots.forEach((dot, index) => {
            dot.addEventListener("click", () => {
                slides.forEach((slide) => slide.classList.remove("active"));
                heroDots.forEach((d) => d.classList.remove("active"));
                slides[index]?.classList.add("active");
                dot.classList.add("active");
            });
        });
    }
}

// Navigation
const navLinks = document.querySelectorAll("[data-page]");
const pageSections = document.querySelectorAll(".page-section");

navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        const page = link.dataset.page;

        // Update active nav link
        document
            .querySelectorAll(".nav-link")
            .forEach((l) => l.classList.remove("active"));
        if (link.classList.contains("nav-link")) {
            link.classList.add("active");
        }

        // Show target page
        pageSections.forEach((section) => {
            section.classList.remove("active");
        });
        const targetPage = document.getElementById(`page-${page}`);
        if (targetPage) {
            targetPage.classList.add("active");

            // Scroll to top
            window.scrollTo({ top: 0, behavior: "smooth" });

            // Re-trigger animations and filters
            setTimeout(() => {
                initScrollAnimations();
                initFPVFilters();
            }, 100);
        }

        // Close mobile menu
        document.getElementById("mobileMenu")?.classList.remove("active");
    });
});

// Mobile Menu
function toggleMobileMenu() {
    const menu = document.getElementById("mobileMenu");
    menu.classList.toggle("active");
}

// FPV Category Filter
function filterFPVProducts(category, container) {
    container.querySelectorAll(".fpv-product-card").forEach((card) => {
        if (category === "all" || card.dataset.category === category) {
            card.style.display = "block";
            card.classList.add("visible");
        } else {
            card.style.display = "none";
        }
    });
}

document.querySelectorAll(".fpv-category-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        const category = btn.dataset.category;

        // Update active button
        btn.parentElement
            .querySelectorAll(".fpv-category-btn")
            .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        // Filter products within the same section
        const section = btn.closest(".section") || btn.closest(".page-section");
        if (section) {
            filterFPVProducts(category, section);
        }
    });
});

// Initialize FPV product visibility on page load and page switch
function initFPVFilters() {
    document.querySelectorAll(".fpv-categories").forEach((categories) => {
        const activeBtn = categories.querySelector(".fpv-category-btn.active");
        const category = activeBtn?.dataset.category || "all";
        const section = categories.closest(".section") || categories.closest(".page-section");
        if (section) {
            filterFPVProducts(category, section);
        }
    });
}

initFPVFilters();

// Scroll Animations
function initScrollAnimations() {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry, index) => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.classList.add("visible");
                    }, index * 100);
                }
            });
        },
        {
            threshold: 0.1,
            rootMargin: "0px 0px 50px 0px",
        },
    );

    document.querySelectorAll(".fade-in").forEach((el) => {
        el.classList.remove("visible");
        observer.observe(el);
    });
}

// Copy to Clipboard
function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
            .writeText(text)
            .then(() => {
                showToast("已复制：" + text);
            })
            .catch(() => {
                fallbackCopy(text);
            });
    } else {
        fallbackCopy(text);
    }
}

function fallbackCopy(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try {
        document.execCommand("copy");
        showToast("已复制：" + text);
    } catch (err) {
        showToast("复制失败，请手动复制");
    }
    document.body.removeChild(textarea);
}

// Toast Notification
function showToast(message) {
    let toast = document.getElementById("toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.className = "toast";
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// Form Submit
function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const btn = document.getElementById("formSubmitBtn");
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const message = form.message.value.trim();

    if (!name) {
        showToast("请输入您的姓名");
        form.name.focus();
        return;
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
        showToast("请输入正确的11位手机号码");
        form.phone.focus();
        return;
    }
    // Simulate submission
    const originalText = btn.textContent;
    btn.textContent = "提交中...";
    btn.disabled = true;

    setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;
        form.reset();
        showToast("提交成功！我们会尽快与您联系");

        // Optional: open mailto with form data
        const mailtoBody = encodeURIComponent(
            "姓名：" + name + "\n电话：" + phone + "\n留言：" + message,
        );
        // window.location.href = 'mailto:amonyyang@gmail.com?subject=在线咨询&body=' + mailtoBody;
    }, 1200);
}

// Floating Contact Widget
function toggleFloatingContact() {
    const widget = document.getElementById("floatingContact");
    if (widget) {
        widget.classList.toggle("active");
    }
}

// Close floating widget when clicking outside
document.addEventListener("click", (e) => {
    const widget = document.getElementById("floatingContact");
    if (widget && widget.classList.contains("active") && !widget.contains(e.target)) {
        widget.classList.remove("active");
    }
});

// Initialize
document.addEventListener("DOMContentLoaded", () => {
    initScrollAnimations();
});

// Lightbox for FPV products
function initLightbox() {
    let overlay = document.getElementById("fpvLightbox");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "fpvLightbox";
        overlay.className = "lightbox-overlay";
        overlay.innerHTML = `
            <button class="lightbox-close" aria-label="关闭">&times;</button>
            <div class="lightbox-container">
                <img src="" alt="">
                <div class="lightbox-title"></div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) closeLightbox();
        });
    }

    document.querySelectorAll("#page-fpv .fpv-product-image img, #page-fpv-parts .fpv-product-image img").forEach((img) => {
        img.addEventListener("click", () => openLightbox(img));
    });
}

function openLightbox(img) {
    const overlay = document.getElementById("fpvLightbox");
    if (!overlay) return;
    const containerImg = overlay.querySelector("img");
    const title = overlay.querySelector(".lightbox-title");
    const card = img.closest(".fpv-product-card");
    const productTitle = card?.querySelector(".fpv-product-title")?.textContent || img.alt || "";

    containerImg.src = img.src;
    containerImg.alt = img.alt || productTitle;
    title.textContent = productTitle;
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
}

function closeLightbox() {
    const overlay = document.getElementById("fpvLightbox");
    if (!overlay) return;
    overlay.classList.remove("active");
    document.body.style.overflow = "";
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
});

// Re-init lightbox after page switch
const originalInitFPVFilters = initFPVFilters;
initFPVFilters = function () {
    originalInitFPVFilters();
    initLightbox();
};

// Initialize on first load
document.addEventListener("DOMContentLoaded", () => {
    initLightbox();
});

// Scroll effect for nav
let lastScroll = 0;
window.addEventListener("scroll", () => {
    const nav = document.querySelector(".nav");
    const currentScroll = window.pageYOffset;

    if (currentScroll > 100) {
        nav.style.background = "rgba(10, 22, 40, 0.98)";
    } else {
        nav.style.background = "rgba(10, 22, 40, 0.95)";
    }

    lastScroll = currentScroll;
});
