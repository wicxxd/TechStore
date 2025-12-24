/**
 * Система управления корзиной покупок
 * Класс Cart обеспечивает полный функционал корзины:
 * - Добавление и удаление товаров
 * - Управление количеством товаров
 * - Отметка товаров для оформления заказа
 * - Сохранение состояния корзины в localStorage
 * - Обновление UI элементов корзины
 */
class Cart {
    /**
     * Конструктор класса Cart
     * Инициализирует корзину, загружая данные из localStorage
     */
    constructor() {
        // Загружаем товары корзины из локального хранилища
        this.items = this.loadCart();
        // Загружаем список ID отмеченных товаров из локального хранилища
        this.selectedItems = this.loadSelectedItems();
        // Обновляем элементы интерфейса корзины (счетчик, иконка и т.д.)
        this.updateCartUI();
    }

    /**
     * Загрузка корзины из localStorage
     * @returns {Array} Массив товаров в корзине или пустой массив, если корзина пуста
     */
    loadCart() {
        // Получаем сохраненную корзину из локального хранилища
        const savedCart = localStorage.getItem('cart');
        // Если корзина есть, парсим JSON и возвращаем массив, иначе возвращаем пустой массив
        return savedCart ? JSON.parse(savedCart) : [];
    }

    /**
     * Загрузка списка отмеченных товаров из localStorage
     * @returns {Array} Массив ID отмеченных товаров
     */
    loadSelectedItems() {
        // Получаем сохраненный список отмеченных товаров
        const saved = localStorage.getItem('cartSelectedItems');
        // Если список есть, парсим JSON, иначе возвращаем пустой массив
        return saved ? JSON.parse(saved) : [];
    }

    /**
     * Сохранение списка отмеченных товаров в localStorage
     */
    saveSelectedItems() {
        // Сохраняем массив ID отмеченных товаров в localStorage в формате JSON
        localStorage.setItem('cartSelectedItems', JSON.stringify(this.selectedItems));
    }

    /**
     * Сохранение корзины в localStorage
     * Сохраняет текущее состояние корзины и обновляет UI
     */
    saveCart() {
        // Сохраняем массив товаров корзины в localStorage в формате JSON
        localStorage.setItem('cart', JSON.stringify(this.items));
        // Обновляем элементы интерфейса (счетчик товаров, иконка корзины)
        this.updateCartUI();
    }

    /**
     * Добавление товара в корзину
     * Если товар уже есть в корзине, увеличивает его количество
     * @param {number} productId - ID товара для добавления
     * @param {number} quantity - Количество товара (по умолчанию 1)
     * @returns {boolean} true если товар успешно добавлен, false если товар не найден
     */
    addItem(productId, quantity = 1) {
        // Получаем данные товара по ID из глобальной функции
        const product = getProductById(productId);
        // Если товар не найден, выводим ошибку и возвращаем false
        if (!product) {
            console.error('Товар не найден');
            return false;
        }

        // Ищем товар в корзине по ID
        const existingItem = this.items.find(item => item.id === productId);

        if (existingItem) {
            // Если товар уже есть в корзине, увеличиваем его количество
            existingItem.quantity += quantity;
        } else {
            // Если товара нет в корзине, добавляем новый элемент
            this.items.push({
                id: product.id,           // ID товара
                name: product.name,       // Название товара
                price: product.price,     // Цена товара
                image: product.image,     // Изображение товара
                quantity: quantity        // Количество
            });
        }

        // Сохраняем обновленную корзину в localStorage
        this.saveCart();
        // Показываем уведомление об успешном добавлении
        this.showNotification('Товар добавлен в корзину');
        return true;
    }

    /**
     * Удаление товара из корзины
     * Удаляет товар из корзины и из списка отмеченных товаров
     * @param {number} productId - ID товара для удаления
     */
    removeItem(productId) {
        // Удаляем товар из корзины по ID
        this.items = this.items.filter(item => item.id !== productId);
        // Удаляем товар из списка отмеченных товаров
        this.selectedItems = this.selectedItems.filter(id => id !== productId);
        // Сохраняем обновленную корзину
        this.saveCart();
        // Сохраняем обновленный список отмеченных товаров
        this.saveSelectedItems();
        // Показываем уведомление об удалении
        this.showNotification('Товар удален из корзины');
    }

    /**
     * Изменение количества товара в корзине
     * @param {number} productId - ID товара
     * @param {number} quantity - Новое количество (если <= 0, товар удаляется)
     */
    updateQuantity(productId, quantity) {
        // Находим товар в корзине по ID
        const item = this.items.find(item => item.id === productId);
        if (item) {
            if (quantity <= 0) {
                // Если количество <= 0, удаляем товар из корзины
                this.removeItem(productId);
            } else {
                // Обновляем количество товара
                item.quantity = quantity;
                // Сохраняем обновленную корзину
                this.saveCart();
            }
        }
    }

    /**
     * Очистка корзины
     * Удаляет все товары из корзины и очищает список отмеченных товаров
     */
    clear() {
        // Очищаем массив товаров
        this.items = [];
        // Очищаем список отмеченных товаров
        this.selectedItems = [];
        // Сохраняем пустую корзину
        this.saveCart();
        // Сохраняем пустой список отмеченных товаров
        this.saveSelectedItems();
    }

