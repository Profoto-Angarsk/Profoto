const config = {
    rates: { bw: 10, color: 30 },
    apiUrl: 'send_mail.php'
};

const elements = {
    formatOptions: document.querySelectorAll('.format-option'),
    pagesInput: document.getElementById('pages-input'),
    location: document.querySelector('.location-select'),
    quantityInput: document.getElementById('quantity-input'),
    selFotoInput: document.getElementById('foto-input'),
    priceElement: document.getElementById('price-display'),
    phoneInput: document.getElementById('phone-input'),
    orderBtn: document.getElementById('order-btn'),
    phoneError: document.getElementById('phone-error')
};

// Массив с путями к фотографиям
const images = [
    '../src/photo1.jpg',
    '../src/photo2.jpg',
    '../src/photo3.jpg',
    '../src/photo4.jpg',
    '../src/photo5.jpg',
    '../src/photo6.jpg'
];
let currentIndex = 0;

// Инициализация галереи
function initGallery() {
    const thumbnailContainer = document.getElementById('thumbnail-container');
    if (!thumbnailContainer) return;
    
    images.forEach((image, index) => {
        const thumb = document.createElement('img');
        thumb.src = image;
        thumb.className = 'thumbnail';
        thumb.alt = `Миниатюра ${index + 1}`;
        thumb.dataset.index = index;
        
        if (index === 0) {
            thumb.classList.add('active');
        }
        
        thumb.addEventListener('click', function () {
            changeImage(index);
        });
        
        thumbnailContainer.appendChild(thumb);
    });
}

// Функции для работы галереи
function changeImage(index) {
    currentIndex = index;
    const mainImage = document.getElementById('main-image');
    if (mainImage) {
        mainImage.src = images[currentIndex];
    }
    
    const thumbnails = document.querySelectorAll('.thumbnail');
    thumbnails.forEach((thumb, i) => {
        thumb.classList.toggle('active', i === currentIndex);
    });
}

function nextImage() {
    currentIndex = (currentIndex + 1) % images.length;
    changeImage(currentIndex);
}

function prevImage() {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    changeImage(currentIndex);
}

// Калькулятор стоимости
const formatPrices = {
    "10×15 (А6)": 22,
    "15×21 (А5)": 45,
    "21×30 (А4)": 80,
    "30×40 (А3)": 270
};

// Цены для дополнительных типов бумаги (дополнительная стоимость) - только для А6, А5, А4
const premiumPaperPrices = {
    "magnetic": { // Магнитная
        "10×15 (А6)": 178,
        "15×21 (А5)": 255,
        "21×30 (А4)": 420
    },
    "sticker": { // Самоклеящаяся
        "10×15 (А6)": 38,
        "15×21 (А5)": 25,
        "21×30 (А4)": 20
    },
    "transparent": { // Прозрачная пленка
        "10×15 (А6)": 38,
        "15×21 (А5)": 25,
        "21×30 (А4)": 20
    }
};

// Цены для фото на холсте (для А4 и А3)
const canvasPrices = {
    "21×30 (А4)": 400,  // А4 - 500 руб
    "30×40 (А3)": 500   // А3 - 800 руб
};

// Цены для дополнительных типов бумаги А4 (матовая/глянцевая)
const a4PaperTypePrices = {
    "standard": 0,       // Обычная (стандартная) - без доплаты
    "thin": -10,         // Тонкая (108 гр) - дешевле на 10 руб
    "double_sided": 60,  // 2-х сторонняя +60 руб
    "designer_embossed": 40,  // Дизайнерская с тиснением +40 руб
    "designer_double_sided": 100  // Дизайнерская 2-сторонняя с тиснением +100 руб
};

let selectedFormat = "10×15 (А6)";
let quantity = 1;
let totalPrice = 22;
let isBulkOrder = false;
let selectedPaperType = "matte"; // matte, glossy, magnetic, sticker, transparent, canvas
let selectedA4PaperType = "standard"; // Выбранный тип для А4 (только один)

