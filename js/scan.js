const config = {
    rates: {
        bw: { a4: 10, a3: 35 },
        color: { a4: 20, a3: 50 }
    },
    apiUrl: 'send_mail.php'
};

// Дополнительные стоимости для типа документа
const documentTypePrices = {
    'a4_bw': {
        'copy': 0,
        'coloring': 10,
        'paper': 10,
        'tablet': 15,
        'banana': 20
    },
    'a4_color': {
        'copy': 0,
        'coloring': 5,
        'paper': 10,
        'tablet': 15,
        'banana': 40
    },
    'a3_bw': {
        'copy': 0,
        'coloring': 5,
        'paper': 25,
        'tablet': 55
    },
    'a3_color': {
        'copy': 0,
        'coloring': 10,
        'paper': 15,
        'tablet': 50
    }
};

const elements = {
    formatRadios: document.querySelectorAll('input[name="format"]'),
    copiesInput: document.getElementById('copies-input'),
    pagesInput: document.getElementById('pages-input'),
    colorRadios: document.querySelectorAll('input[name="color"]'),
    scanFileInput: document.getElementById('scan-file-input'),
    priceDisplay: document.getElementById('price-display'),
    phoneInput: document.getElementById('phone-input'),
    orderBtn: document.getElementById('order-btn'),
    phoneError: document.getElementById('phone-error'),
    location: document.querySelector('.location-select'),
};

// Секции для разных типов документов
const documentSections = {
    'a4_bw': document.getElementById('document-type-a4-bw'),
    'a4_color': document.getElementById('document-type-a4-color'),
    'a3_bw': document.getElementById('document-type-a3-bw'),
    'a3_color': document.getElementById('document-type-a3-color')
};

// Массив с путями к фотографиям для сканирования/копирования (4 фотографии)
const images = [
    'src/scan1.jpg',
    'src/scan2.jpg',
    'src/scan3.jpg',
    'src/scan4.jpg'
];
let currentIndex = 0;
let total = 0;
let selectedFormat = 'a4';
let selectedDocumentType = 'copy';
let currentDocumentTypeExtra = 0;

// Функция для предзагрузки и оптимизации изображений
function preloadImages(imageUrls, callback) {
    let loadedCount = 0;
    const totalImages = imageUrls.length;
    const loadedImages = [];
    
    imageUrls.forEach((url, index) => {
        const img = new Image();
        img.onload = function() {
            loadedCount++;
            loadedImages[index] = img;
            if (loadedCount === totalImages && callback) {
                callback(loadedImages);
            }
        };
        img.onerror = function() {
            loadedCount++;
            console.error('Ошибка загрузки изображения:', url);
            if (loadedCount === totalImages && callback) {
                callback(loadedImages);
            }
        };
        img.src = url;
    });
}

// Функция для создания оптимизированного изображения с фиксированным размером
function createOptimizedImage(img, targetWidth, targetHeight, callback) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    
    const scale = Math.max(targetWidth / img.width, targetHeight / img.height);
    const x = (targetWidth - img.width * scale) / 2;
    const y = (targetHeight - img.height * scale) / 2;
    
    ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
    
    callback(canvas.toDataURL('image/jpeg', 0.9));
}

// Инициализация галереи с одинаковыми размерами
function initGallery() {
    const thumbnailContainer = document.getElementById('thumbnail-container');
    if (!thumbnailContainer) return;
    
    thumbnailContainer.innerHTML = '';
    
    preloadImages(images, (loadedImages) => {
        images.forEach((image, index) => {
            const thumb = document.createElement('img');
            const imgObj = loadedImages[index];
            
            if (imgObj) {
                createOptimizedImage(imgObj, 180, 90, (optimizedSrc) => {
                    thumb.src = optimizedSrc;
                });
            } else {
                thumb.src = image;
            }
            
            thumb.className = 'thumbnail';
            thumb.alt = `Миниатюра ${index + 1}`;
            thumb.dataset.index = index;
            
            if (index === 0) {
                thumb.classList.add('active');
                if (imgObj) {
                    createOptimizedImage(imgObj, 1200, 550, (optimizedSrc) => {
                        const mainImage = document.getElementById('main-image');
                        if (mainImage) {
                            mainImage.src = optimizedSrc;
                        }
                    });
                } else {
                    const mainImage = document.getElementById('main-image');
                    if (mainImage) {
                        mainImage.src = image;
                    }
                }
            }
            
            thumb.addEventListener('click', function () {
                changeImage(index, loadedImages);
            });
            
            thumbnailContainer.appendChild(thumb);
        });
    });
}

