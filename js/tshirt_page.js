// Цены за квадратный метр (для обычного режима)
const pricePerSquareMeter = {
    'banner_china': 310,      // Баннер Китай 300 гр/м
    'banner_korea': 360,      // Баннер Корея 440 гр/м
    'banner_cast': 420,       // Баннер Литой 520 гр/м
    'self_adhesive': 470,     // Пленка Самоклеющаяся
    'perforated': 550,        // Пленка Перфорированная
    'poster': 390             // Бумага Постерная 140 гр/м
};

// Стандартные цены для сравнения (без скидки) - для отображения экономии
const regularPricePerM2 = {
    'banner_china': 500,      // Обычная цена 500 ₽/м²
    'banner_korea': 700,      // Обычная цена 700 ₽/м²
    'banner_cast': 900,       // Обычная цена 900 ₽/м²
    'self_adhesive': 650      // Обычная цена 650 ₽/м²
};

// ФИКСИРОВАННЫЕ ЦЕНЫ для баннера 3×6 м (НЕ зависят от площади!)
const fixedBannerPrices = {
    'banner_china': 4500,     
    'banner_korea': 5450,     
    'banner_cast': 6500,      
    'self_adhesive': 5450     
};

// Цены на дополнительные услуги
const servicePrices = {
    grommets: 30,        // Пробивка люверсов за штуку
    gluing: { upTo25: 100, over25: 150 },  // Склейка баннера
    lamination: 500,     // Ламинация за м²
    windValve: 50        // Ветровой клапан за штуку
};

// Состояние
let currentPaperType = "banner_china";
let quantity = 1;
let lengthM = 1.0;
let widthM = 1.0;
let isStandardBannerMode = false;
let isUserManuallyUnchecked = false;
let standardSizeHitCount = 0;

// Состояние дополнительных услуг
let services = {
    grommets: { enabled: false, count: 1 },
    gluing: { enabled: false },
    lamination: { enabled: false },
    windValve: { enabled: false, count: 1 }
};

// Элементы DOM
let lengthInput, widthInput, quantityInput, areaInfo, priceDisplay;
let bannerStandardCheckbox, bannerInfo, bannerStandardSection, bannerDiscountInfo;

// Элементы дополнительных услуг
let grommetsCheck, grommetsCountBlock, grommetsCount;
let gluingCheck, gluingInfo;
let laminationCheck, laminationInfo;
let windValveCheck, windValveCountBlock, windValveCount;
let servicesDetails, servicesList;

// ========== ГАЛЕРЕЯ ==========
const images = [
    'src/banner1.jpg',
    'src/banner2.jpg',
    'src/banner3.jpg',
    'src/banner4.jpg',
    'src/banner5.jpg',
    'src/banner6.jpg'
];
let currentIndex = 0;

function initGallery() {
    const thumbnailContainer = document.getElementById('thumbnail-container');
    if (!thumbnailContainer) return;
    
    images.forEach((image, index) => {
        const thumb = document.createElement('img');
        thumb.src = image;
        thumb.className = 'thumbnail';
        thumb.alt = `Миниатюра ${index + 1}`;
        if (index === 0) thumb.classList.add('active');
        thumb.addEventListener('click', () => changeImage(index));
        thumbnailContainer.appendChild(thumb);
    });
}