// Получаем элементы
const bulkCheckboxDiv = document.getElementById('bulk-discount-checkbox');
const bulkCheckbox = document.getElementById('bulk-discount');
const standardPaperDiv = document.getElementById('standard-paper-options');
const premiumPaperDiv = document.getElementById('premium-paper-options');
const a4PaperTypesDiv = document.getElementById('a4-paper-types');
const canvasOptionDiv = document.getElementById('canvas-option');

// Функция для отображения/скрытия опции "Фото на холсте"
function toggleCanvasOption() {
    if (!canvasOptionDiv) return;
    
    // Показываем опцию "Фото на холсте" только для форматов А4 и А3
    const showCanvas = selectedFormat === "21×30 (А4)" || selectedFormat === "30×40 (А3)";
    
    if (showCanvas) {
        canvasOptionDiv.style.display = 'block';
        console.log('Опция "Фото на холсте" показана (формат:', selectedFormat, ')');
    } else {
        canvasOptionDiv.style.display = 'none';
        // Если выбран не А4/А3 и был выбран холст - сбрасываем на матовую
        if (selectedPaperType === 'canvas') {
            const matteRadio = document.querySelector('input[name="paper"][value="matte"]');
            if (matteRadio) {
                matteRadio.checked = true;
                selectedPaperType = 'matte';
            }
        }
        console.log('Опция "Фото на холсте" скрыта');
    }
}

// Функция для установки радио-кнопки "Обычная" по умолчанию
function setDefaultA4PaperType() {
    const standardRadio = document.querySelector('input[name="a4_paper_type"][value="standard"]');
    if (standardRadio && !standardRadio.checked) {
        standardRadio.checked = true;
    }
    selectedA4PaperType = "standard";
}

// Функция для отображения/скрытия блока с типами бумаги для А4
function toggleA4PaperTypes() {
    if (!a4PaperTypesDiv) return;
    
    // Показываем блок только для формата А4 И для стандартной бумаги (матовая или глянцевая) И НЕ для холста
    const showA4Types = selectedFormat === "21×30 (А4)" && 
                        (selectedPaperType === 'matte' || selectedPaperType === 'glossy') &&
                        selectedPaperType !== 'canvas';
    
    if (showA4Types) {
        a4PaperTypesDiv.style.display = 'block';
        console.log('Блок типов бумаги А4 показан');
    } else {
        a4PaperTypesDiv.style.display = 'none';
        // Сбрасываем выбранный тип на стандартный
        setDefaultA4PaperType();
        console.log('Блок типов бумаги А4 скрыт');
    }
}

// Функция для получения дополнительной стоимости за тип бумаги А4
function getA4PaperTypePrice() {
    if (selectedPaperType === 'canvas') return 0;
    if (a4PaperTypePrices[selectedA4PaperType] !== undefined) {
        return a4PaperTypePrices[selectedA4PaperType];
    }
    return 0;
}

// Функция для получения стоимости холста
function getCanvasPrice() {
    if (selectedPaperType === 'canvas' && canvasPrices[selectedFormat]) {
        return canvasPrices[selectedFormat];
    }
    return null;
}

// Функция для проверки, можно ли применять оптовую скидку
function canApplyBulkDiscount() {
    // Скидка применяется ТОЛЬКО для формата А6 И для стандартной бумаги (матовая или глянцевая)
    return selectedFormat === "10×15 (А6)" && 
           (selectedPaperType === 'matte' || selectedPaperType === 'glossy');
}

// Функция для отображения/скрытия премиум типов бумаги
function togglePremiumPaperOptions() {
    if (!premiumPaperDiv) return;
    
    // Премиум бумаги доступны для А6, А5, А4 (НЕ для А3) и только если не выбран холст
    const isPremiumFormat = (selectedFormat === "10×15 (А6)" || 
                           selectedFormat === "15×21 (А5)" || 
                           selectedFormat === "21×30 (А4)") &&
                           selectedPaperType !== 'canvas';
    
    if (isPremiumFormat) {
        premiumPaperDiv.style.display = 'block';
        console.log('Премиум типы бумаги показаны (формат:', selectedFormat, ')');
    } else {
        premiumPaperDiv.style.display = 'none';
        // Если выбран А3 и была выбрана премиум бумага - сбрасываем на матовую
        if (selectedPaperType !== 'matte' && selectedPaperType !== 'glossy' && selectedPaperType !== 'canvas') {
            const matteRadio = document.querySelector('input[name="paper"][value="matte"]');
            if (matteRadio) {
                matteRadio.checked = true;
                selectedPaperType = 'matte';
            }
        }
        console.log('Премиум типы бумаги скрыты');
    }
}