function changeImage(index, loadedImages) {
    currentIndex = index;
    const mainImage = document.getElementById('main-image');
    
    if (mainImage && loadedImages && loadedImages[currentIndex]) {
        createOptimizedImage(loadedImages[currentIndex], 1200, 550, (optimizedSrc) => {
            mainImage.src = optimizedSrc;
        });
    } else if (mainImage) {
        mainImage.src = images[currentIndex];
    }
    
    const thumbnails = document.querySelectorAll('.thumbnail');
    thumbnails.forEach((thumb, i) => {
        thumb.classList.toggle('active', i === currentIndex);
    });
}

function nextImage() {
    const newIndex = (currentIndex + 1) % images.length;
    preloadImages(images, (loadedImages) => {
        changeImage(newIndex, loadedImages);
    });
}

function prevImage() {
    const newIndex = (currentIndex - 1 + images.length) % images.length;
    preloadImages(images, (loadedImages) => {
        changeImage(newIndex, loadedImages);
    });
}

// Функция для отображения/скрытия блоков типа документа
function toggleDocumentTypeSections() {
    const format = document.querySelector('input[name="format"]:checked').value;
    const color = document.querySelector('input[name="color"]:checked').value;
    
    // Скрываем все секции
    Object.values(documentSections).forEach(section => {
        if (section) section.style.display = 'none';
    });
    
    // Показываем нужную секцию
    const key = `${format}_${color}`;
    if (documentSections[key]) {
        documentSections[key].style.display = 'block';
        console.log(`Показана секция для ${key}`);
        
        // Сбрасываем выбор в новой секции
        const radios = documentSections[key].querySelectorAll('input[type="radio"]');
        if (radios.length > 0 && !Array.from(radios).some(r => r.checked)) {
            radios[0].checked = true;
        }
    }
}

// Получение текущей доплаты за тип документа
function getCurrentDocumentTypeExtra() {
    const format = document.querySelector('input[name="format"]:checked').value;
    const color = document.querySelector('input[name="color"]:checked').value;
    const key = `${format}_${color}`;
    
    const section = documentSections[key];
    if (section && section.style.display !== 'none') {
        const selectedRadio = section.querySelector('input[type="radio"]:checked');
        if (selectedRadio) {
            const value = selectedRadio.value;
            return documentTypePrices[key][value] || 0;
        }
    }
    return 0;
}

// Получение названия выбранного типа документа
function getSelectedDocumentTypeName() {
    const format = document.querySelector('input[name="format"]:checked').value;
    const color = document.querySelector('input[name="color"]:checked').value;
    const key = `${format}_${color}`;
    
    const section = documentSections[key];
    if (section && section.style.display !== 'none') {
        const selectedRadio = section.querySelector('input[type="radio"]:checked');
        if (selectedRadio) {
            const typeNames = {
                'copy': 'Копия',
                'coloring': 'Раскраска',
                'paper': 'Бумага',
                'tablet': 'Планшет',
                'banana': 'Банан 🍌'
            };
            return typeNames[selectedRadio.value] || 'Не выбран';
        }
    }
    return 'Не выбран';
}

