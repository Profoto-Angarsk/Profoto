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
        imgElement.style.left = `${Math.round(imgData.left)}px`;
        imgElement.style.top = `${Math.round(imgData.top)}px`;
        // Не задаём transform, если поворот 0 — иначе html2canvas смещает элемент
        imgElement.style.transform = imgData.rotation ? `rotate(${imgData.rotation}deg)` : '';
        imgElement.style.transformOrigin = 'center center';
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
        // Удаляем все существующие user-image элементы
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
            currentImageId = images[0].id;
            updateActiveImageReference();
            updateControlsFromActive();
        } else {
            currentImageId = null;
            currentImageElement = null;
            widthInput.value = 10;
            heightInput.value = 15;
            rotationInput.value = 0;
        }
    }

    // Обновить ссылку на текущий активный элемент
    function updateActiveImageReference() {
        if (currentImageId) {
            const imgData = getCurrentImageData();
            if (imgData && imgData.element && imgData.element.isConnected) {
                currentImageElement = imgData.element;
            } else {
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
        
        // Случайная позиция, чтобы новое фото не накладывалось на старые
        const randomLeft = Math.round(50 + Math.random() * 300);
        const randomTop = Math.round(50 + Math.random() * 300);
        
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
        
        imagesData[currentView].push(newImage);
        renderAllImages();
        
        currentImageId = newId;
        updateActiveImageReference();
        updateControlsFromActive();
        
        if (currentImageElement) {
            currentImageElement.style.outline = '2px solid #ff6b6b';
            setTimeout(() => {
                if (currentImageElement) currentImageElement.style.outline = '';
            }, 500);
        }
    }

    // ЗАГРУЗКА ФОТОГРАФИЙ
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
        
        imageUpload.value = '';
    });

    // Редактирование ширины
    widthInput.addEventListener('input', function () {
        const imgData = getCurrentImageData();
        if (imgData && currentImageElement) {
            imgData.width = parseFloat(this.value);
            const widthPx = cmToPx(imgData.width);
            currentImageElement.style.width = `${widthPx}px`;
        }
    });

    // Редактирование высоты
    heightInput.addEventListener('input', function () {
        const imgData = getCurrentImageData();
        if (imgData && currentImageElement) {
            imgData.height = parseFloat(this.value);
            const heightPx = cmToPx(imgData.height);
            currentImageElement.style.height = `${heightPx}px`;
        }
    });

    // Поворот (поле ввода)
    rotationInput.addEventListener('input', function () {
        let rotation = parseInt(this.value);
        if (isNaN(rotation)) rotation = 0;
        if (rotation < 0) rotation = 0;
        if (rotation > 360) rotation = 360;
        this.value = rotation;
        
        const imgData = getCurrentImageData();
        if (imgData && currentImageElement) {
            imgData.rotation = rotation;
            currentImageElement.style.transform = rotation ? `rotate(${rotation}deg)` : '';
        }
    });

    // Поворот влево
    rotateLeftBtn.addEventListener('click', function () {
        const newRotation = (parseInt(rotationInput.value) - 15 + 360) % 360;
        rotationInput.value = newRotation;
        const imgData = getCurrentImageData();
        if (imgData && currentImageElement) {
            imgData.rotation = newRotation;
            currentImageElement.style.transform = newRotation ? `rotate(${newRotation}deg)` : '';
        }
    });

    // Поворот вправо
    rotateRightBtn.addEventListener('click', function () {
        const newRotation = (parseInt(rotationInput.value) + 15) % 360;
        rotationInput.value = newRotation;
        const imgData = getCurrentImageData();
        if (imgData && currentImageElement) {
            imgData.rotation = newRotation;
            currentImageElement.style.transform = newRotation ? `rotate(${newRotation}deg)` : '';
        }
    });

    // ПЕРЕТАСКИВАНИЕ
    function startDrag(e, imgId) {
        if (currentImageId !== imgId) {
            if (currentImageElement) {
                currentImageElement.style.outline = '';
            }
            currentImageId = imgId;
            updateActiveImageReference();
            updateControlsFromActive();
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
        
        // Ограничение перемещения внутри контейнера (по offsetWidth/offsetHeight,
        // чтобы не зависеть от поворота)
        const containerWidth = tShirtContainer.clientWidth;
        const containerHeight = tShirtContainer.clientHeight;
        const imgWidth = currentImageElement.offsetWidth;
        const imgHeight = currentImageElement.offsetHeight;
        
        newLeft = Math.max(0, Math.min(newLeft, containerWidth - imgWidth));
        newTop = Math.max(0, Math.min(newTop, containerHeight - imgHeight));
        
        // Округляем, чтобы html2canvas не давал субпиксельных смещений
        newLeft = Math.round(newLeft);
        newTop = Math.round(newTop);
        
        currentImageElement.style.left = `${newLeft}px`;
        currentImageElement.style.top = `${newTop}px`;
        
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
        tShirtContainer.addEventListener('click', (e) => {
            const target = e.target;
            if (target.classList && target.classList.contains('user-image')) {
                const imgId = parseInt(target.id.replace('user-img-', ''));
                if (!isNaN(imgId) && currentImageId !== imgId) {
                    if (currentImageElement) {
                        currentImageElement.style.outline = '';
                    }
                    currentImageId = imgId;
                    updateActiveImageReference();
                    updateControlsFromActive();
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

    // Сохранение дизайна
    saveButton.addEventListener('click', function () {
        const images = getCurrentImages();
        
        // Показываем изображения текущей стороны и фиксируем округлённые позиции
        images.forEach(imgData => {
            if (imgData.element && imgData.element.isConnected) {
                imgData.element.style.left = `${Math.round(imgData.left)}px`;
                imgData.element.style.top  = `${Math.round(imgData.top)}px`;
                imgData.element.style.display = 'block';
            }
        });
        
        // Скрываем изображения другой стороны
        const otherSide = currentView === 'front' ? 'back' : 'front';
        imagesData[otherSide].forEach(imgData => {
            if (imgData.element && imgData.element.isConnected) {
                imgData.element.style.display = 'none';
            }
        });
        
        html2canvas(tShirtContainer, {
            scale: 2,
            backgroundColor: null,
            useCORS: true,
            scrollX: 0,
            scrollY: 0,
            windowWidth: tShirtContainer.scrollWidth,
            windowHeight: tShirtContainer.scrollHeight
        }).then(canvas => {
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = 'мой-дизайн-футболки.png';
            link.href = dataUrl;
            link.click();
            
            // Восстанавливаем отображение
            images.forEach(imgData => {
                if (imgData.element && imgData.element.isConnected) {
                    imgData.element.style.display = 'block';
                }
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
    });

    backViewBtn.addEventListener('click', function () {
        currentView = 'back';
        document.getElementById('t-shirt-template').src = 'src/zad.png';
        renderAllImages();
    });

    // УДАЛЕНИЕ ВЫБРАННОГО ИЗОБРАЖЕНИЯ ПО Delete
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Delete' && currentImageId !== null) {
            const index = getCurrentImages().findIndex(img => img.id === currentImageId);
            if (index !== -1) {
                getCurrentImages().splice(index, 1);
                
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