// Функция для получения цены за единицу с учетом типа бумаги
function getPaperPriceMultiplier() {
    if (selectedPaperType === 'matte' || selectedPaperType === 'glossy') {
        return 0; // Стандартная бумага без доплаты
    }
    
    // Для холста возвращаем специальную цену
    if (selectedPaperType === 'canvas') {
        const canvasPrice = getCanvasPrice();
        if (canvasPrice) {
            return canvasPrice - formatPrices[selectedFormat];
        }
        return 0;
    }
    
    // Для премиум бумаг возвращаем дополнительную стоимость
    if (premiumPaperPrices[selectedPaperType] && premiumPaperPrices[selectedPaperType][selectedFormat]) {
        return premiumPaperPrices[selectedPaperType][selectedFormat];
    }
    
    return 0;
}

// Функция для управления видимостью чекбокса оптовой скидки
function toggleBulkCheckbox() {
    if (!bulkCheckboxDiv) return;
    
    // Чекбокс показываем ТОЛЬКО для А6 И только если выбрана стандартная бумага
    const showBulkCheckbox = selectedFormat === "10×15 (А6)" && 
                             (selectedPaperType === 'matte' || selectedPaperType === 'glossy');
    
    if (showBulkCheckbox) {
        bulkCheckboxDiv.style.display = 'block';
        console.log('Чекбокс оптовой скидки показан');
        syncCheckboxWithQuantity();
    } else {
        bulkCheckboxDiv.style.display = 'none';
        if (bulkCheckbox) {
            bulkCheckbox.checked = false;
            isBulkOrder = false;
        }
        console.log('Чекбокс оптовой скидки скрыт');
    }
}

// Функция для синхронизации чекбокса с количеством
function syncCheckboxWithQuantity() {
    if (!bulkCheckbox) return;
    
    if (selectedFormat === "10×15 (А6)" && (selectedPaperType === 'matte' || selectedPaperType === 'glossy')) {
        const shouldBeChecked = quantity >= 50;
        
        if (shouldBeChecked !== isBulkOrder) {
            isBulkOrder = shouldBeChecked;
            bulkCheckbox.checked = shouldBeChecked;
            
            if (shouldBeChecked) {
                console.log('✅ Автоматически включена оптовая скидка (количество >= 50)');
                if (elements.quantityInput) {
                    elements.quantityInput.style.backgroundColor = '#e8f5e9';
                    setTimeout(() => {
                        if (elements.quantityInput) {
                            elements.quantityInput.style.backgroundColor = '';
                        }
                    }, 500);
                }
            } else {
                console.log('❌ Автоматически выключена оптовая скидка (количество < 50)');
            }
        }
    }
}

// Выбор формата
elements.formatOptions.forEach(option => {
    option.addEventListener('click', () => {
        elements.formatOptions.forEach(opt => opt.classList.remove('selected'));
        option.classList.add('selected');
        selectedFormat = option.textContent;
        
        console.log('Выбран формат:', selectedFormat);
        
        toggleCanvasOption();
        togglePremiumPaperOptions();
        toggleBulkCheckbox();
        toggleA4PaperTypes();
        
        updatePrice();
    });
});

// Обработчики для типов бумаги (стандартные)
document.querySelectorAll('input[name="paper"][value="matte"], input[name="paper"][value="glossy"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        if (e.target.checked) {
            selectedPaperType = e.target.value;
            console.log('Выбран тип бумаги:', selectedPaperType);
            
            togglePremiumPaperOptions();
            toggleBulkCheckbox();
            toggleA4PaperTypes();
            toggleCanvasOption();
            
            if (!canApplyBulkDiscount()) {
                isBulkOrder = false;
                if (bulkCheckbox) bulkCheckbox.checked = false;
            }
            
            updatePrice();
        }
    });
});