// Расчет цены с учетом формата и типа документа
function calculatePrice() {
    const copies = parseInt(elements.copiesInput.value) || 1;
    const pages = parseInt(elements.pagesInput.value) || 1;
    const color = document.querySelector('input[name="color"]:checked').value;
    const format = document.querySelector('input[name="format"]:checked').value;
    
    // Базовая цена за страницу
    let pricePerPage = config.rates[color][format];
    
    // Добавляем стоимость типа документа
    const documentTypeExtra = getCurrentDocumentTypeExtra();
    currentDocumentTypeExtra = documentTypeExtra;
    pricePerPage += documentTypeExtra;
    
    total = copies * pages * pricePerPage;
    
    let formatText = format === 'a4' ? 'А4' : 'А3';
    let colorText = color === 'bw' ? 'ч/б' : 'цветной';
    let extraText = documentTypeExtra > 0 ? ` + ${documentTypeExtra} ₽/шт` : '';
    
    elements.priceDisplay.textContent = `Стоимость заказа: ${total} ₽`;
    return total;
}

// Инициализация обработчиков для секций документа
function initDocumentTypeSections() {
    Object.values(documentSections).forEach(section => {
        if (section) {
            const radios = section.querySelectorAll('input[type="radio"]');
            radios.forEach(radio => {
                radio.addEventListener('change', () => {
                    calculatePrice();
                });
            });
        }
    });
}

// Обновление выбранного формата
function initFormatSelector() {
    elements.formatRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            selectedFormat = radio.value;
            toggleDocumentTypeSections();
            calculatePrice();
        });
    });
}

// Обновление выбранного цвета
function initColorSelector() {
    elements.colorRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            toggleDocumentTypeSections();
            calculatePrice();
        });
    });
}

function validatePhone() {
    if (!elements.phoneInput) return false;
    const digits = elements.phoneInput.value.replace(/\D/g, '');
    return digits.length === 11;
}

function updateFormState() {
    const validPhone = validatePhone();
    if (validPhone) {
        elements.phoneError.style.display = 'none';
        elements.phoneInput.classList.remove('invalid');
    } else {
        elements.phoneError.style.display = 'block';
        elements.phoneInput.classList.add('invalid');
    }
    elements.orderBtn.disabled = !(validPhone && elements.scanFileInput && elements.scanFileInput.files.length > 0);
}

function formatPhoneNumber(value) {
    value = value.replace(/\D/g, '');
    
    if (!value.startsWith('7') && !value.startsWith('+7')) {
        value = '7' + value;
    }
    
    let formattedValue = '+7';
    if (value.length > 1) formattedValue += ' (' + value.substring(1, 4);
    if (value.length > 4) formattedValue += ') ' + value.substring(4, 7);
    if (value.length > 7) formattedValue += '-' + value.substring(7, 9);
    if (value.length > 9) formattedValue += '-' + value.substring(9, 11);
    
    return formattedValue;
}

const getPaymentMethod = () => {
    const paymentRadio = document.querySelector('input[name="payment"]:checked');
    return paymentRadio ? paymentRadio.value : 'cash';
};

function processCardPayment(amount) {
    alert(`Перенаправляем на страницу оплаты ${amount} ₽ картой...`);
}

function showSuccessMessage(data) {
    alert('Заказ успешно отправлен!');
}

function showErrorMessage(error) {
    console.error('Ошибка:', error);
    alert(`Ошибка отправки заказа: ${error.message}`);
}

