const uploadInput = document.getElementById('upload');
const image = document.getElementById('image-preview');
const controls = document.getElementById('editor-controls');
const downloadLink = document.getElementById('download-link');
const widthInput = document.getElementById('widthInput');
const heightInput = document.getElementById('heightInput');
const unitSelect = document.getElementById('unitSelect');
const pixelInfo = document.getElementById('pixelInfo');

// DPI (точек на дюйм) - стандартное значение для печати
const DPI = 300;
let cropper;
let currentUnit = 'cm';

// Конвертация единиц в пиксели
function convertToPixels(value, unit) {
    switch (unit) {
        case 'cm': return value * DPI / 2.54;
        case 'mm': return value * DPI / 25.4;
        case 'inch': return value * DPI;
        case 'px': return value;
        default: return value;
    }
}

// Обновление информации о размере в пикселях
function updatePixelInfo() {
    const width = parseFloat(widthInput.value) || 0;
    const height = parseFloat(heightInput.value) || 0;
    const unit = unitSelect.value;

    const widthPx = Math.round(convertToPixels(width, unit));
    const heightPx = Math.round(convertToPixels(height, unit));

    
}

// Обновление соотношения сторон
function updateAspectRatio() {
    const width = parseFloat(widthInput.value) || 1;
    const height = parseFloat(heightInput.value) || 1;
    const ratio = width / height;

    if (cropper) {
        cropper.setAspectRatio(ratio);
    }

    updatePixelInfo();
}

// Слушатели изменений
widthInput.addEventListener('input', updateAspectRatio);
heightInput.addEventListener('input', updateAspectRatio);
unitSelect.addEventListener('change', () => {
    currentUnit = unitSelect.value;
    // Изменяем шаг ввода в зависимости от выбранных единиц
    const step = currentUnit === 'mm' ? '0.1' : '0.01';
    widthInput.step = step;
    heightInput.step = step;
    updatePixelInfo();
});

// Инициализация
updatePixelInfo();

uploadInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => {
            image.src = reader.result;
            image.style.display = 'block';
            controls.style.display = 'block';

            if (cropper) cropper.destroy();

            const width = parseFloat(widthInput.value) || 1;
            const height = parseFloat(heightInput.value) || 1;
            const ratio = width / height;

            cropper = new Cropper(image, {
                aspectRatio: ratio,
                viewMode: 1,
            });
        };
        reader.readAsDataURL(file);
    }
});

function cropImage() {
    if (!cropper) return;

    const width = parseFloat(widthInput.value) || 1;
    const height = parseFloat(heightInput.value) || 1;
    const unit = unitSelect.value;

    const widthPx = convertToPixels(width, unit);
    const heightPx = convertToPixels(height, unit);

    const canvas = cropper.getCroppedCanvas({
        width: widthPx,
        height: heightPx,
    });

    canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        downloadLink.href = url;
        downloadLink.style.display = 'inline';
        downloadLink.click();
    }, 'image/jpeg', 0.9);
}