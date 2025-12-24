/**
 * Валидация формы заказа и управление динамическими элементами
 * Этот файл содержит весь функционал для:
 * - Валидации полей формы в реальном времени
 * - Форматирования номера телефона
 * - Управления модальными окнами
 * - Динамического добавления сертификатов
 * - Обработки отправки формы
 */
document.addEventListener('DOMContentLoaded', function() {
    // Получаем форму заказа
    const form = document.getElementById('orderForm');
    // Получаем все радиокнопки выбора способа доставки
    const deliveryRadios = document.querySelectorAll('input[name="delivery"]');
    // Получаем блок с полями адреса доставки
    const deliveryAddress = document.getElementById('deliveryAddress');
    // Получаем поле для ввода адреса
    const addressField = document.getElementById('address');
    // Получаем кнопку добавления сертификата
    const addCertificateBtn = document.getElementById('addCertificateBtn');
    // Получаем контейнер для сертификатов
    const certificatesContainer = document.getElementById('certificatesContainer');
    // Получаем модальное окно подтверждения заказа
    const confirmModal = document.getElementById('confirmModal');
    // Получаем модальное окно успешного оформления
    const successModal = document.getElementById('successModal');
    // Получаем кнопку закрытия модального окна подтверждения
    const modalClose = document.getElementById('modalClose');
    // Получаем кнопку закрытия модального окна успеха
    const successModalClose = document.getElementById('successModalClose');
    // Получаем кнопку подтверждения заказа
    const confirmBtn = document.getElementById('confirmBtn');
    // Получаем кнопку отмены
    const cancelBtn = document.getElementById('cancelBtn');
    // Получаем кнопку ОК в модальном окне успеха
    const okBtn = document.getElementById('okBtn');
    // Получаем поле загрузки файла
    const fileUpload = document.getElementById('fileUpload');
    
    // Счетчик для генерации уникальных ID сертификатов
    let certificateCount = 1;
    
    /**
     * Валидация полей формы в реальном времени
     * Добавляет обработчики событий для всех обязательных полей формы
     */
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    inputs.forEach(input => {
        // Валидация при потере фокуса (когда пользователь уходит с поля)
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        // Валидация при вводе для email и password (в реальном времени)
        if (input.type === 'email' || input.type === 'password') {
            input.addEventListener('input', function() {
                validateField(this);
            });
        }
    });
    
    /**
     * Валидация email поля
     * Проверяет корректность email адреса при вводе
     */
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('input', function() {
            validateEmail(this);
        });
    }
    
    /**
     * Валидация поля пароля
     * Проверяет длину пароля при вводе
     */
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            validatePassword(this);
        });
    }
    
    // Phone validation and formatting
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        // Функция форматирования телефона
        function formatPhoneNumber(value, isDeleting = false) {
            // Оставляем только цифры
            const numbers = value.replace(/\D/g, '');
            
            // Если пусто, возвращаем пустую строку
            if (!numbers || numbers.length === 0) {
                return '';
            }
            
            // Если номер начинается с 8, заменяем на 7
            let formattedNumbers = numbers;
            if (formattedNumbers.startsWith('8')) {
                formattedNumbers = '7' + formattedNumbers.slice(1);
            }
            
            // Если не начинается с 7, добавляем 7 в начало только при вводе, не при удалении
            if (!formattedNumbers.startsWith('7') && !isDeleting) {
                formattedNumbers = '7' + formattedNumbers;
            }
            
            // Если при удалении осталась только 7, возвращаем пустую строку
            if (isDeleting && formattedNumbers === '7') {
                return '';
            }
            
            // Ограничиваем до 11 цифр (7 + 10)
            if (formattedNumbers.length > 11) {
                formattedNumbers = formattedNumbers.slice(0, 11);
            }
            
            // Форматируем: +7 (XXX) XXX-XX-XX
            let formatted = '+7';
            if (formattedNumbers.length > 1) {
                const code = formattedNumbers.slice(1, 4);
                const part1 = formattedNumbers.slice(4, 7);
                const part2 = formattedNumbers.slice(7, 9);
                const part3 = formattedNumbers.slice(9, 11);
                
                if (code) {
                    formatted += ' (' + code;
                    if (part1) formatted += ') ' + part1;
                    if (part2) formatted += '-' + part2;
                    if (part3) formatted += '-' + part3;
                } else if (formattedNumbers.length > 1) {
                    // Если есть хотя бы одна цифра после 7, но меньше 4, просто добавляем их
                    formatted += ' (' + formattedNumbers.slice(1);
                }
            }
            
            return formatted;
        }
        
        // Обработка ввода
        phoneInput.addEventListener('input', function(e) {
            const cursorPosition = this.selectionStart;
            const oldValue = this.value;
            const oldNumbers = oldValue.replace(/\D/g, '');
            
            // Определяем, происходит ли удаление
            const inputType = e.inputType;
            const isDeleting = inputType === 'deleteContentBackward' || inputType === 'deleteContentForward' || 
                               inputType === 'delete' || inputType === 'deleteByDrag';
            
            const newValue = formatPhoneNumber(this.value, isDeleting);
            const newNumbers = newValue.replace(/\D/g, '');
            
            this.value = newValue;
            
            // Если поле пустое, курсор в начале
            if (!newValue) {
                this.setSelectionRange(0, 0);
                validatePhone(this);
                return;
            }
            
            // Позиционирование курсора
            // Считаем количество цифр ДО позиции курсора в старом значении
            const digitsBeforeCursor = oldValue.slice(0, cursorPosition).replace(/\D/g, '').length;
            
            let newCursorPosition = newValue.length;
            
            if (isDeleting) {
                // При удалении - курсор должен остаться на месте удаленной цифры
                // Ищем позицию, соответствующую количеству цифр до курсора
                let digitCount = 0;
                for (let i = 0; i < newValue.length; i++) {
                    if (/\d/.test(newValue[i])) {
                        digitCount++;
                        if (digitCount >= digitsBeforeCursor) {
                            // Находим позицию после этой цифры
                            newCursorPosition = i + 1;
                            break;
                        }
                    }
                }
            } else {
                // При вводе - курсор должен быть после только что введенной цифры
                // Новое значение содержит больше цифр, чем было
                const digitsAfterInput = newNumbers.length;
                
                // Находим позицию последней цифры в новом значении
                let digitCount = 0;
                for (let i = 0; i < newValue.length; i++) {
                    if (/\d/.test(newValue[i])) {
                        digitCount++;
                        // При вводе курсор должен быть после последней введенной цифры
                        if (digitCount === digitsAfterInput) {
                            newCursorPosition = i + 1;
                            break;
                        }
                    }
                }
            }
            
            this.setSelectionRange(newCursorPosition, newCursorPosition);
            validatePhone(this);
        });
        
        // Обработка вставки
        phoneInput.addEventListener('paste', function(e) {
            e.preventDefault();
            const pastedText = (e.clipboardData || window.clipboardData).getData('text');
            this.value = formatPhoneNumber(pastedText);
            validatePhone(this);
        });
        
        // Обработка удаления (backspace, delete)
        phoneInput.addEventListener('keydown', function(e) {
            // Разрешаем удаление, навигацию и спец. клавиши
            if ([8, 9, 27, 13, 46, 35, 36, 37, 38, 39, 40].indexOf(e.keyCode) !== -1 ||
                (e.keyCode === 65 && e.ctrlKey === true) ||
                (e.keyCode >= 35 && e.keyCode <= 40)) {
                return;
            }
            
            // Блокируем ввод нецифровых символов
            if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
                e.preventDefault();
            }
        });
    }
    
    // File upload validation
    if (fileUpload) {
        fileUpload.addEventListener('change', function() {
            validateFile(this);
        });
    }
    
    // Dynamic delivery address fields
    deliveryRadios.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.value === 'delivery' || this.value === 'post') {
                deliveryAddress.style.display = 'block';
                addressField.setAttribute('required', 'required');
            } else {
                deliveryAddress.style.display = 'none';
                addressField.removeAttribute('required');
                addressField.value = '';
                clearError('addressError');
            }
            // Обновление итоговой суммы при изменении доставки
            if (typeof window.updateCartTotal === 'function') {
                window.updateCartTotal();
            }
        });
    });
    
    // Add certificate functionality
    if (addCertificateBtn) {
        addCertificateBtn.addEventListener('click', function() {
            const certificateItem = document.createElement('div');
            certificateItem.className = 'certificate-item';
            certificateItem.innerHTML = `
                <div class="form-group">
                    <label for="certificateType${certificateCount}" class="form-label">Тип сертификата</label>
                    <input type="text" id="certificateType${certificateCount}" name="certificateType[]" class="form-input">
                </div>
                <div class="form-group">
                    <label for="certificateNumber${certificateCount}" class="form-label">Номер сертификата</label>
                    <input type="text" id="certificateNumber${certificateCount}" name="certificateNumber[]" class="form-input">
                </div>
            `;
            // Вставляем перед кнопкой добавления
            certificatesContainer.insertBefore(certificateItem, addCertificateBtn);
            certificateCount++;
        });
    }
    
    // Переключатель сертификатов
    const certificatesToggle = document.getElementById('certificatesToggle');
    if (certificatesToggle && certificatesContainer) {
        certificatesToggle.addEventListener('click', function() {
            const isHidden = certificatesContainer.style.display === 'none';
            certificatesContainer.style.display = isHidden ? 'block' : 'none';
            const icon = this.querySelector('.certificates-toggle__icon');
            if (icon) {
                icon.textContent = isHidden ? '▲' : '▼';
            }
        });
    }
    
    // Form submission
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Проверка наличия отмеченных товаров в корзине
            if (typeof cart !== 'undefined') {
                const selectedItems = cart.getSelectedItems();
                if (selectedItems.length === 0) {
                    alert('Выберите товары для покупки, отметив их галочкой.');
                    return;
                }
            }
            
            // Validate all fields
            let isValid = true;
            inputs.forEach(input => {
                if (!validateField(input)) {
                    isValid = false;
                }
            });
            
            // Validate delivery address if needed
            if (deliveryRadios && Array.from(deliveryRadios).some(r => r.checked && (r.value === 'delivery' || r.value === 'post'))) {
                if (addressField && !addressField.value.trim()) {
                    showError('addressError', 'Укажите адрес доставки');
                    isValid = false;
                }
            }
            
            if (isValid) {
                showModal(confirmModal);
            } else {
                // Scroll to first error
                const firstError = form.querySelector('.form-input:invalid, .form-select:invalid, .form-textarea:invalid');
                if (firstError) {
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    firstError.focus();
                }
            }
        });
    }
    
    // Modal handlers
    if (confirmBtn) {
        confirmBtn.addEventListener('click', function() {
            hideModal(confirmModal);
            // Simulate form submission
            setTimeout(() => {
                hideModal(successModal);
                showModal(successModal);
                
                // Сохранение заказа в личный кабинет
                if (typeof account !== 'undefined' && account.isLoggedIn() && typeof cart !== 'undefined') {
                    const selectedItems = cart.getSelectedItems();
                    const subtotal = cart.getSelectedTotalPrice();
                    const formData = new FormData(form);
                    
                    // Расчет стоимости доставки
                    const deliveryType = formData.get('delivery');
                    let deliveryCost = 0;
                    if (deliveryType === 'delivery') {
                        deliveryCost = 500;
                    } else if (deliveryType === 'post') {
                        deliveryCost = 300;
                    }
                    
                    // Расчет стоимости дополнительных услуг
                    const warrantyCheckbox = form.querySelector('input[name="options"][value="warranty"]');
                    const insuranceCheckbox = form.querySelector('input[name="options"][value="insurance"]');
                    const installationCheckbox = form.querySelector('input[name="options"][value="installation"]');
                    
                    let servicesCost = 0;
                    if (warrantyCheckbox && warrantyCheckbox.checked) {
                        servicesCost += subtotal * 0.15;
                    }
                    if (insuranceCheckbox && insuranceCheckbox.checked) {
                        servicesCost += subtotal * 0.05;
                    }
                    if (installationCheckbox && installationCheckbox.checked) {
                        servicesCost += 2000;
                    }
                    
                    const totalPrice = subtotal + deliveryCost + Math.round(servicesCost);
                    
                    // Убеждаемся, что в items есть все необходимые данные, включая изображения
                    const itemsWithImages = selectedItems.map(item => {
                        const product = typeof getProductById !== 'undefined' ? getProductById(item.id) : null;
                        return {
                            id: item.id,
                            name: item.name,
                            price: item.price,
                            quantity: item.quantity,
                            image: item.image || (product ? product.image : '')
                        };
                    });
                    
                    const orderData = {
                        items: itemsWithImages,
                        subtotal: subtotal,
                        delivery: deliveryType,
                        deliveryCost: deliveryCost,
                        servicesCost: Math.round(servicesCost),
                        total: totalPrice,
                        address: formData.get('address') || '',
                        comment: formData.get('comment') || ''
                    };
                    
                    account.addOrder(orderData);
                }
                
                // Удаление только отмеченных товаров из корзины после успешного заказа
                if (typeof cart !== 'undefined') {
                    const selectedItems = cart.getSelectedItems();
                    selectedItems.forEach(item => {
                        cart.removeItem(item.id);
                    });
                }
                
                form.reset();
                certificateCount = 1;
                const certificatesContainerEl = document.getElementById('certificatesContainer');
                if (certificatesContainerEl) {
                    certificatesContainerEl.innerHTML = `
                        <div class="certificate-item">
                            <div class="form-group">
                                <label for="certificateType0" class="form-label">Тип сертификата</label>
                                <input type="text" id="certificateType0" name="certificateType[]" class="form-input">
                            </div>
                            <div class="form-group">
                                <label for="certificateNumber0" class="form-label">Номер сертификата</label>
                                <input type="text" id="certificateNumber0" name="certificateNumber[]" class="form-input">
                            </div>
                        </div>
                        <button type="button" class="btn btn--outline" id="addCertificateBtn">+ Добавить еще один сертификат</button>
                    `;
                    certificatesContainerEl.style.display = 'none';
                    // Пересоздаем обработчик для кнопки добавления сертификата
                    const addCertBtn = document.getElementById('addCertificateBtn');
                    if (addCertBtn) {
                        addCertBtn.addEventListener('click', function() {
                            const certificateItem = document.createElement('div');
                            certificateItem.className = 'certificate-item';
                            certificateItem.innerHTML = `
                                <div class="form-group">
                                    <label for="certificateType${certificateCount}" class="form-label">Тип сертификата</label>
                                    <input type="text" id="certificateType${certificateCount}" name="certificateType[]" class="form-input">
                                </div>
                                <div class="form-group">
                                    <label for="certificateNumber${certificateCount}" class="form-label">Номер сертификата</label>
                                    <input type="text" id="certificateNumber${certificateCount}" name="certificateNumber[]" class="form-input">
                                </div>
                            `;
                            certificatesContainerEl.insertBefore(certificateItem, addCertBtn);
                            certificateCount++;
                        });
                    }
                }
                deliveryAddress.style.display = 'none';
                addressField.removeAttribute('required');
                // Обновление итоговой суммы после сброса формы
                if (typeof updateCartTotal === 'function') {
                    updateCartTotal();
                }
            }, 300);
        });
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', function() {
            hideModal(confirmModal);
        });
    }
    
    if (modalClose) {
        modalClose.addEventListener('click', function() {
            hideModal(confirmModal);
        });
    }
    
    if (successModalClose) {
        successModalClose.addEventListener('click', function() {
            hideModal(successModal);
        });
    }
    
    if (okBtn) {
        okBtn.addEventListener('click', function() {
            hideModal(successModal);
            // Перенаправление в корзину после успешного заказа
            window.location.href = 'cart.html';
        });
    }
    
    // Close modal on overlay click
    [confirmModal, successModal].forEach(modal => {
        if (modal) {
            const overlay = modal.querySelector('.modal__overlay');
            if (overlay) {
                overlay.addEventListener('click', function() {
                    hideModal(modal);
                });
            }
        }
    });
    
    // Close modal on Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            hideModal(confirmModal);
            hideModal(successModal);
        }
    });
    
    /**
     * Функции валидации полей формы
     */
    
    /**
     * Валидация любого поля формы
     * Использует встроенную валидацию HTML5 и выводит ошибки
     * @param {HTMLElement} field - Поле для валидации
     * @returns {boolean} true если поле валидно, false если есть ошибки
     */
    function validateField(field) {
        // Формируем ID элемента для отображения ошибки (id поля + "Error")
        const errorId = field.id + 'Error';
        const errorElement = document.getElementById(errorId);
        // Получаем сообщение об ошибке из атрибута data-error или используем стандартное
        const errorMessage = field.getAttribute('data-error') || 'Поле обязательно для заполнения';
        
        // Если поле валидно (прошло все проверки HTML5)
        if (field.validity.valid) {
            clearError(errorId);
            return true;
        } else {
            // Определяем тип ошибки и показываем соответствующее сообщение
            if (field.validity.valueMissing) {
                // Поле пустое
                showError(errorId, errorMessage);
            } else if (field.validity.tooShort) {
                // Поле слишком короткое
                showError(errorId, errorMessage || `Минимальная длина: ${field.minLength} символов`);
            } else if (field.validity.patternMismatch) {
                // Значение не соответствует паттерну
                showError(errorId, errorMessage || 'Неверный формат');
            } else {
                // Другие типы ошибок
                showError(errorId, errorMessage);
            }
            return false;
        }
    }
    
    /**
     * Валидация email адреса
     * Проверяет формат email с помощью регулярного выражения
     * @param {HTMLElement} field - Поле с email
     * @returns {boolean} true если email валиден, false если нет
     */
    function validateEmail(field) {
        const errorId = 'emailError';
        // Регулярное выражение для проверки формата email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        // Если поле заполнено, проверяем формат
        if (field.value && !emailRegex.test(field.value)) {
            showError(errorId, 'Введите корректный email адрес');
            return false;
        } else {
            clearError(errorId);
            return true;
        }
    }
    
    /**
     * Валидация пароля
     * Проверяет минимальную длину пароля (8 символов)
     * @param {HTMLElement} field - Поле с паролем
     * @returns {boolean} true если пароль валиден, false если нет
     */
    function validatePassword(field) {
        const errorId = 'passwordError';
        
        // Проверяем минимальную длину пароля
        if (field.value.length < 8) {
            showError(errorId, 'Пароль должен содержать минимум 8 символов');
            return false;
        } else {
            clearError(errorId);
            return true;
        }
    }
    
    /**
     * Валидация номера телефона
     * Проверяет, что номер содержит ровно 11 цифр (7 + 10)
     * @param {HTMLElement} field - Поле с номером телефона
     * @returns {boolean} true если номер валиден, false если нет
     */
    function validatePhone(field) {
        const errorId = 'phoneError';
        // Извлекаем только цифры из значения поля
        const numbers = field.value.replace(/\D/g, '');
        // Регулярное выражение для проверки формата (7 + 10 цифр)
        const phoneRegex = /^7\d{10}$/;
        
        // Если поле заполнено, проверяем формат и длину
        if (field.value && (!phoneRegex.test(numbers) || numbers.length !== 11)) {
            showError(errorId, 'Введите корректный номер телефона (11 цифр)');
            return false;
        } else {
            clearError(errorId);
            return true;
        }
    }
    
    /**
     * Валидация загружаемого файла
     * Проверяет размер файла (максимум 5 МБ)
     * @param {HTMLElement} field - Поле для загрузки файла
     * @returns {boolean} true если файл валиден или поле пустое, false если размер превышен
     */
    function validateFile(field) {
        const errorId = 'fileError';
        const maxSize = 5 * 1024 * 1024; // 5 МБ в байтах
        
        // Если файл выбран
        if (field.files.length > 0) {
            const file = field.files[0];
            // Проверяем размер файла
            if (file.size > maxSize) {
                showError(errorId, 'Размер файла не должен превышать 5 МБ');
                return false;
            } else {
                clearError(errorId);
                return true;
            }
        } else {
            // Если файл не выбран, это не ошибка (поле необязательное)
            clearError(errorId);
            return true;
        }
    }
    
    /**
     * Вспомогательные функции для работы с ошибками и модальными окнами
     */
    
    /**
     * Показ сообщения об ошибке
     * @param {string} errorId - ID элемента для отображения ошибки
     * @param {string} message - Текст сообщения об ошибке
     */
    function showError(errorId, message) {
        const errorElement = document.getElementById(errorId);
        if (errorElement) {
            errorElement.textContent = message;
        }
    }
    
    /**
     * Очистка сообщения об ошибке
     * @param {string} errorId - ID элемента с ошибкой
     */
    function clearError(errorId) {
        const errorElement = document.getElementById(errorId);
        if (errorElement) {
            errorElement.textContent = '';
        }
    }
    
    /**
     * Показ модального окна
     * Добавляет класс 'active' и блокирует прокрутку страницы
     * @param {HTMLElement} modal - Элемент модального окна
     */
    function showModal(modal) {
        if (modal) {
            modal.classList.add('active');
            // Блокируем прокрутку страницы при открытом модальном окне
            document.body.style.overflow = 'hidden';
        }
    }
    
    /**
     * Скрытие модального окна
     * Убирает класс 'active' и восстанавливает прокрутку страницы
     * @param {HTMLElement} modal - Элемент модального окна
     */
    function hideModal(modal) {
        if (modal) {
            modal.classList.remove('active');
            // Восстанавливаем прокрутку страницы
            document.body.style.overflow = '';
        }
    }
});

