// Минимальный JS файл - одно фото, без стрелок и навигации
document.addEventListener('DOMContentLoaded', function() {
    const mainImage = document.getElementById('main-image');
    
    if (mainImage) {
        mainImage.src = 'src/documenti1.jpg';
        mainImage.alt = 'Основное фото';
        
        mainImage.onerror = function() {
            this.src = 'https://via.placeholder.com/800x600?text=No+Image';
        };
    }
});