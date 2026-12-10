class BusinessCardDesign {

    constructor(options) {
        this.container = options.container;
        this.width = options.width || 400;
        this.height = options.height || 250;
        this.icons = options.icons || [];
        this.download = options.download || false;
        this.colorpicker = options.colorpicker || false;
        this.imagecontainer = options.imagecontainer || '';
        this.bgcolor = options.bgcolor || '#fff';
        this.stage = {};
        this.layer = {};
        this.background = {};
        this.__transformer = null;
        this.__textTransformer = null;
        this.selectedImage = null;
        this.selectedText = null;
    }

    Run() {
        this.stage = new Konva.Stage({
            container: this.container,
            width: this.width,
            height: this.height,
        });
        this.Layer();
        this.setBGInitially();
        this.Download();
        this.ColorPicker();
        this.setIcons();
        this.handleDelete();
    }

    Layer() {
        this.layer = new Konva.Layer();
        this.stage.add(this.layer);
    }

    setBGColor(color) {
        this.background.fill(color);
        this.layer.draw();
    }

    setBGInitially() {
        this.background = new Konva.Rect({
            width: this.stage.width(),
            height: this.stage.height(),
            fill: this.bgcolor,
        });
        this.layer.add(this.background);
    }

    setIcons() {
        if (!this.icons.length) return;
        this.icons.forEach(cfg => {
            const img = new Image();
            img.src = cfg.src;
            img.onload = () => {
                const icon = new Konva.Image({
                    x: cfg.x, y: cfg.y,
                    image: img,
                    width: cfg.width, height: cfg.height,
                    rotation: cfg.rotation || 0,
                });
                this._attachBasicHandlers(icon);
                this.layer.add(icon);
                this.layer.draw();
            };
        });
    }

    Download() {
        if (!this.download || !this.download.container) return;
        document.getElementById(this.download.container)
            .addEventListener('click', () => {
                const dataURL = this.stage.toDataURL();
                const link = document.createElement('a');
                link.href = dataURL;
                link.download = this.download.filename;
                link.click();
            });
    }

    ColorPicker() {
        if (!this.colorpicker) return;
        document.getElementById(this.colorpicker)
            .addEventListener('input', e => this.setBGColor(e.target.value));
    }

    handleDelete() {
        window.addEventListener('keydown', e => {
            if (e.key === 'Delete') {
                if (this.selectedImage) {
                    this.selectedImage.destroy();
                    this.clearTransformer();
                }
                if (this.selectedText) {
                    this.selectedText.destroy();
                    this.clearTextTransformer();
                }
                this.layer.draw();
            }
        });
    }

    addImage(fileDataURL) {
        const imgObj = new Image();
        imgObj.src = fileDataURL;
        imgObj.onload = () => {
            const image = new Konva.Image({
                image: imgObj,
                width: 200, height: 100,
                draggable: true
            });
            this._attachBasicHandlers(image);
            this.layer.add(image);
            this.layer.draw();
        };
    }

    addTextNode(textValue, fontFamily) {
        const txt = new Konva.Text({
            x: 50, y: 50,
            text: textValue,
            fontSize: 16,
            fontFamily,
            draggable: true
        });
        this._attachBasicHandlers(txt);
        this.layer.add(txt);
        this.layer.draw();
    }

    _attachBasicHandlers(node) {
        node.on('click', e => {
            this.clearTransformer();
            this.__transformer = new Konva.Transformer({ nodes: [node], keepRatio: true, rotateEnabled: true });
            this.layer.add(this.__transformer);
            this.__transformer.attachTo(node);
            if (node.className === 'Text') {
                this.selectedText = node;
                // синхронизируем селектор шрифтов с выбранным текстом
                const fs = document.getElementById('font-selector');
                if (fs) fs.value = node.fontFamily();
            }
            else this.selectedImage = node;
            this.layer.draw();
            e.cancelBubble = true;
        });
        this.stage.on('click', () => this.clearTransformer());
    }

    clearTransformer() {
        if (this.__transformer) {
            this.__transformer.destroy();
            this.__transformer = null;
            this.selectedImage = null;
            this.selectedText = null;
            this.layer.draw();
        }
    }

    clearTextTransformer() {
        if (this.__textTransformer) {
            this.__textTransformer.destroy();
            this.__textTransformer = null;
            this.layer.draw();
        }
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const front = new BusinessCardDesign({
        container: 'card-designer-front',
        download: { container: 'download-button', filename: 'front.png' },
        imagecontainer: 'bg-image-input',
        colorpicker: 'bg-color-picker'
    });
    front.Run();
    const back = new BusinessCardDesign({
        container: 'card-designer-back',
        download: { container: 'download-button', filename: 'back.png' },
        imagecontainer: 'bg-image-input',
        colorpicker: 'bg-color-picker'
    });
    back.Run();

    let active = front;
    document.getElementById('toggle-side-button').addEventListener('click', () => {
        const f = document.getElementById('card-designer-front');
        const b = document.getElementById('card-designer-back');
        if (active === front) { f.style.display = 'none'; b.style.display = 'block'; active = back; }
        else { b.style.display = 'none'; f.style.display = 'block'; active = front; }
        document.getElementById('toggle-side-button').textContent = active === front ? 'Показать обратную сторону' : 'Показать лицевую сторону';
    });

    // Кнопка «Добавить изображение»
    document.getElementById('bg-image-button').addEventListener('click', () => {
        document.getElementById('bg-image-input').click();
    });

    // Обработчик change — сброс value сразу, а не внутри onload
    document.getElementById('bg-image-input').addEventListener('change', e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
            active.addImage(ev.target.result);
        };
        reader.readAsDataURL(file);
        // Сразу сброс value, чтобы можно было выбрать тот же файл снова
        e.target.value = '';
    });

    document.getElementById('add-text-button').addEventListener('click', () => {
        const txtInput = document.getElementById('custom-text-input');
        const textValue = txtInput.value.trim();
        if (!textValue) return;  // ничего не добавляем, если пусто

        const font = document.getElementById('font-selector').value;
        active.addTextNode(textValue, font);

        txtInput.value = '';        // очищаем поле
    });

    document.getElementById('bg-color-button').addEventListener('click', () => document.getElementById('bg-color-picker').click());
    document.getElementById('bg-color-picker').addEventListener('input', e => active.setBGColor(e.target.value));

    document.getElementById('font-selector').addEventListener('change', e => {
        const font = e.target.value;
        if (active.selectedText) {
            active.selectedText.fontFamily(font);
            active.layer.draw();
        }
    });

    // Скачивание текущей стороны визитки напрямую
    document.getElementById('download-button').addEventListener('click', () => {
        const dataURL = active.stage.toDataURL();
        const link = document.createElement('a');
        link.href = dataURL;
        link.download = active === front ? 'front.png' : 'back.png';
        link.click();
    });
});
