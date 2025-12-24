/**
 * Управление мобильной навигацией
 * Обеспечивает открытие/закрытие меню навигации на мобильных устройствах
 */
document.addEventListener('DOMContentLoaded', function() {
    // Получаем кнопку бургер-меню
    const burger = document.getElementById('burger');
    // Получаем контейнер навигации
    const nav = document.getElementById('nav');
    
    // Проверяем, что элементы существуют на странице
    if (burger && nav) {
        // Обработчик клика по кнопке бургер-меню
        burger.addEventListener('click', function() {
            // Переключаем активное состояние кнопки и меню
            burger.classList.toggle('active');
            nav.classList.toggle('active');
        });
        
        // Закрытие меню при клике на ссылку навигации
        const navLinks = nav.querySelectorAll('.nav__link');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                // Убираем активное состояние при клике на ссылку
                burger.classList.remove('active');
                nav.classList.remove('active');
            });
        });
        
        // Закрытие меню при клике вне области навигации
        document.addEventListener('click', function(event) {
            // Если клик был вне меню и вне кнопки бургер, закрываем меню
            if (!nav.contains(event.target) && !burger.contains(event.target)) {
                burger.classList.remove('active');
                nav.classList.remove('active');
            }
        });
    }
});