// Обработчики для премиум типов бумаги
document.querySelectorAll('input[name="paper"][value="magnetic"], input[name="paper"][value="sticker"], input[name="paper"][value="transparent"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        if (e.target.checked) {
            selectedPaperType = e.target.value;
            console.log('Выбран премиум тип бумаги:', selectedPaperType);
            
            togglePremiumPaperOptions();
            toggleBulkCheckbox();
            toggleA4PaperTypes(); // Скрываем блок А4 при выборе премиум бумаги
            isBulkOrder = false;
            if (bulkCheckbox) bulkCheckbox.checked = false;
            
            updatePrice();
        }
    });
});

// Обработчик для опции "Фото на холсте"
const canvasRadio = document.querySelector('input[name="paper"][value="canvas"]');
if (canvasRadio) {
    canvasRadio.addEventListener('change', (e) => {
        if (e.target.checked) {
            selectedPaperType = 'canvas';
            console.log('Выбран тип: Фото на холсте');
            
            togglePremiumPaperOptions();
            toggleBulkCheckbox();
            toggleA4PaperTypes(); // Скрываем блок А4 при выборе холста
            isBulkOrder = false;
            if (bulkCheckbox) bulkCheckbox.checked = false;
            
            updatePrice();
        }
    });
}

// Обработчики для радиокнопок типов бумаги А4
document.querySelectorAll('input[name="a4_paper_type"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        if (e.target.checked) {
            selectedA4PaperType = e.target.value;
            console.log('Выбран тип А4:', selectedA4PaperType);
            updatePrice();
        }
    });
});

// Обработчик чекбокса
if (bulkCheckbox) {
    bulkCheckbox.addEventListener('change', (e) => {
        isBulkOrder = e.target.checked;
        console.log('Чекбокс изменен вручную, isBulkOrder =', isBulkOrder);
        
        if (isBulkOrder) {
            if (elements.quantityInput && quantity < 50) {
                quantity = 50;
                elements.quantityInput.value = 50;
                console.log('Автоматически установлено количество: 50');
                
                elements.quantityInput.style.backgroundColor = '#e8f5e9';
                setTimeout(() => {
                    if (elements.quantityInput) {
                        elements.quantityInput.style.backgroundColor = '';
                    }
                }, 500);
            }
        } else {
            if (elements.quantityInput && quantity >= 50) {
                quantity = 1;
                elements.quantityInput.value = 1;
                console.log('Галочка снята, количество возвращено: 1');
                
                elements.quantityInput.style.backgroundColor = '#fff3e0';
                setTimeout(() => {
                    if (elements.quantityInput) {
                        elements.quantityInput.style.backgroundColor = '';
                    }
                }, 500);
            }
        }
        
        updatePrice();
    });
}

// Изменение количества (ручное)
if (elements.quantityInput) {
    elements.quantityInput.addEventListener('input', () => {
        let newQuantity = parseInt(elements.quantityInput.value) || 1;
        if (newQuantity < 1) newQuantity = 1;
        quantity = newQuantity;
        console.log('Количество изменено вручную:', quantity);
        
        if (canApplyBulkDiscount()) {
            syncCheckboxWithQuantity();
        }
        
        updatePrice();
    });
}

