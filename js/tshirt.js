document.addEventListener('DOMContentLoaded', function () {
    // Элементы интерфейса
    const imageUpload = document.getElementById('image-upload');
    const widthInput = document.getElementById('image-width');
    const heightInput = document.getElementById('image-height');
    const rotationInput = document.getElementById('image-rotation');
    const rotateLeftBtn = document.getElementById('rotate-left');
    const rotateRightBtn = document.getElementById('rotate-right');
    const saveButton = document.getElementById('save-design');
    const frontViewBtn = document.getElementById('front-view');
    const backViewBtn = document.getElementById('back-view');

    // Контейнер для футболки
    const tShirtContainer = document.getElementById('t-shirt-container');
    
    // МАССИВ для хранения ВСЕХ изображений (для каждой стороны)
    let imagesData = {
        front: [],  // каждый элемент: { id, src, width, height, rotation, left, top, element }
        back: []
    };
    
    let nextId = 1;
    let currentView = 'front';
    let currentImageId = null;  // ID выбранного для редактирования изображения
    let currentImageElement = null;

    // DPI для пересчета
    const DPI = 96;
    const SCALE_FACTOR = 5;  // уменьшение для удобства отображения

    // Переменные для перетаскивания
    let isDragging = false;
    let dragStartX, dragStartY, dragStartLeft, dragStartTop;
    let draggedImageId = null;

    // Получить массив изображений для текущей стороны
    function getCurrentImages() {
        return imagesData[currentView];
    }

    // Получить данные текущего выбранного изображения
    function getCurrentImageData() {
        if (currentImageId === null) return null;
        return getCurrentImages().find(img => img.id === currentImageId);
    }

    // Пересчет размеров в пиксели
    function cmToPx(cm) {
        return (cm * DPI) / 2.54 / SCALE_FACTOR;
    }

    // Применить параметры к элементу изображения
    function applyImageParams(imgElement, imgData) {
        const widthPx = cmToPx(imgData.width);
        const heightPx = cmToPx(imgData.height);
        
        imgElement.style.width = `${widthPx}px`;
        imgElement.style.height = `${heightPx}px`;
        imgElement.style.transform = `rotate(${imgData.rotation}deg)`;
        imgElement.style.left = `${imgData.left}px`;
        imgElement.style.top = `${imgData.top}px`;
        imgElement.src = imgData.src;
    }

    // Создать новый DOM элемент для изображения
    function createImageElement(imgData) {
        const img = document.createElement('img');
        img.className = 'user-image';
        img.id = `user-img-${imgData.id}`;
        img.style.position = 'absolute';
        img.style.cursor = 'grab';
        img.style.display = 'block';
        img.draggable = false;
        
        applyImageParams(img, imgData);
        
        // Обработчик начала перетаскивания
        img.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            startDrag(e, imgData.id);
        });
        
        return img;
    }

    // ОТРИСОВКА ВСЕХ ИЗОБРАЖЕНИЙ (сохраняет все!)
    function renderAllImages() {
        // Получаем все существующие user-image элементы (кроме шаблона)
        const existingImages = tShirtContainer.querySelectorAll('.user-image');
        existingImages.forEach(img => img.remove());
        
        // Рисуем все изображения для текущей стороны
        const images = getCurrentImages();
        images.forEach(imgData => {
            const imgElement = createImageElement(imgData);
            tShirtContainer.appendChild(imgElement);
            imgData.element = imgElement;
        });
        
        // Если есть выбранное изображение, обновляем контролы
        if (currentImageId && images.find(img => img.id === currentImageId)) {
            updateActiveImageReference();
            updateControlsFromActive();
        } else if (images.length > 0) {
            // Если выбранного нет, выбираем первое
            currentImageId = images[0].id;
            updateActiveImageReference();
            updateControlsFromActive();
        } else {
            currentImageId = null;
            currentImageElement = null;
            // Очищаем контролы
            widthInput.value = 10;
            heightInput.value = 15;
            rotationInput.value = 0;
        }
    }

    // Обновить ссылку на текущий активный элемент
    function updateActiveImageReference() {
        if (currentImageId) {
            const imgData = getCurrentImageData();
            if (imgData && imgData.element) {
                currentImageElement = imgData.element;
            } else {
                // Ищем по ID
                currentImageElement = document.getElementById(`user-img-${currentImageId}`);
                if (currentImageElement && imgData) {
                    imgData.element = currentImageElement;
                }
            }
        } else {
            currentImageElement = null;
        }
    }

    // Обновить контролы из активного изображения
    function updateControlsFromActive() {
        const imgData = getCurrentImageData();
        if (imgData) {
            widthInput.value = imgData.width;
            heightInput.value = imgData.height;
            rotationInput.value = imgData.rotation;
        }
    }

    // ДОБАВЛЕНИЕ НОВОГО ИЗОБРАЖЕНИЯ (сохраняя старые)
    function addNewImage(src) {
        const newId = nextId++;
        
        // Вычисляем случайную позицию, чтобы новое фото не накладывалось на старые
        const randomLeft = 50 + Math.random() * 300;
        const randomTop = 50 + Math.random() * 300;
        
        const newImage = {
            id: newId,
            src: src,
            width: 10,
            height: 15,
            rotation: 0,
            left: randomLeft,
            top: randomTop,
            element: null
        };
        
        // Добавляем в массив (СТАРЫЕ СОХРАНЯЮТСЯ)
        imagesData[currentView].push(newImage);
        
        // Перерисовываем ВСЕ изображения (старые + новое)
        renderAllImages();
        
        // Выбираем новое изображение для редактирования
        currentImageId = newId;
        updateActiveImageReference();
        updateControlsFromActive();
        
        // Подсвечиваем выбранное (можно добавить рамку)
        if (currentImageElement) {
            currentImageElement.style.outline = '2px solid #ff6b6b';
            setTimeout(() => {
                if (currentImageElement) currentImageElement.style.outline = '';
            }, 500);
        }
    }

    // ЗАГРУЗКА ФОТОГРАФИЙ (поддерживает несколько файлов и сохраняет старые)
    imageUpload.addEventListener('change', function (e) {
        const files = Array.from(e.target.files);
        
        files.forEach(file => {
            if (file && file.type.startsWith('image/')) {
                const reader = new FileReader();
                
                reader.onload = function (event) {
                    addNewImage(event.target.result);
                };
                
                reader.readAsDataURL(file);
            }
        });
        
        // Очищаем input, чтобы можно было загружать снова
        imageUpload.value = '';
    });

    // Редактирование размера
    widthInput.addEventListener('input', function () {
        const imgData = getCurrentImageData();
        if (imgData && currentImageElement) {
            imgData.width = parseFloat(this.value);
            const widthPx = cmToPx(imgData.width);
            currentImageElement.style.width = `${widthPx}px`;
        }
    });

    heightInput.addEventListener('input', function () {
        const imgData = getCurrentImageData();
        if (imgData && currentImageElement) {
            imgData.height = parseFloat(this.value);
            const heightPx = cmToPx(imgData.height);
            currentImageElement.style.height = `${heightPx}px`;
        }
    });

    // Поворот
    rotationInput.addEventListener('input', function () {
        let rotation = parseInt(this.value);
        if (rotation < 0) rotation = 0;
        if (rotation > 360) rotation = 360;
        this.value = rotation;
        
        const imgData = getCurrentImageData();
        if (imgData && currentImageElement) {
            imgData.rotation = rotation;
            currentImageElement.style.transform = `rotate(${rotation}deg)`;
        }
    });

    rotateLeftBtn.addEventListener('click', function () {
        const newRotation = (parseInt(rotationInput.value) - 15 + 360) % 360;
        rotationInput.value = newRotation;
        const imgData = getCurrentImageData();
        if (imgData && currentImageElement) {
            imgData.rotation = newRotation;
            currentImageElement.style.transform = `rotate(${newRotation}deg)`;
        }
    });

    rotateRightBtn.addEventListener('click', function () {
        const newRotation = (parseInt(rotationInput.value) + 15) % 360;
        rotationInput.value = newRotation;
        const imgData = getCurrentImageData();
        if (imgData && currentImageElement) {
            imgData.rotation = newRotation;
            currentImageElement.style.transform = `rotate(${newRotation}deg)`;
        }
    });

    // ПЕРЕТАСКИВАНИЕ
    function startDrag(e, imgId) {
        // Если перетаскиваем другое изображение, переключаемся на него
        if (currentImageId !== imgId) {
            // Убираем подсветку с предыдущего
            if (currentImageElement) {
                currentImageElement.style.outline = '';
            }
            currentImageId = imgId;
            updateActiveImageReference();
            updateControlsFromActive();
            // Подсвечиваем выбранное
            if (currentImageElement) {
                currentImageElement.style.outline = '2px solid #ff6b6b';
            }
        }
        
        if (!currentImageElement) return;
        
        isDragging = true;
        draggedImageId = imgId;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragStartLeft = parseInt(currentImageElement.style.left) || 150;
        dragStartTop = parseInt(currentImageElement.style.top) || 150;
        
        currentImageElement.style.cursor = 'grabbing';
        e.preventDefault();
    }

    function dragImage(e) {
        if (!isDragging || !currentImageElement) return;
        
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        
        let newLeft = dragStartLeft + dx;
        let newTop = dragStartTop + dy;
        
        // Ограничение перемещения внутри контейнера
        const containerRect = tShirtContainer.getBoundingClientRect();
        const imgRect = currentImageElement.getBoundingClientRect();
        
        newLeft = Math.max(0, Math.min(newLeft, containerRect.width - imgRect.width));
        newTop = Math.max(0, Math.min(newTop, containerRect.height - imgRect.height));
        
        currentImageElement.style.left = `${newLeft}px`;
        currentImageElement.style.top = `${newTop}px`;
        
        // Сохраняем позицию
        const imgData = getCurrentImageData();
        if (imgData) {
            imgData.left = newLeft;
            imgData.top = newTop;
        }
    }

    function endDrag() {
        isDragging = false;
        draggedImageId = null;
        if (currentImageElement) {
            currentImageElement.style.cursor = 'grab';
        }
    }

    document.addEventListener('mousemove', dragImage);
    document.addEventListener('mouseup', endDrag);

    // КЛИК ПО ФОТОГРАФИИ ДЛЯ ВЫБОРА
    function setupImageSelection() {
        // Делегирование событий для выбора изображения
        tShirtContainer.addEventListener('click', (e) => {
            const target = e.target;
            if (target.classList && target.classList.contains('user-image')) {
                const imgId = parseInt(target.id.replace('user-img-', ''));
                if (!isNaN(imgId) && currentImageId !== imgId) {
                    // Убираем подсветку с предыдущего
                    if (currentImageElement) {
                        currentImageElement.style.outline = '';
                    }
                    currentImageId = imgId;
                    updateActiveImageReference();
                    updateControlsFromActive();
                    // Подсвечиваем выбранное
                    if (currentImageElement) {
                        currentImageElement.style.outline = '2px solid #ff6b6b';
                        setTimeout(() => {
                            if (currentImageElement && currentImageId === imgId) {
                                currentImageElement.style.outline = '';
                            }
                        }, 800);
                    }
                }
                e.stopPropagation();
            }
        });
    }

    // Сохранение дизайна (со всеми фотографиями)
    saveButton.addEventListener('click', function () {
        // Показываем все изображения текущей стороны
        const images = getCurrentImages();
        images.forEach(imgData => {
            if (imgData.element) imgData.element.style.display = 'block';
        });
        
        // Скрываем изображения другой стороны
        const otherSide = currentView === 'front' ? 'back' : 'front';
        imagesData[otherSide].forEach(imgData => {
            if (imgData.element) imgData.element.style.display = 'none';
        });
        
        html2canvas(tShirtContainer, {
            scale: 2,
            backgroundColor: null
        }).then(canvas => {
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = 'мой-дизайн-футболки.png';
            link.href = dataUrl;
            link.click();
            
            // Восстанавливаем отображение
            images.forEach(imgData => {
                if (imgData.element) imgData.element.style.display = 'block';
            });
        }).catch(error => {
            console.error('Ошибка:', error);
            alert('Не удалось сохранить изображение.');
        });
    });

    // Переключение между передом и задом
    frontViewBtn.addEventListener('click', function () {
        currentView = 'front';
        document.getElementById('t-shirt-template').src = 'src/pered.png';
        renderAllImages();
        setupImageSelection();
    });

    backViewBtn.addEventListener('click', function () {
        currentView = 'back';
        document.getElementById('t-shirt-template').src = 'src/zad.png';
        renderAllImages();
        setupImageSelection();
    });

    // УДАЛЕНИЕ ВЫБРАННОГО ИЗОБРАЖЕНИЯ (опционально, можно добавить кнопку)
    // Добавляем возможность удалить выбранное фото по клавише Delete
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Delete' && currentImageId !== null) {
            const index = getCurrentImages().findIndex(img => img.id === currentImageId);
            if (index !== -1) {
                getCurrentImages().splice(index, 1);
                
                // Выбираем первое изображение или null
                const remaining = getCurrentImages();
                if (remaining.length > 0) {
                    currentImageId = remaining[0].id;
                } else {
                    currentImageId = null;
                    currentImageElement = null;
                    widthInput.value = 10;
                    heightInput.value = 15;
                    rotationInput.value = 0;
                }
                
                renderAllImages();
                updateActiveImageReference();
                updateControlsFromActive();
            }
        }
    });

    // Инициализация
    function init() {
        renderAllImages();
        setupImageSelection();
    }
    
    init();
});