// Массив с путями к фотографиям для галереи
const images = [
    'src/dvd1.jpg',
    'src/dvd2.jpg',
    'src/dvd3.jpg',
    'src/dvd4.jpg',
    'src/dvd5.jpg',
    'src/dvd6.jpg'
];
let currentIndex = 0;

// Запускаем инициализацию после загрузки страницы
document.addEventListener('DOMContentLoaded', function() {
    initGallery();
});

// Инициализация галереи
function initGallery() {
    const thumbnailContainer = document.getElementById('thumbnail-container');
    if (!thumbnailContainer) {
        console.error('Контейнер для миниатюр не найден');
        return;
    }
    
    // Очищаем контейнер
    thumbnailContainer.innerHTML = '';
    
    // Создаем миниатюры для каждого изображения
    images.forEach((image, index) => {
        const thumb = document.createElement('img');
        thumb.src = image;
        thumb.className = 'thumbnail';
        thumb.alt = `Миниатюра ${index + 1}`;
        thumb.dataset.index = index;
        
        // Обработка ошибок загрузки изображений
        thumb.onerror = function() {
            console.log(`Не удалось загрузить изображение: ${image}`);
            this.src = 'https://via.placeholder.com/80x80?text=No+Image';
        };
        
        if (index === 0) {
            thumb.classList.add('active');
        }
        
        thumb.addEventListener('click', function() {
            changeImage(index);
        });
        
        thumbnailContainer.appendChild(thumb);
    });
    
    // Устанавливаем первое изображение
    const mainImage = document.getElementById('main-image');
    if (mainImage && images.length > 0) {
        mainImage.src = images[0];
        mainImage.onerror = function() {
            console.log(`Не удалось загрузить главное изображение: ${images[0]}`);
            this.src = 'https://via.placeholder.com/800x500?text=Photo+Not+Found';
        };
    }
    
    console.log('Галерея инициализирована, найдено изображений:', images.length);
}

// Функция смены изображения
function changeImage(index) {
    if (index < 0 || index >= images.length) return;
    
    currentIndex = index;
    const mainImage = document.getElementById('main-image');
    if (mainImage) {
        mainImage.src = images[currentIndex];
    }
    
    const thumbnails = document.querySelectorAll('.thumbnail');
    thumbnails.forEach((thumb, i) => {
        if (i === currentIndex) {
            thumb.classList.add('active');
        } else {
            thumb.classList.remove('active');
        }
    });
}

// Функция для следующего изображения
function nextImage() {
    if (images.length === 0) return;
    currentIndex = (currentIndex + 1) % images.length;
    changeImage(currentIndex);
}

// Функция для предыдущего изображения
function prevImage() {
    if (images.length === 0) return;
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    changeImage(currentIndex);
}

// Добавляем поддержку клавиатуры (стрелки влево/вправо)
document.addEventListener('keydown', function(event) {
    if (event.key === 'ArrowLeft') {
        prevImage();
    } else if (event.key === 'ArrowRight') {
        nextImage();
    }
});

// Добавляем обработчик клика на главное изображение для переключения (опционально)
const mainImage = document.getElementById('main-image');
if (mainImage) {
    mainImage.addEventListener('click', nextImage);
}