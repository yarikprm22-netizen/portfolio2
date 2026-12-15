document.addEventListener('DOMContentLoaded', () => {
    // =========================================================
    // 1. УМНАЯ ШАПКА (скрытие при скролле вниз, показ при скролле вверх)
    // =========================================================
    const header = document.querySelector('.header');
    let lastScrollY = window.scrollY;

    if (header) {
        window.addEventListener('scroll', () => {
            const currentScrollY = window.scrollY;

            if (currentScrollY > lastScrollY && currentScrollY > 100) {
                header.classList.add('header-hidden');
            } else if (currentScrollY < lastScrollY) {
                header.classList.remove('header-hidden');
            }

            lastScrollY = Math.max(0, currentScrollY);
        });
    }

    // =========================================================
    // 2. АВТОМАТИЧЕСКАЯ ПОДСВЕТКА АКТИВНОГО ПУНКТА МЕНЮ
    // =========================================================
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    if (sections.length > 0 && navLinks.length > 0) {
        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const activeId = entry.target.getAttribute('id');

                    navLinks.forEach((link) => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${activeId}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }, {
            root: null,
            rootMargin: '-30% 0px -55% 0px',
            threshold: 0
        });

        sections.forEach((section) => sectionObserver.observe(section));
    }

    // =========================================================
    // 3. ПЛАВНОЕ ПОЯВЛЕНИЕ КАРТОЧЕК ПРИ ПРОКРУТКЕ
    // =========================================================
    const animatedCards = document.querySelectorAll('.Skills-card, .shop-card, .wish-list-card, .pc');

    if (animatedCards.length > 0) {
        const cardObserver = new IntersectionObserver((entries, observer) => {
            let delay = 0;

            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        entry.target.classList.add('visible');
                    }, delay);

                    delay += 100;
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15
        });

        animatedCards.forEach((card) => cardObserver.observe(card));
    }

    // =========================================================
    // 4. КАЛЬКУЛЯТОР БЮДЖЕТА ВИШЛИСТА
    // =========================================================
    const wishCards = document.querySelectorAll('.wish-list-card, .pc');
    const checkboxes = document.querySelectorAll('.wish-list-card input[type="checkbox"], .pc input[type="checkbox"]');
    
    // Ищем кнопку «Выбрать всё» по классу или тексту
    const selectAllBtn = document.querySelector('.select-all-btn') || Array.from(document.querySelectorAll('button, a')).find(
        (el) => el.textContent.trim().toLowerCase().includes('выбрать всё')
    );

    // Ищем элементы вывода количества и итоговой суммы
    const countEl = document.querySelector('#selected-count, .selected-count');
    const sumEl = document.querySelector('#total-sum, .total-sum, .total-price-wrap');

    function updateWishlistBudget() {
        let count = 0;
        let total = 0;

        wishCards.forEach((card) => {
            const checkbox = card.querySelector('input[type="checkbox"]');
            if (!checkbox) return;

            if (checkbox.checked) {
                count++;
                card.classList.add('selected'); // Добавляем подсветку выбранной карточке

                if (checkbox.dataset.price) {
                    total += Number(checkbox.dataset.price) || 0;
                } else {
                    const priceNode = card.querySelector('.wish-price') || Array.from(card.querySelectorAll('*')).find(
                        (el) => el.children.length === 0 && el.textContent.includes('₽')
                    );
                    if (priceNode) {
                        const cleanNumber = Number(priceNode.textContent.replace(/\D/g, ''));
                        total += cleanNumber || 0;
                    }
                }
            } else {
                card.classList.remove('selected'); // Убираем подсветку, если галочку сняли
            }
        });

        if (countEl) {
            countEl.textContent = count;
        }
        if (sumEl) {
            sumEl.textContent = `${total.toLocaleString('ru-RU')} ₽`;
        }

        if (selectAllBtn) {
            const allChecked = count === checkboxes.length && checkboxes.length > 0;
            selectAllBtn.textContent = allChecked ? 'Снять выделение' : 'Выбрать всё';
        }
    }

    checkboxes.forEach((cb) => cb.addEventListener('change', updateWishlistBudget));

    if (selectAllBtn) {
        selectAllBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const allChecked = Array.from(checkboxes).every((cb) => cb.checked);
            checkboxes.forEach((cb) => (cb.checked = !allChecked));
            updateWishlistBudget();
        });
    }

    // Первичный расчёт при открытии страницы
    updateWishlistBudget();
});