    /**
     * Получение общего количества товаров в корзине
     * Суммирует количество всех товаров с учетом их количества
     * @returns {number} Общее количество единиц товаров
     */
    getTotalItems() {
        // Используем reduce для суммирования количества всех товаров
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    /**
     * Получение общей стоимости всех товаров в корзине
     * @returns {number} Общая стоимость корзины
     */
    getTotalPrice() {
        // Суммируем стоимость всех товаров (цена * количество)
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    /**
     * Получение всех товаров в корзине
     * @returns {Array} Массив всех товаров в корзине
     */
    getItems() {
        return this.items;
    }

    /**
     * Проверка наличия товара в корзине
     * @param {number} productId - ID товара для проверки
     * @returns {boolean} true если товар есть в корзине, false если нет
     */
    hasItem(productId) {
        // Используем метод some для проверки наличия товара с указанным ID
        return this.items.some(item => item.id === productId);
    }

    /**
     * Получение количества конкретного товара в корзине
     * @param {number} productId - ID товара
     * @returns {number} Количество товара в корзине или 0, если товара нет
     */
    getItemQuantity(productId) {
        // Находим товар в корзине по ID
        const item = this.items.find(item => item.id === productId);
        // Возвращаем количество товара или 0, если товар не найден
        return item ? item.quantity : 0;
    }

    /**
     * Установка отметки товара для оформления заказа
     * @param {number} productId - ID товара
     * @param {boolean} isSelected - true чтобы отметить товар, false чтобы снять отметку
     */
    setItemSelected(productId, isSelected) {
        if (isSelected) {
            // Если товар нужно отметить, добавляем его ID в список отмеченных (если еще нет)
            if (!this.selectedItems.includes(productId)) {
                this.selectedItems.push(productId);
            }
        } else {
            // Если товар нужно снять отметку, удаляем его ID из списка отмеченных
            this.selectedItems = this.selectedItems.filter(id => id !== productId);
        }
        // Сохраняем обновленный список отмеченных товаров
        this.saveSelectedItems();
    }

    /**
     * Проверка, отмечен ли товар для оформления заказа
     * @param {number} productId - ID товара
     * @returns {boolean} true если товар отмечен, false если нет
     */
    isItemSelected(productId) {
        // Проверяем, есть ли ID товара в списке отмеченных товаров
        return this.selectedItems.includes(productId);
    }

    /**
     * Получение только отмеченных товаров из корзины
     * @returns {Array} Массив товаров, которые отмечены для оформления заказа
     */
    getSelectedItems() {
        // Фильтруем товары корзины, оставляя только те, чьи ID есть в списке отмеченных
        return this.items.filter(item => this.selectedItems.includes(item.id));
    }

    /**
     * Получение общей стоимости только отмеченных товаров
     * @returns {number} Сумма стоимости всех отмеченных товаров
     */
    getSelectedTotalPrice() {
        // Получаем отмеченные товары и суммируем их стоимость
        return this.getSelectedItems().reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    /**
     * Обновление UI элементов корзины
     * Обновляет счетчик товаров в иконке корзины и других элементах интерфейса
     */
    updateCartUI() {
        // Вычисляем общее количество товаров в корзине
        const cartCount = this.getTotalItems();
        
        // Находим все элементы с классом cart-count и обновляем их
        const cartCountElements = document.querySelectorAll('.cart-count');
        cartCountElements.forEach(el => {
            // Устанавливаем количество товаров
            el.textContent = cartCount;
            // Показываем элемент только если в корзине есть товары
            el.style.display = cartCount > 0 ? 'block' : 'none';
        });

        // Обновление иконки корзины в шапке сайта
        const cartIcon = document.querySelector('.cart-icon');
        if (cartIcon) {
            // Ищем или создаем элемент badge для отображения количества
            const countBadge = cartIcon.querySelector('.cart-badge') || document.createElement('span');
            // Если badge еще не существует, добавляем его
            if (!cartIcon.querySelector('.cart-badge')) {
                countBadge.className = 'cart-badge';
                cartIcon.appendChild(countBadge);
            }
            // Устанавливаем количество товаров
            countBadge.textContent = cartCount;
            // Показываем badge только если в корзине есть товары
            countBadge.style.display = cartCount > 0 ? 'flex' : 'none';
        }
    }

    /**
     * Показ уведомления пользователю
     * Создает временное уведомление, которое автоматически исчезает через 3 секунды
     * @param {string} message - Текст уведомления
     */
    showNotification(message) {
        // Создаем элемент уведомления
        const notification = document.createElement('div');
        notification.className = 'cart-notification';
        notification.textContent = message;
        // Добавляем уведомление в body страницы
        document.body.appendChild(notification);

        // Показываем уведомление с небольшой задержкой для анимации появления
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        // Скрываем уведомление через 3 секунды
        setTimeout(() => {
            // Убираем класс show для анимации исчезновения
            notification.classList.remove('show');
            // Удаляем элемент из DOM после завершения анимации (300мс)
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

// Создаем глобальный экземпляр корзины для использования на всех страницах
const cart = new Cart();

// Инициализация корзины при загрузке страницы
// Обновляем UI элементы корзины после полной загрузки DOM
document.addEventListener('DOMContentLoaded', function() {
    cart.updateCartUI();
});

