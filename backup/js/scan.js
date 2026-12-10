const copiesInput = document.getElementById('copies-input');
const pagesInput = document.getElementById('pages-input');
const colorRadios = document.querySelectorAll('input[name="color"]');
const scanFileInput = document.getElementById('scan-file-input');
const priceDisplay = document.getElementById('price-display');
const phoneInput = document.getElementById('phone-input');
const orderBtn = document.getElementById('order-btn');
const phoneError = document.getElementById('phone-error');
const rates = { bw: 10, color: 30 };

function calculatePrice() {
    const copies = parseInt(copiesInput.value) || 1;
    const pages = parseInt(pagesInput.value) || 1;
    const color = document.querySelector('input[name="color"]:checked').value;
    const total = copies * pages * rates[color];
    priceDisplay.textContent = `Стоимость заказа: ${total} ₽`;
    return total;
}

function validatePhone() {
    const digits = phoneInput.value.replace(/\D/g, '');
    return digits.length === 11;
}

function updateFormState() {
    const validPhone = validatePhone();
    if (validPhone) {
        phoneError.style.display = 'none';
        phoneInput.classList.remove('invalid');
    } else {
        phoneError.style.display = 'block';
        phoneInput.classList.add('invalid');
    }
    orderBtn.disabled = !(validPhone && scanFileInput.files.length > 0);
}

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
    updateFormState()
});

copiesInput.addEventListener('input', calculatePrice);
pagesInput.addEventListener('input', calculatePrice);
colorRadios.forEach(r => r.addEventListener('change', calculatePrice));
phoneInput.addEventListener('input', updateFormState);
scanFileInput.addEventListener('change', updateFormState);

//orderBtn.addEventListener('click', () => {
//    if (!validatePhone() || scanFileInput.files.length === 0) {
//        alert('Проверьте телефон и загрузку файла для сканирования');
//        return;
//    }
//    const details = {
//        copies: copiesInput.value,
//        pages: pagesInput.value,
//        color: document.querySelector('input[name="color"]:checked').value === 'color' ? 'цветное' : 'чёрно-белое',
//        fileName: scanFileInput.files[0].name,
//        total: calculatePrice(),
//        phone: phoneInput.value
//    };
//    alert(`Заказ оформлен!
//Копий: ${details.copies}
//Страниц: ${details.pages}
//Цветность: ${details.color}
//Файл: ${details.fileName}
//Сумма: ${details.total} ₽
//Телефон: ${details.phone}`);
//    console.log('Данные заказа:', details);
//});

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

document.addEventListener('DOMContentLoaded', calculatePrice);
orderBtn.addEventListener('click', () => {
    if (!validatePhone() || scanFileInput.files.length === 0) {
        alert('Проверьте телефон и загрузку файла для сканирования');
        return;
    }

    const details = {
        copies: copiesInput.value,
        pages: pagesInput.value,
        color: document.querySelector('input[name="color"]:checked').value === 'color' ? 'цветное' : 'чёрно-белое',
        fileName: scanFileInput.files[0].name,
        total: calculatePrice(),
        phone: phoneInput.value
    };

    // Формируем данные для отправки
    const formData = new FormData();
    for (const key in details) {
        formData.append(key, details[key]);
    }

    formData.append('scanFile', scanFileInput.files[0]);

    fetch('send_mail_scan.php', {
        method: 'POST',
        body: formData
    })
        .then(response => response.json())
        .then(data => {
            if (data.status === "success") {
                alert('Заказ отправлен на почту!');
            } else {
                alert(`Ошибка: ${data.message}`);
            }
        })
        .catch(error => {
            alert('Ошибка отправки заказа');
            console.log('Ошибка:', error);
        });
});

