/**
 * Система управления личным кабинетом пользователя
 * Класс Account обеспечивает работу с данными пользователя:
 * - Авторизация и регистрация
 * - Сохранение и загрузка данных из localStorage
 * - Управление заказами
 * - Обновление UI элементов
 */
class Account {
    /**
     * Конструктор класса Account
     * Инициализирует пользователя из localStorage и обновляет UI
     */
    constructor() {
        // Загружаем данные пользователя из локального хранилища
        this.user = this.loadUser();
        // Обновляем элементы интерфейса (иконка аккаунта, меню и т.д.)
        this.updateAccountUI();
    }

    /**
     * Загрузка данных пользователя из localStorage
     * @returns {Object|null} Объект с данными пользователя или null, если пользователь не авторизован
     */
    loadUser() {
        // Получаем сохраненные данные пользователя из локального хранилища
        const savedUser = localStorage.getItem('user');
        // Если данные есть, парсим JSON и возвращаем объект, иначе возвращаем null
        return savedUser ? JSON.parse(savedUser) : null;
    }

    /**
     * Сохранение данных пользователя в localStorage
     * @param {Object} userData - Объект с данными пользователя (имя, email, пароль, заказы и т.д.)
     */
    saveUser(userData) {
        // Сохраняем данные пользователя в свойство класса
        this.user = userData;
        // Сохраняем данные в localStorage в формате JSON
        localStorage.setItem('user', JSON.stringify(userData));
        // Обновляем элементы интерфейса после сохранения
        this.updateAccountUI();
    }

    /**
     * Вход пользователя в систему
     * @param {string} email - Email пользователя
     * @param {string} password - Пароль пользователя
     * @returns {boolean} true если вход успешен, false если неверные данные
     */
    login(email, password) {
        // В реальном приложении здесь был бы запрос к серверу для проверки данных
        // Для демонстрации проверяем наличие пользователя в localStorage
        const savedUser = this.loadUser();
        
        // Проверяем, существует ли пользователь с таким email
        if (savedUser && savedUser.email === email) {
            // Если пароль сохранен, проверяем его
            if (savedUser.password) {
                if (savedUser.password !== password) {
                    alert('Неверный пароль');
                    return false;
                }
            }
            // Авторизация успешна - сохраняем пользователя и обновляем UI
            this.user = savedUser;
            this.updateAccountUI();
            return true;
        }
        
        // Пользователь с таким email не найден
        alert('Пользователь с таким email не найден. Пожалуйста, зарегистрируйтесь.');
        return false;
    }

    /**
     * Выход пользователя из системы
     * Очищает данные пользователя и перенаправляет на главную страницу
     */
    logout() {
        // Очищаем данные пользователя в классе
        this.user = null;
        // Удаляем данные пользователя из localStorage
        localStorage.removeItem('user');
        // Обновляем элементы интерфейса (убираем иконку авторизованного пользователя)
        this.updateAccountUI();
        // Перенаправляем на главную страницу
        window.location.href = 'index.html';
    }

    /**
     * Обновление данных пользователя
     * @param {Object} userData - Новые данные пользователя (обновляются только переданные поля)
     * @returns {boolean} true если обновление успешно, false если пользователь не авторизован
     */
    updateUser(userData) {
        // Проверяем, что пользователь авторизован
        if (this.user) {
            // Объединяем существующие данные с новыми (новые данные перезаписывают старые)
            this.user = { ...this.user, ...userData };
            // Сохраняем обновленные данные
            this.saveUser(this.user);
            return true;
        }
        return false;
    }

    /**
     * Добавление заказа в историю пользователя
     * @param {Object} orderData - Данные заказа (товары, сумма, доставка, адрес и т.д.)
     * @returns {boolean} true если заказ успешно добавлен, false если пользователь не авторизован
     */
    addOrder(orderData) {
        // Проверяем, что пользователь авторизован
        if (this.user) {
            // Если у пользователя еще нет заказов, создаем пустой массив
            if (!this.user.orders) {
                this.user.orders = [];
            }
            // Добавляем новый заказ в массив заказов
            this.user.orders.push({
                // Копируем все данные заказа
                ...orderData,
                // Генерируем уникальный ID заказа на основе текущего времени
                id: Date.now(),
                // Сохраняем дату заказа в формате ISO
                date: new Date().toISOString(),
                // Устанавливаем начальный статус заказа
                status: 'Обрабатывается'
            });
            // Сохраняем обновленные данные пользователя
            this.saveUser(this.user);
            return true;
        }
        return false;
    }
    
    /**
     * Отмена заказа пользователем
     * Можно отменить только заказы со статусом "Обрабатывается"
     * @param {number} orderId - ID заказа для отмены
     * @returns {boolean} true если заказ успешно отменен, false если заказ не найден или уже обработан
     */
    cancelOrder(orderId) {
        // Проверяем, что пользователь авторизован и у него есть заказы
        if (this.user && this.user.orders) {
            // Ищем заказ по ID
            const order = this.user.orders.find(o => o.id === orderId);
            if (order) {
                // Можно отменить только заказы со статусом "Обрабатывается"
                if (order.status === 'Обрабатывается') {
                    // Изменяем статус заказа на "Отменен"
                    order.status = 'Отменен';
                    // Сохраняем обновленные данные
                    this.saveUser(this.user);
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Получение данных текущего пользователя
     * @returns {Object|null} Объект с данными пользователя или null, если пользователь не авторизован
     */
    getUser() {
        return this.user;
    }

    /**
     * Проверка, авторизован ли пользователь
     * @returns {boolean} true если пользователь авторизован, false если нет
     */
    isLoggedIn() {
        return this.user !== null;
    }

    /**
     * Обновление UI элементов личного кабинета
     * Обновляет иконку аккаунта и меню в зависимости от статуса авторизации
     */
    updateAccountUI() {
        // Находим иконку аккаунта в шапке сайта
        const accountIcon = document.querySelector('.account-icon');
        // Находим меню аккаунта (если есть)
        const accountMenu = document.querySelector('.account-menu');
        
        if (this.user) {
            // Пользователь авторизован - показываем его данные
            if (accountIcon) {
                // Устанавливаем подсказку с именем или email пользователя
                accountIcon.setAttribute('title', this.user.name || this.user.email);
                // Добавляем класс для стилизации иконки авторизованного пользователя
                accountIcon.classList.add('logged-in');
            }
            
            // Если есть меню аккаунта, обновляем его содержимое
            if (accountMenu) {
                const userName = accountMenu.querySelector('.account-menu__name');
                const userEmail = accountMenu.querySelector('.account-menu__email');
                
                // Обновляем имя пользователя в меню
                if (userName) userName.textContent = this.user.name || 'Пользователь';
                // Обновляем email пользователя в меню
                if (userEmail) userEmail.textContent = this.user.email;
            }
        } else {
            // Пользователь не авторизован - сбрасываем UI
            if (accountIcon) {
                // Устанавливаем стандартную подсказку
                accountIcon.setAttribute('title', 'Войти в личный кабинет');
                // Убираем класс авторизованного пользователя
                accountIcon.classList.remove('logged-in');
            }
        }
    }
}

// Создаем глобальный экземпляр аккаунта для использования на всех страницах
const account = new Account();

// Инициализация аккаунта при загрузке страницы
// Обновляем UI элементов аккаунта после полной загрузки DOM
document.addEventListener('DOMContentLoaded', function() {
    account.updateAccountUI();
});