function changeImage(index) {
    currentIndex = index;
    const mainImage = document.getElementById('main-image');
    if (mainImage) mainImage.src = images[currentIndex];
    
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

window.prevImage = prevImage;
window.nextImage = nextImage;

// ========== ПРОВЕРКА, ЯВЛЯЕТСЯ ЛИ РАЗМЕР СТАНДАРТНЫМ БАННЕРОМ ==========
function isStandardBannerSize() {
    if (!lengthInput || !widthInput) return false;
    
    const length = parseFloat(lengthInput.value);
    const width = parseFloat(widthInput.value);
    
    return (Math.abs(length - 3) < 0.01 && Math.abs(width - 6) < 0.01) ||
           (Math.abs(length - 6) < 0.01 && Math.abs(width - 3) < 0.01);
}

// ========== АВТОМАТИЧЕСКАЯ УСТАНОВКА ГАЛОЧКИ ==========
function autoSetStandardBannerMode() {
    if (!bannerStandardCheckbox || !shouldShowBannerCheckbox()) return;
    
    const isStandardSize = isStandardBannerSize();
    
    if (isStandardSize) {
        if (!bannerStandardCheckbox.checked) {
            if (isUserManuallyUnchecked) {
                standardSizeHitCount++;
                if (standardSizeHitCount >= 2) {
                    bannerStandardCheckbox.checked = true;
                    setStandardBannerMode(true);
                    isUserManuallyUnchecked = false;
                    standardSizeHitCount = 0;
                }
            } else {
                bannerStandardCheckbox.checked = true;
                setStandardBannerMode(true);
                standardSizeHitCount = 0;
            }
        } else {
            standardSizeHitCount = 0;
        }
    } else {
        standardSizeHitCount = 0;
        if (bannerStandardCheckbox.checked) {
            bannerStandardCheckbox.checked = false;
            setStandardBannerMode(false);
        }
    }
}

// ========== ПРОВЕРКА, МОЖНО ЛИ ПОКАЗЫВАТЬ ГАЛОЧКУ ==========
function shouldShowBannerCheckbox() {
    const bannerMaterials = ['banner_china', 'banner_korea', 'banner_cast', 'self_adhesive'];
    return bannerMaterials.includes(currentPaperType);
}

// ========== УПРАВЛЕНИЕ ВИДИМОСТЬЮ ГАЛОЧКИ ==========
function toggleBannerCheckboxVisibility() {
    if (!bannerStandardSection) return;
    
    const showCheckbox = shouldShowBannerCheckbox();
    bannerStandardSection.style.display = showCheckbox ? 'block' : 'none';
    
    if (!showCheckbox && bannerStandardCheckbox && bannerStandardCheckbox.checked) {
        bannerStandardCheckbox.checked = false;
        setStandardBannerMode(false);
    }
}

// ========== УПРАВЛЕНИЕ РЕЖИМОМ СТАНДАРТНОГО БАННЕРА ==========
function setStandardBannerMode(enabled) {
    isStandardBannerMode = enabled;
    
    if (!lengthInput || !widthInput) return;
    
    if (enabled) {
        lengthInput.value = 3;
        widthInput.value = 6;
        lengthInput.disabled = true;
        widthInput.disabled = true;
        if (bannerInfo) bannerInfo.style.display = 'block';
        if (bannerDiscountInfo) {
            bannerDiscountInfo.style.background = 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)';
            bannerDiscountInfo.style.borderLeftColor = '#ff5722';
        }
    } else {
        lengthInput.disabled = false;
        widthInput.disabled = false;
        if (bannerInfo) bannerInfo.style.display = 'none';
        if (bannerDiscountInfo) {
            bannerDiscountInfo.style.background = 'linear-gradient(135deg, #fff8e1 0%, #ffecb3 100%)';
            bannerDiscountInfo.style.borderLeftColor = '#ff9800';
        }
    }
    
    updatePrice();
}

// ========== РАСЧЕТ ПЛОЩАДИ ==========
function calculateArea() {
    if (isStandardBannerMode) {
        if (areaInfo) {
            areaInfo.textContent = `Площадь: 18.00 м² (фиксированный размер 3×6 м)`;
        }
        return 18;
    }
    
    lengthM = parseFloat(lengthInput?.value) || 0;
    widthM = parseFloat(widthInput?.value) || 0;
    
    if (lengthM < 0.001) lengthM = 0.001;
    if (widthM < 0.001) widthM = 0.001;
    
    const area = lengthM * widthM;
    
    if (areaInfo) {
        areaInfo.textContent = `Площадь: ${area.toFixed(4)} м²`;
    }
    
    return area;
}

// ========== ПОЛУЧЕНИЕ ТИПА МАТЕРИАЛА ==========
function getPaperType() {
    const selectedRadio = document.querySelector('input[name="paper_type"]:checked');
    if (selectedRadio) {
        currentPaperType = selectedRadio.value;
    }
    return currentPaperType;
}