// Обновление цены
function updatePrice() {
    console.log('updatePrice. Формат:', selectedFormat, 'Кол-во:', quantity, 'Опт:', isBulkOrder, 'Бумага:', selectedPaperType, 'Тип А4:', selectedA4PaperType);
    
    let pricePerUnit;
    
    const discountAvailable = canApplyBulkDiscount();
    const canApplyDiscount = discountAvailable && isBulkOrder && quantity >= 50;
    
    // Для холста цена берется из canvasPrices
    if (selectedPaperType === 'canvas') {
        const canvasPrice = getCanvasPrice();
        if (canvasPrice) {
            pricePerUnit = canvasPrice;
            console.log('Цена для холста:', pricePerUnit, '₽');
        } else {
            pricePerUnit = formatPrices[selectedFormat];
        }
    } else if (canApplyDiscount) {
        pricePerUnit = 19;
        console.log('✅ Применена оптовая скидка! Базовая цена: 19 ₽');
    } else {
        pricePerUnit = formatPrices[selectedFormat];
        console.log('Базовая цена:', pricePerUnit, '₽');
    }
    
    // Добавляем стоимость премиум бумаги (только если не холст)
    let paperExtra = 0;
    if (selectedPaperType !== 'canvas') {
        paperExtra = getPaperPriceMultiplier();
        if (paperExtra > 0) {
            pricePerUnit += paperExtra;
            console.log(`➕ Добавлена стоимость премиум бумаги (${selectedPaperType}): +${paperExtra} ₽`);
        }
    }
    
    // Добавляем стоимость выбранного типа А4 (только если не холст)
    let a4Extra = 0;
    if (selectedPaperType !== 'canvas') {
        a4Extra = getA4PaperTypePrice();
        if (a4Extra !== 0) {
            pricePerUnit += a4Extra;
            console.log(`➕ Добавлена стоимость типа А4 (${selectedA4PaperType}): ${a4Extra > 0 ? '+' : ''}${a4Extra} ₽`);
        }
    }
    
    totalPrice = pricePerUnit * quantity;
    
    if (elements.priceElement) {
        elements.priceElement.textContent = `Стоимость заказа: ${totalPrice} ₽`;
        
        // Визуальные индикаторы
        if (canApplyDiscount) {
            elements.priceElement.style.color = '#28a745';
            elements.priceElement.style.fontWeight = 'bold';
            
            const regularTotal = (formatPrices[selectedFormat] + (paperExtra > 0 ? paperExtra : 0) + (a4Extra > 0 ? a4Extra : 0)) * quantity;
            const savings = regularTotal - totalPrice;
            
            let savingsElement = document.getElementById('savings-indicator');
            if (!savingsElement) {
                savingsElement = document.createElement('div');
                savingsElement.id = 'savings-indicator';
                savingsElement.style.cssText = 'color: #28a745; font-size: 14px; margin-top: 5px;';
                elements.priceElement.parentNode.appendChild(savingsElement);
            }
            savingsElement.textContent = `✓ Оптовая скидка! Экономия: ${savings} ₽`;
        } else {
            elements.priceElement.style.color = '';
            elements.priceElement.style.fontWeight = '';
            
            const savingsElement = document.getElementById('savings-indicator');
            if (savingsElement) {
                savingsElement.remove();
            }
        }
        
        // Единый индикатор для нестандартных видов бумаги (включая холст и премиум)
        if (selectedPaperType !== 'matte' && selectedPaperType !== 'glossy') {
            let nonStandardIndicator = document.getElementById('non-standard-indicator');
            if (!nonStandardIndicator) {
                nonStandardIndicator = document.createElement('div');
                nonStandardIndicator.id = 'non-standard-indicator';
                nonStandardIndicator.style.cssText = 'color: #ff6600; font-size: 12px; margin-top: 5px;';
                elements.priceElement.parentNode.appendChild(nonStandardIndicator);
            }
            
            let materialName = '';
            let extraPrice = 0;
            
            switch(selectedPaperType) {
                case 'magnetic': 
                    materialName = 'Магнитная бумага';
                    extraPrice = paperExtra;
                    break;
                case 'sticker': 
                    materialName = 'Самоклеящаяся';
                    extraPrice = paperExtra;
                    break;
                case 'transparent': 
                    materialName = 'Прозрачная пленка';
                    extraPrice = paperExtra;
                    break;
                case 'canvas': 
                    materialName = 'Фото на холсте';
                    const canvasPriceTotal = getCanvasPrice();
                    if (canvasPriceTotal) {
                        extraPrice = canvasPriceTotal - formatPrices[selectedFormat];
                    }
                    break;
            }
            
            if (extraPrice > 0) {
                nonStandardIndicator.textContent = `✨ Нестандартный вид бумаги: ${materialName} (+${extraPrice} ₽/шт)`;
            } else if (extraPrice < 0) {
                nonStandardIndicator.textContent = `✨ Нестандартный вид бумаги: ${materialName} (${extraPrice} ₽/шт)`;
            } else {
                nonStandardIndicator.textContent = `✨ Нестандартный вид бумаги: ${materialName}`;
            }
        } else {
            const nonStandardIndicator = document.getElementById('non-standard-indicator');
            if (nonStandardIndicator) {
                nonStandardIndicator.remove();
            }
        }
        
        // Индикатор типа А4 (только для матовой/глянцевой А4)
        if (selectedPaperType !== 'canvas' && selectedA4PaperType !== 'standard' && selectedFormat === "21×30 (А4)" && (selectedPaperType === 'matte' || selectedPaperType === 'glossy')) {
            let a4Indicator = document.getElementById('a4-types-indicator');
            if (!a4Indicator) {
                a4Indicator = document.createElement('div');
                a4Indicator.id = 'a4-types-indicator';
                a4Indicator.style.cssText = 'font-size: 12px; margin-top: 5px;';
                elements.priceElement.parentNode.appendChild(a4Indicator);
            }
            
            let typeName = '';
            let priceColor = '';
            let priceText = '';
            
            switch(selectedA4PaperType) {
                case 'thin': 
                    typeName = 'Тонкая бумага 108гр';
                    priceColor = '#28a745';
                    priceText = `${a4Extra} ₽/шт`;
                    break;
                case 'double_sided': 
                    typeName = '2-х сторонняя бумага';
                    priceColor = '#ff6600';
                    priceText = `+${a4Extra} ₽/шт`;
                    break;
                case 'designer_embossed': 
                    typeName = 'Дизайнерская с тиснением';
                    priceColor = '#ff6600';
                    priceText = `+${a4Extra} ₽/шт`;
                    break;
                case 'designer_double_sided': 
                    typeName = 'Дизайнерская 2-сторонняя с тиснением';
                    priceColor = '#ff6600';
                    priceText = `+${a4Extra} ₽/шт`;
                    break;
            }
            a4Indicator.style.color = priceColor;
            a4Indicator.textContent = `📄 ${typeName}: ${priceText}`;
        } else {
            const a4Indicator = document.getElementById('a4-types-indicator');
            if (a4Indicator) {
                a4Indicator.remove();
            }
        }
    }
}

