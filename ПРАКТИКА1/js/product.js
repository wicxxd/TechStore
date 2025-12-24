/**
 * Функционал страницы товара с увеличением изображений и отзывами
 * Этот файл обеспечивает:
 * - Увеличение изображений товара в модальном окне
 * - Навигацию между изображениями товара
 * - Управление количеством товара для добавления в корзину
 * - Отображение отзывов и характеристик товара
 */
document.addEventListener('DOMContentLoaded', function() {
    // Получаем элементы страницы товара
    const mainImage = document.getElementById('mainImage');              // Главное изображение товара
    const thumbnailsContainer = document.getElementById('thumbnailsContainer');  // Контейнер миниатюр
    const quantityInput = document.getElementById('quantity');           // Поле ввода количества
    const decreaseBtn = document.getElementById('decreaseBtn');          // Кнопка уменьшения количества
    const increaseBtn = document.getElementById('increaseBtn');          // Кнопка увеличения количества
    const zoomContainer = document.getElementById('zoomContainer');      // Контейнер для увеличения
    const zoomModal = document.getElementById('zoomModal');              // Модальное окно увеличения
    const zoomModalImage = document.getElementById('zoomModalImage');    // Изображение в модальном окне
    const zoomModalClose = document.getElementById('zoomModalClose');    // Кнопка закрытия модального окна
    const zoomModalPrev = document.getElementById('zoomModalPrev');      // Кнопка предыдущего изображения
    const zoomModalNext = document.getElementById('zoomModalNext');      // Кнопка следующего изображения
    
    let currentProduct = null;           // Текущий товар на странице
    let zoomModalCurrentIndex = 0;       // Индекс текущего изображения в модальном окне
    let zoomModalImages = [];            // Массив всех изображений товара
    
    /**
     * Инициализация функционала увеличения изображений
     * Открывает модальное окно с увеличенным изображением по клику
     */
    function initZoom() {
        if (!mainImage || !zoomContainer) return;
        
        const img = mainImage;
        const container = zoomContainer;
        
        // Click to open full zoom
        container.addEventListener('click', function(e) {
            if (e.target === img || e.target === container) {
                openZoomModal();
            }
        });
    }
    
    // Open zoom modal with current image
    function openZoomModal() {
        if (!zoomModal || !zoomModalImage) return;
        
        // Get all images from thumbnails or use main image
        zoomModalImages = [];
        if (thumbnailsContainer) {
            const thumbnails = thumbnailsContainer.querySelectorAll('.thumbnail');
            thumbnails.forEach(thumb => {
                const imgSrc = thumb.getAttribute('data-image');
                if (imgSrc) {
                    zoomModalImages.push(imgSrc);
                }
            });
        }
        
        // If no thumbnails, use main image
        if (zoomModalImages.length === 0 && mainImage) {
            zoomModalImages.push(mainImage.src);
        }
        
        // Find current index
        if (mainImage && zoomModalImages.length > 0) {
            zoomModalCurrentIndex = zoomModalImages.findIndex(src => src === mainImage.src);
            if (zoomModalCurrentIndex === -1) {
                zoomModalCurrentIndex = 0;
            }
        }
        
        // Update zoom modal image
        if (zoomModalImages.length > 0) {
            zoomModalImage.src = zoomModalImages[zoomModalCurrentIndex];
            zoomModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            updateZoomModalNavigation();
        }
    }
    
    // Update zoom modal navigation buttons visibility
    function updateZoomModalNavigation() {
        if (!zoomModalPrev || !zoomModalNext) return;
        
        const hasMultipleImages = zoomModalImages.length > 1;
        if (hasMultipleImages) {
            zoomModalPrev.classList.remove('hidden');
            zoomModalNext.classList.remove('hidden');
        } else {
            zoomModalPrev.classList.add('hidden');
            zoomModalNext.classList.add('hidden');
        }
    }
    
    // Navigate to previous image in zoom modal
    function zoomModalGoPrev() {
        if (zoomModalImages.length === 0) return;
        zoomModalCurrentIndex = (zoomModalCurrentIndex - 1 + zoomModalImages.length) % zoomModalImages.length;
        if (zoomModalImage) {
            zoomModalImage.src = zoomModalImages[zoomModalCurrentIndex];
        }
    }
    
    // Navigate to next image in zoom modal
    function zoomModalGoNext() {
        if (zoomModalImages.length === 0) return;
        zoomModalCurrentIndex = (zoomModalCurrentIndex + 1) % zoomModalImages.length;
        if (zoomModalImage) {
            zoomModalImage.src = zoomModalImages[zoomModalCurrentIndex];
        }
    }
    
    // Close zoom modal
    function closeZoomModal() {
        if (zoomModal) {
            zoomModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }
    
    if (zoomModalClose) {
        zoomModalClose.addEventListener('click', function(e) {
            e.stopPropagation();
            closeZoomModal();
        });
    }
    
    // Navigation buttons
    if (zoomModalPrev) {
        zoomModalPrev.addEventListener('click', function(e) {
            e.stopPropagation();
            zoomModalGoPrev();
        });
    }
    
    if (zoomModalNext) {
        zoomModalNext.addEventListener('click', function(e) {
            e.stopPropagation();
            zoomModalGoNext();
        });
    }
    
    if (zoomModal) {
        zoomModal.addEventListener('click', function(e) {
            // Close on background click, but not on navigation buttons or image
            if (e.target === zoomModal || e.target === zoomModalImage) {
                closeZoomModal();
            }
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', function(e) {
            if (!zoomModal.classList.contains('active')) return;
            
            if (e.key === 'Escape') {
                closeZoomModal();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                zoomModalGoPrev();
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                zoomModalGoNext();
            }
        });
    }
    
    // Thumbnail click handler
    if (thumbnailsContainer) {
        thumbnailsContainer.addEventListener('click', function(e) {
            if (e.target.classList.contains('thumbnail')) {
                const newImageSrc = e.target.getAttribute('data-image');
                const index = parseInt(e.target.getAttribute('data-index')) || 0;
                if (newImageSrc && mainImage) {
                    mainImage.src = newImageSrc;
                    mainImage.alt = e.target.alt;
                    
                    // Update active thumbnail
                    thumbnailsContainer.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
                    e.target.classList.add('active');
                }
            }
        });
    }
    
    // Quantity selector
    if (quantityInput && decreaseBtn && increaseBtn) {
        decreaseBtn.addEventListener('click', function() {
            const currentValue = parseInt(quantityInput.value) || 1;
            if (currentValue > 1) {
                quantityInput.value = currentValue - 1;
            }
        });
        
        increaseBtn.addEventListener('click', function() {
            const currentValue = parseInt(quantityInput.value) || 1;
            const maxValue = parseInt(quantityInput.max) || 10;
            if (currentValue < maxValue) {
                quantityInput.value = currentValue + 1;
            }
        });
        
        // Validate quantity input
        quantityInput.addEventListener('change', function() {
            const value = parseInt(this.value);
            const min = parseInt(this.min) || 1;
            const max = parseInt(this.max) || 10;
            
            if (isNaN(value) || value < min) {
                this.value = min;
            } else if (value > max) {
                this.value = max;
            }
        });
    }
    
    // Load product data and initialize
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    
    if (productId && typeof getProductById === 'function') {
        currentProduct = getProductById(productId);
        
        if (currentProduct && mainImage) {
            // Initialize zoom after image loads
            mainImage.addEventListener('load', function() {
                initZoom();
            });
            
            // If image already loaded
            if (mainImage.complete) {
                initZoom();
            }
        }
    } else {
        initZoom();
    }
    
    // Render reviews
    function renderReviews(product) {
        const reviewsSection = document.getElementById('reviewsSection');
        const reviewsList = document.getElementById('reviewsList');
        const reviewsRatingValue = document.getElementById('reviewsRatingValue');
        const reviewsRatingStars = document.getElementById('reviewsRatingStars');
        const reviewsRatingCount = document.getElementById('reviewsRatingCount');
        
        if (!reviewsSection || !product) return;
        
        if (product.reviews && product.reviews.length > 0) {
            reviewsSection.style.display = 'block';
            
            if (reviewsRatingValue) {
                reviewsRatingValue.textContent = product.rating.toFixed(1);
            }
            
            if (reviewsRatingStars) {
                const fullStars = Math.floor(product.rating);
                const hasHalfStar = product.rating % 1 >= 0.5;
                reviewsRatingStars.innerHTML = 
                    '★'.repeat(fullStars) + 
                    (hasHalfStar ? '½' : '') + 
                    '☆'.repeat(5 - fullStars - (hasHalfStar ? 1 : 0));
            }
            
            if (reviewsRatingCount) {
                const count = product.reviewsCount;
                reviewsRatingCount.textContent = `${count} ${count === 1 ? 'отзыв' : count < 5 ? 'отзыва' : 'отзывов'}`;
            }
            
            if (reviewsList) {
                reviewsList.innerHTML = '';
                product.reviews.forEach(review => {
                    const reviewItem = document.createElement('div');
                    reviewItem.className = 'review-item';
                    reviewItem.innerHTML = `
                        <div class="review-item__header">
                            <div class="review-item__author">${review.author}</div>
                            <div class="review-item__date">${review.date}</div>
                        </div>
                        <div class="review-item__rating">
                            ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}
                        </div>
                        <div class="review-item__text">${review.text}</div>
                    `;
                    reviewsList.appendChild(reviewItem);
                });
            }
        } else {
            reviewsSection.style.display = 'none';
        }
    }
    
    // Render reviews if product is loaded
    if (currentProduct) {
        renderReviews(currentProduct);
    }
    
    // Also render reviews when product is loaded from product.html script
    setTimeout(() => {
        if (productId && typeof getProductById === 'function') {
            const product = getProductById(productId);
            if (product) {
                renderReviews(product);
            }
        }
    }, 100);
});