// ========== РАСЧЕТ СТОИМОСТИ ДОПОЛНИТЕЛЬНЫХ УСЛУГ ==========
function calculateServicesCost() {
    let totalServicesCost = 0;
    const area = calculateArea();
    const servicesListHtml = [];
    
    // Пробивка люверсов
    if (services.grommets.enabled) {
        const cost = services.grommets.count * servicePrices.grommets;
        totalServicesCost += cost;
        servicesListHtml.push(`• Пробивка люверсов: ${services.grommets.count} шт × ${servicePrices.grommets} ₽ = ${cost} ₽`);
    }
    
    // Склейка баннера
    if (services.gluing.enabled) {
        const cost = area <= 25 ? servicePrices.gluing.upTo25 : servicePrices.gluing.over25;
        totalServicesCost += cost;
        servicesListHtml.push(`• Склейка баннера: ${cost} ₽ (площадь ${area.toFixed(2)} м²)`);
        
        // Обновляем информацию о цене в интерфейсе
        const gluingPriceInfo = document.getElementById('gluing-price-info');
        if (gluingPriceInfo) {
            gluingPriceInfo.innerHTML = `(до 25 м²: ${servicePrices.gluing.upTo25} ₽, свыше 25 м²: ${servicePrices.gluing.over25} ₽) — текущая стоимость: ${cost} ₽`;
        }
    }
    
    // Защитная ламинация
    if (services.lamination.enabled) {
        const cost = area * servicePrices.lamination;
        totalServicesCost += cost;
        servicesListHtml.push(`• Защитная ламинация: ${area.toFixed(2)} м² × ${servicePrices.lamination} ₽ = ${cost} ₽`);
    }
    
    // Ветровой клапан
    if (services.windValve.enabled) {
        const cost = services.windValve.count * servicePrices.windValve;
        totalServicesCost += cost;
        servicesListHtml.push(`• Ветровой клапан: ${services.windValve.count} шт × ${servicePrices.windValve} ₽ = ${cost} ₽`);
    }
    
    // Обновляем отображение списка услуг
    if (servicesListHtml.length > 0 && servicesDetails) {
        servicesDetails.style.display = 'block';
        if (servicesList) {
            servicesList.innerHTML = servicesListHtml.map(html => `<div>${html}</div>`).join('');
        }
    } else if (servicesDetails) {
        servicesDetails.style.display = 'none';
    }
    
    return totalServicesCost;
}

// ========== РАСЧЕТ ЭКОНОМИИ ==========
function calculateSavings(paperType) {
    if (!isStandardBannerMode) return 0;
    
    const regularTotal = regularPricePerM2[paperType] * 18;
    const fixedPrice = fixedBannerPrices[paperType];
    const savings = regularTotal - fixedPrice;
    
    return savings > 0 ? savings : 0;
}

// ========== ОСНОВНОЙ РАСЧЕТ ЦЕНЫ ==========
function updatePrice() {
    const paperType = getPaperType();
    let totalPrice = 0;
    let pricePerSheet = 0;
    
    // Базовая цена
    if (isStandardBannerMode && shouldShowBannerCheckbox()) {
        const fixedPrice = fixedBannerPrices[paperType];
        pricePerSheet = fixedPrice;
        totalPrice = fixedPrice * quantity;
        
        const savings = calculateSavings(paperType);
        
        if (priceDisplay) {
            priceDisplay.textContent = `Стоимость заказа: ${totalPrice.toFixed(2)} ₽`;
            priceDisplay.classList.add('price-discount');
            priceDisplay.classList.remove('price-normal');
            
            let savingsMsg = document.getElementById('savings-message');
            if (!savingsMsg) {
                savingsMsg = document.createElement('div');
                savingsMsg.id = 'savings-message';
                savingsMsg.style.cssText = 'color: #28a745; font-size: 13px; margin-top: 5px; font-weight: bold;';
                priceDisplay.parentNode.insertBefore(savingsMsg, priceDisplay.nextSibling);
            }
        }
    } else {
        const area = calculateArea();
        let pricePerM2 = pricePerSquareMeter[paperType];
        pricePerSheet = area * pricePerM2;
        totalPrice = pricePerSheet * quantity;
        
        const savingsMsg = document.getElementById('savings-message');
        if (savingsMsg) savingsMsg.remove();
        
        if (priceDisplay) {
            priceDisplay.textContent = `Стоимость заказа: ${totalPrice.toFixed(2)} ₽`;
            priceDisplay.classList.add('price-normal');
            priceDisplay.classList.remove('price-discount');
        }
    }
    
    // Добавляем стоимость дополнительных услуг
    const servicesCost = calculateServicesCost();
    const finalTotal = totalPrice + servicesCost;
    
    if (priceDisplay) {
        if (servicesCost > 0) {
            priceDisplay.innerHTML = `Стоимость заказа: ${finalTotal.toFixed(2)} ₽ <span style="font-size: 12px; color: #666;">(базовая: ${totalPrice.toFixed(2)} ₽ + услуги: ${servicesCost.toFixed(2)} ₽)</span>`;
        } else {
            priceDisplay.textContent = `Стоимость заказа: ${finalTotal.toFixed(2)} ₽`;
        }
    }
    
    toggleBannerCheckboxVisibility();
}

