/*:
 * @target MZ
 * @plugindesc Увеличенное лицо персонажа над окном сообщений (рабочий вариант)
 * @author ChatGPT
 *
 * @param Scale
 * @text Масштаб
 * @desc Во сколько раз увеличить лицо
 * @type number
 * @decimals 2
 * @default 1.5
 *
 * @param Offset X
 * @text Смещение по X
 * @type number
 * @default 50
 *
 * @param Offset Y
 * @text Смещение по Y
 * @type number
 * @default 50
 */

(() => {
    const params = PluginManager.parameters('CustomFaceSprite');
    const SCALE = parseFloat(params['Scale'] || 1.5);
    const OFFSET_X = parseInt(params['Offset X'] || 50);
    const OFFSET_Y = parseInt(params['Offset Y'] || 50);

    let _globalFaceSprite = null;

    // Создаём глобальный спрайт лица в Spriteset_Map
    const _Spriteset_Map_initialize = Spriteset_Map.prototype.initialize;
    Spriteset_Map.prototype.initialize = function() {
        _Spriteset_Map_initialize.call(this);
        if (!_globalFaceSprite) {
            _globalFaceSprite = new Sprite();
            _globalFaceSprite.z = 9999;
            _globalFaceSprite.visible = false;
            this.addChild(_globalFaceSprite);
        }
    };

    // Отрисовка лица
    Window_Message.prototype.drawMessageFace = function(faceName, faceIndex) {
        if (!faceName || !_globalFaceSprite) return;

        const fw = Window_Base._faceWidth;
        const fh = Window_Base._faceHeight;

        const bitmap = ImageManager.loadFace(faceName);

        // Ждём готовности изображения
        const tryDraw = () => {
            if (bitmap.isReady()) {
                const sx = (faceIndex % 4) * fw;
                const sy = Math.floor(faceIndex / 4) * fh;
                const faceBmp = new Bitmap(fw, fh);
                faceBmp.blt(bitmap, sx, sy, fw, fh, 0, 0);

                _globalFaceSprite.bitmap = faceBmp;
                _globalFaceSprite.scale.set(SCALE, SCALE);
                _globalFaceSprite.x = OFFSET_X;
                _globalFaceSprite.y = OFFSET_Y;
                _globalFaceSprite.visible = true;
            } else {
                setTimeout(tryDraw, 50);
            }
        };
        tryDraw();
    };

    // Скрыть лицо
    Window_Message.prototype.hideCustomFace = function() {
        if (_globalFaceSprite) {
            _globalFaceSprite.bitmap = null;
            _globalFaceSprite.visible = false;
        }
    };

    // При старте сообщения показываем лицо
    const _Window_Message_startMessage = Window_Message.prototype.startMessage;
    Window_Message.prototype.startMessage = function() {
        _Window_Message_startMessage.call(this);

        const faceName = $gameMessage.faceName();
        const faceIndex = $gameMessage.faceIndex() || 0;
        if (faceName) this.drawMessageFace(faceName, faceIndex);
    };

    // При завершении сообщения скрываем лицо
    const _Window_Message_terminateMessage = Window_Message.prototype.terminateMessage;
    Window_Message.prototype.terminateMessage = function() {
        _Window_Message_terminateMessage.call(this);
        this.hideCustomFace();
    };
})();