// Функция валидации телефона
function validatePhone() {
    if (!elements.phoneInput) return false;
    const digits = elements.phoneInput.value.replace(/\D/g, '');
    return digits.length === 11;
}

// Валидация формы
function validateForm() {
    const validPhone = validatePhone();
    if (elements.phoneError && elements.phoneInput) {
        if (validPhone) {
            elements.phoneError.style.display = 'none';
            elements.phoneInput.classList.remove('invalid');
        } else {
            elements.phoneError.style.display = 'block';
            elements.phoneInput.classList.add('invalid');
        }
    }
    
    if (elements.orderBtn) {
        const hasFile = elements.selFotoInput && elements.selFotoInput.files && elements.selFotoInput.files.length > 0;
        elements.orderBtn.disabled = !(validPhone && hasFile);
    }
}

const getPaperType = () => {
    switch(selectedPaperType) {
        case 'matte': return 'матовая';
        case 'glossy': return 'глянцевая';
        case 'magnetic': return 'магнитная';
        case 'sticker': return 'самоклеящаяся';
        case 'transparent': return 'прозрачная пленка';
        case 'canvas': return 'фото на холсте';
        default: return 'матовая';
    }
};

const getA4PaperTypesString = () => {
    if (selectedPaperType === 'canvas') return 'не применимо';
    switch(selectedA4PaperType) {
        case 'standard': return 'стандартная';
        case 'thin': return 'тонкая 108гр';
        case 'double_sided': return '2-х сторонняя';
        case 'designer_embossed': return 'дизайнерская с тиснением';
        case 'designer_double_sided': return 'дизайнерская 2-сторонняя с тиснением';
        default: return 'стандартная';
    }
};

const getPaymentMethod = () => {
    const paymentRadio = document.querySelector('input[name="payment"]:checked');
    return paymentRadio ? paymentRadio.value : 'cash';
};