async function submitOrder() {
    if (!validatePhone() || (elements.scanFileInput && elements.scanFileInput.files.length === 0)) {
        alert('Проверьте телефон и загрузку файла для сканирования');
        return;
    }
    
    const colorValue = document.querySelector('input[name="color"]:checked');
    const formatValue = document.querySelector('input[name="format"]:checked');
    const paymentMethod = getPaymentMethod();
    const formatText = formatValue.value === 'a4' ? 'А4' : 'А3';
    const colorText = colorValue.value === 'color' ? 'цветное' : 'чёрно-белое';
    
    let pricePerPage = config.rates[colorValue.value][formatValue.value];
    const documentTypeName = getSelectedDocumentTypeName();
    const documentTypeExtra = getCurrentDocumentTypeExtra();
    pricePerPage += documentTypeExtra;
    
    const orderData = {
        pageType: 'scan',
        format: formatText,
        copies: elements.copiesInput.value,
        location: elements.location ? elements.location.value : 'Не указано',
        pages: elements.pagesInput.value,
        payment: paymentMethod === 'card' ? 'Картой' : 'Наличные',
        color: colorText,
        documentType: documentTypeName,
        pricePerPage: pricePerPage,
        date: new Date().toLocaleString(),
        total: total,
        phone: elements.phoneInput.value
    };
    
    console.log('Данные заказа:', orderData);
    
    const totalPages = parseInt(orderData.copies) * parseInt(orderData.pages);
    let message = `Заказ успешно оформлен!\n\n📄 Формат: ${orderData.format}\n📑 Копий: ${orderData.copies}\n📄 Страниц в документе: ${orderData.pages}\n📊 Всего страниц: ${totalPages}\n🎨 Цветность: ${orderData.color}`;
    
    if (orderData.documentType !== 'Не выбран') {
        message += `\n📋 Тип документа: ${orderData.documentType}`;
    }
    
    message += `\n💰 Цена за страницу: ${pricePerPage} ₽\n💵 Сумма: ${total} ₽\n\nС вами свяжутся для уточнения деталей.`;
    alert(message);
    
    try {
        const formData = new FormData();
        for (const key in orderData) {
            formData.append(key, orderData[key]);
        }
        if (elements.scanFileInput && elements.scanFileInput.files[0]) {
            formData.append('selFile', elements.scanFileInput.files[0]);
        }
        
        const response = await fetch(config.apiUrl, {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.status === "success") {
            showSuccessMessage(orderData);
        } else {
            throw new Error(result.message || 'Неизвестная ошибка сервера');
        }
    } catch (error) {
        showErrorMessage(error);
    }
    
    if (paymentMethod === 'card') {
        processCardPayment(total);
    }
}

// Инициализация событий
function initEventListeners() {
    const mainImage = document.getElementById('main-image');
    if (mainImage) {
        mainImage.addEventListener('click', nextImage);
    }
    
    document.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowRight') nextImage();
        else if (event.key === 'ArrowLeft') prevImage();
    });
    
    if (elements.phoneInput) {
        elements.phoneInput.addEventListener('input', function (e) {
            this.value = formatPhoneNumber(this.value);
            updateFormState();
        });
    }
    
    if (elements.copiesInput) {
        elements.copiesInput.addEventListener('input', calculatePrice);
    }
    if (elements.pagesInput) {
        elements.pagesInput.addEventListener('input', calculatePrice);
    }
    
    elements.colorRadios.forEach(r => r.addEventListener('change', calculatePrice));
    elements.formatRadios.forEach(r => r.addEventListener('change', calculatePrice));
    
    if (elements.phoneInput) {
        elements.phoneInput.addEventListener('input', updateFormState);
    }
    if (elements.scanFileInput) {
        elements.scanFileInput.addEventListener('change', updateFormState);
    }
    
    if (elements.orderBtn) {
        elements.orderBtn.addEventListener('click', submitOrder);
    }
    
    document.querySelectorAll('.info-header').forEach(header => {
        header.addEventListener('click', () => {
            const section = header.parentElement;
            const icon = header.querySelector('.toggle-icon');
            
            if (section) {
                section.classList.toggle('active');
            }
            if (icon) {
                icon.textContent = section.classList.contains('active') ? '-' : '+';
            }
        });
    });
}

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM загружен, инициализация...');
    
    initGallery();
    initFormatSelector();
    initColorSelector();
    initDocumentTypeSections();
    toggleDocumentTypeSections();
    calculatePrice();
    initEventListeners();
});