// ========== ИНИЦИАЛИЗАЦИЯ ДОПОЛНИТЕЛЬНЫХ УСЛУГ ==========
function initServices() {
    grommetsCheck = document.getElementById('service-grommets');
    grommetsCountBlock = document.getElementById('grommets-quantity-block');
    grommetsCount = document.getElementById('grommets-count');
    
    gluingCheck = document.getElementById('service-gluing');
    gluingInfo = document.getElementById('gluing-info');
    
    laminationCheck = document.getElementById('service-lamination');
    laminationInfo = document.getElementById('lamination-info');
    
    windValveCheck = document.getElementById('service-wind-valve');
    windValveCountBlock = document.getElementById('wind-valve-quantity-block');
    windValveCount = document.getElementById('wind-valve-count');
    
    servicesDetails = document.getElementById('services-details');
    servicesList = document.getElementById('services-list');
    
    // Обработчики для люверсов
    if (grommetsCheck) {
        grommetsCheck.addEventListener('change', (e) => {
            services.grommets.enabled = e.target.checked;
            if (grommetsCountBlock) grommetsCountBlock.style.display = e.target.checked ? 'block' : 'none';
            updatePrice();
        });
    }
    
    if (grommetsCount) {
        grommetsCount.addEventListener('input', () => {
            services.grommets.count = parseInt(grommetsCount.value) || 1;
            if (services.grommets.count < 1) services.grommets.count = 1;
            grommetsCount.value = services.grommets.count;
            updatePrice();
        });
    }
    
    // Обработчики для склейки
    if (gluingCheck) {
        gluingCheck.addEventListener('change', (e) => {
            services.gluing.enabled = e.target.checked;
            if (gluingInfo) gluingInfo.style.display = e.target.checked ? 'block' : 'none';
            updatePrice();
        });
    }
    
    // Обработчики для ламинации
    if (laminationCheck) {
        laminationCheck.addEventListener('change', (e) => {
            services.lamination.enabled = e.target.checked;
            if (laminationInfo) laminationInfo.style.display = e.target.checked ? 'block' : 'none';
            updatePrice();
        });
    }
    
    // Обработчики для ветрового клапана
    if (windValveCheck) {
        windValveCheck.addEventListener('change', (e) => {
            services.windValve.enabled = e.target.checked;
            if (windValveCountBlock) windValveCountBlock.style.display = e.target.checked ? 'block' : 'none';
            updatePrice();
        });
    }
    
    if (windValveCount) {
        windValveCount.addEventListener('input', () => {
            services.windValve.count = parseInt(windValveCount.value) || 1;
            if (services.windValve.count < 1) services.windValve.count = 1;
            windValveCount.value = services.windValve.count;
            updatePrice();
        });
    }
}

// ========== ОБРАБОТЧИКИ СОБЫТИЙ ==========
function initEventListeners() {
    lengthInput = document.getElementById('length-input');
    widthInput = document.getElementById('width-input');
    quantityInput = document.getElementById('quantity-input');
    areaInfo = document.getElementById('area-info');
    priceDisplay = document.getElementById('price-display-custom');
    bannerStandardCheckbox = document.getElementById('banner-standard-checkbox');
    bannerInfo = document.getElementById('banner-info');
    bannerStandardSection = document.getElementById('banner-standard-section');
    bannerDiscountInfo = document.getElementById('banner-discount-info');
    
    if (bannerStandardCheckbox) {
        bannerStandardCheckbox.addEventListener('change', (e) => {
            if (!e.target.checked) {
                isUserManuallyUnchecked = true;
                standardSizeHitCount = 0;
                setStandardBannerMode(false);
            } else {
                isUserManuallyUnchecked = false;
                standardSizeHitCount = 0;
                setStandardBannerMode(true);
            }
        });
    }
    
    const handleDimensionChange = () => {
        autoSetStandardBannerMode();
        updatePrice();
    };
    
    if (lengthInput) {
        lengthInput.addEventListener('input', handleDimensionChange);
    }
    
    if (widthInput) {
        widthInput.addEventListener('input', handleDimensionChange);
    }
    
    if (quantityInput) {
        quantityInput.addEventListener('input', () => {
            quantity = parseInt(quantityInput.value) || 1;
            if (quantity < 1) quantity = 1;
            updatePrice();
        });
    }
    
    document.querySelectorAll('input[name="paper_type"]').forEach(radio => {
        radio.addEventListener('change', () => {
            if (!shouldShowBannerCheckbox() && bannerStandardCheckbox && bannerStandardCheckbox.checked) {
                bannerStandardCheckbox.checked = false;
                setStandardBannerMode(false);
            }
            isUserManuallyUnchecked = false;
            standardSizeHitCount = 0;
            updatePrice();
        });
    });
    
    // Инициализируем дополнительные услуги
    initServices();
}

// ========== ИНИЦИАЛИЗАЦИЯ ==========
document.addEventListener('DOMContentLoaded', () => {
    initGallery();
    initEventListeners();
    updatePrice();
    
    const mainImage = document.getElementById('main-image');
    if (mainImage) {
        mainImage.addEventListener('click', nextImage);
    }
    
    document.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') nextImage();
        else if (event.key === 'ArrowLeft') prevImage();
    });
});