const phoneInput = document.getElementById('phone-input');
const orderBtnn = document.getElementById('order-btn');
const phoneError = document.getElementById('phone-error');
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

document.querySelectorAll('.info-header').forEach(header => {
    header.addEventListener('click', () => {
        const section = header.parentElement;
        const content = header.nextElementSibling;
        const icon = header.querySelector('.toggle-icon');

        section.classList.toggle('active');

        if (section.classList.contains('active')) {
            icon.textContent = '-';
        } else {
            icon.textContent = '+';
        }
    });
});
// Автоматическое добавление +7
phoneInput.addEventListener('input', function (e) {
    let value = this.value.replace(/\D/g, '');

    // Автодобавление +7 если его нет
    if (!value.startsWith('7') && !value.startsWith('+7')) {
        value = '7' + value;
    }

    // Форматирование номера
    let formattedValue = '+7';
    if (value.length > 1) {
        formattedValue += ' (' + value.substring(1, 4);
    }
    if (value.length > 4) {
        formattedValue += ') ' + value.substring(4, 7);
    }
    if (value.length > 7) {
        formattedValue += '-' + value.substring(7, 9);
    }
    if (value.length > 9) {
        formattedValue += '-' + value.substring(9, 11);
    }

    this.value = formattedValue;
    validateForm();
});
// Функции для работы галереи
function changeImage(index) {
    currentIndex = index;
    document.getElementById('main-image').src = images[currentIndex];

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

// Обработчики событий галереи
document.getElementById('main-image').addEventListener('click', nextImage);
document.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowRight') nextImage();
    else if (event.key === 'ArrowLeft') prevImage();
});

// Калькулятор стоимости
const formatPrices = {
    "10×15 (А6)": 30,
    "15×15": 40,
    "15×18.5": 45,
    "15×21 (А5)": 50,
    "21×30 (А4)": 70,
    "30×40 (А3)": 120
};

const formatOptions = document.querySelectorAll('.format-option');
const quantityInput = document.querySelector('.quantity-input');
const priceElement = document.querySelector('.price');
const orderBtn = document.getElementById('order-btn');

let selectedFormat = "10×15 (А6)";
let quantity = 1;
let totalPrice = 30;

// Выбор формата
formatOptions.forEach(option => {
    option.addEventListener('click', () => {
        formatOptions.forEach(opt => opt.classList.remove('selected'));
        option.classList.add('selected');
        selectedFormat = option.textContent;
        updatePrice();
    });
});

// Инициализация - выбираем первый формат по умолчанию
formatOptions[0].classList.add('selected');

// Изменение количества
quantityInput.addEventListener('change', () => {
    quantity = parseInt(quantityInput.value) || 1;
    updatePrice();
});

// Обновление цены
function updatePrice() {
    const pricePerUnit = formatPrices[selectedFormat];
    totalPrice = pricePerUnit * quantity;
    priceElement.textContent = `Стоимость заказа: ${totalPrice} ₽`;
}

// Отправка заказа
orderBtn.addEventListener('click', () => {
    const paperType = document.querySelector('input[name="paper"]:checked').value;
    const paperName = paperType === 'matte' ? 'матовая' : 'глянцевая';

    const orderDetails = {
        format: selectedFormat,
        quantity: quantity,
        paper: paperName,
        totalPrice: totalPrice,
        date: new Date().toLocaleString()
    };

    alert(`Заказ оформлен!\nФормат: ${selectedFormat}\nКоличество: ${quantity}\nБумага: ${paperName}\nСумма: ${totalPrice} ₽\n\n(В реальном приложении эти данные были бы отправлены на сервер)`);
    console.log('Данные заказа:', orderDetails);
});

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function () {
    initGallery();
});

// Обновлённая функция отправки заказа
orderBtn.addEventListener('click', function () {
    const phoneInput = document.querySelector('.phone-input');
    if (!phoneInput.value) {
        alert('Пожалуйста, укажите ваш телефон');
        return;
    }

    const location = document.querySelector('.location-select').value;
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;

    const orderDetails = {
        phone: phoneInput.value,
        location: location,
        format: selectedFormat,
        quantity: quantity,
        paper: paperName,
        payment: paymentMethod === 'card' ? 'Картой' : 'Наличные',
        totalPrice: totalPrice,
        date: new Date().toLocaleString()
    };

    // Здесь должна быть реальная отправка данных
    alert(`Заказ оформлен!\nТелефон: ${orderDetails.phone}\nАдрес: ${orderDetails.location}\nФормат: ${orderDetails.format}\nКоличество: ${orderDetails.quantity}\nБумага: ${orderDetails.paper}\nОплата: ${orderDetails.payment}\nСумма: ${orderDetails.totalPrice} ₽`);

    console.log('Данные заказа:', orderDetails);

    // Если выбрана оплата картой - перенаправляем на платёжную страницу
    if (paymentMethod === 'card') {
        // Здесь должен быть код для перехода на платёжный шлюз
        alert('Перенаправляем на страницу оплаты картой...');
    }
});

// Функция валидации телефона
function validatePhone(phone) {
    // Минимальная проверка - хотя бы 11 цифр
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 11;
}

// Обработчик кнопки заказа
document.getElementById('order-btn').addEventListener('click', function () {
    const phoneInput = document.getElementById('phone-input');
    const phoneError = document.getElementById('phone-error');
    const phone = phoneInput.value;

    // Сбрасываем сообщение об ошибке
    phoneError.style.display = 'none';

    // Проверяем телефон
    if (!phone || !validatePhone(phone)) {
        phoneError.style.display = 'block';
        phoneInput.focus();
        return false; // Прерываем отправку
    }

    // Если телефон валиден - продолжаем оформление
    const location = document.querySelector('.location-select').value;
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;

    const orderDetails = {
        phone: phone,
        location: location,
        format: selectedFormat,
        quantity: quantity,
        paper: paperName,
        payment: paymentMethod === 'card' ? 'Картой' : 'Наличные',
        totalPrice: totalPrice,
        date: new Date().toLocaleString()
    };


    // Отправка данных (замените на реальную логику)
    console.log('Заказ создан:', orderDetails);
    alert('Заказ успешно оформлен!');

    // Если выбрана оплата картой
    if (paymentMethod === 'card') {
        processCardPayment(totalPrice);
    }

    return true;
});

// Функция обработки оплаты картой (заглушка)
function processCardPayment(amount) {
    alert(`Перенаправляем на страницу оплаты ${amount} ₽ картой...`);
    // Здесь должна быть реальная интеграция с платежной системой
}

// Проверка при потере фокуса
phoneInput.addEventListener('blur', function () {
    if (this.value.length < 4) { // Только +7
        this.value = '';
    }
});

// Валидация формы
function validateForm() {
    const phoneDigits = phoneInput.value.replace(/\D/g, '');
    const isValid = phoneDigits.length >= 11; // +7 и 10 цифр

    if (isValid) {
        orderBtn.disabled = false;
        phoneError.style.display = 'none';
        phoneInput.classList.remove('invalid');
    } else {
        orderBtn.disabled = true;
        phoneError.style.display = 'block';
        phoneInput.classList.add('invalid');
    }
}

// Обработчик отправки
orderBtn.addEventListener('click', function (e) {
    e.preventDefault();

    if (phoneInput.value.replace(/\D/g, '').length < 11) {
        phoneError.style.display = 'block';
        phoneInput.classList.add('invalid');
        return;
    }

    createOrder();
});

function createOrder() {
    alert('Заказ оформлен на номер: ' + phoneInput.value);
    // Здесь будет ваша логика отправки
}