// Создание заказа
async function createOrder() {
    console.log('Функция createOrder вызвана');
    
    if (!validatePhone() || (elements.selFotoInput && elements.selFotoInput.files.length === 0)) {
        alert('Проверьте телефон и загрузку файла для сканирования');
        return;
    }
    
    const orderDetails = {
        pageType: 'foto',
        phone: elements.phoneInput ? elements.phoneInput.value : '',
        location: elements.location ? elements.location.value : 'Не указано',
        format: selectedFormat,
        quantity: quantity,
        paper: getPaperType(),
        a4PaperType: getA4PaperTypesString(),
        payment: getPaymentMethod() === 'card' ? 'Картой' : 'Наличные',
        totalPrice: totalPrice,
        date: new Date().toLocaleString(),
        isBulkOrder: canApplyBulkDiscount() && isBulkOrder && quantity >= 50,
        paperType: selectedPaperType
    };
    
    console.log('Данные заказа:', orderDetails);
    
    let message = `Заказ успешно оформлен!\nФормат: ${selectedFormat}\nТип: ${getPaperType()}`;
    if (selectedFormat === "21×30 (А4)" && (selectedPaperType === 'matte' || selectedPaperType === 'glossy')) {
        message += `\nТип А4: ${getA4PaperTypesString()}`;
    }
    message += `\nКоличество: ${quantity}\nСумма: ${totalPrice} ₽`;
    alert(message);
    
    try {
        const formData = new FormData();
        for (const key in orderDetails) {
            formData.append(key, orderDetails[key]);
        }
        if (elements.selFotoInput && elements.selFotoInput.files[0]) {
            formData.append('selFile', elements.selFotoInput.files[0]);
        }
        
        const response = await fetch(config.apiUrl, {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.status === "success") {
            showSuccessMessage(orderDetails);
        } else {
            throw new Error(result.message || 'Неизвестная ошибка сервера');
        }
    } catch (error) {
        showErrorMessage(error);
    }
    
    const paymentMethod = getPaymentMethod();
    if (paymentMethod === 'card') {
        processCardPayment(totalPrice);
    }
}

function processCardPayment(amount) {
    alert(`Перенаправляем на страницу оплаты ${amount} ₽ картой...`);
}

function showErrorMessage(error) {
    console.error('Ошибка:', error);
    alert(`Ошибка отправки заказа: ${error.message}`);
}

function showSuccessMessage(data) {
    alert('Заказ успешно отправлен!');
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

// Обработчики событий галереи
const mainImage = document.getElementById('main-image');
if (mainImage) {
    mainImage.addEventListener('click', nextImage);
}

document.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowRight') nextImage();
    else if (event.key === 'ArrowLeft') prevImage();
});

function initEventListeners() {
    if (elements.phoneInput) {
        elements.phoneInput.addEventListener('input', function (e) {
            this.value = formatPhoneNumber(this.value);
            validateForm();
        });
        elements.phoneInput.addEventListener('input', validateForm);
    }
    
    if (elements.selFotoInput) {
        elements.selFotoInput.addEventListener('change', validateForm);
    }
    
    if (elements.orderBtn) {
        elements.orderBtn.addEventListener('click', createOrder);
    }
    
    // Аккордеон
    document.querySelectorAll('.info-header').forEach(header => {
        header.addEventListener('click', () => {
            const section = header.parentElement;
            const icon = header.querySelector('.toggle-icon');
            
            section.classList.toggle('active');
            if (icon) {
                icon.textContent = section.classList.contains('active') ? '-' : '+';
            }
            
            const content = section.querySelector('.info-content');
            if (content) {
                content.style.display = section.classList.contains('active') ? 'block' : 'none';
            }
        });
    });
}

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM загружен, инициализация...');
    
    initGallery();
    
    if (elements.formatOptions.length > 0) {
        elements.formatOptions[0].classList.add('selected');
    }
    
    // Устанавливаем радио-кнопку "Обычная" по умолчанию
    setDefaultA4PaperType();
    
    toggleCanvasOption();
    togglePremiumPaperOptions();
    toggleBulkCheckbox();
    toggleA4PaperTypes();
    updatePrice();
    initEventListeners();
    
    console.log('bulkCheckboxDiv найден:', !!bulkCheckboxDiv);
    console.log('bulkCheckbox найден:', !!bulkCheckbox);
    console.log('quantityInput найден:', !!elements.quantityInput);
    console.log('premiumPaperDiv найден:', !!premiumPaperDiv);
    console.log('a4PaperTypesDiv найден:', !!a4PaperTypesDiv);
    console.log('canvasOptionDiv найден:', !!canvasOptionDiv);
});