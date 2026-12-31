[31.12.2026 15:25] Мухаммад1134: const API_KEY = 'ВСТАВЬ_СЮДА_СВОЙ_КЛЮЧ';
const host = 'generativelanguage' + '.googleapis.com';
const path = '/v1beta/models/gemini-3.5-flash-lite:generateContent?key=';
const URL = 'https://' + host + path + API_KEY;

const chatForm = document.getElementById('chatForm');
const userInput = document.getElementById('userInput');
const chatBox = document.getElementById('chatBox');
const attachBtn = document.getElementById('attachBtn');
const imageInput = document.getElementById('imageInput');
const previewBox = document.getElementById('previewBox');
const previewImg = document.getElementById('previewImg');

let selectedBase64 = null;
let selectedMimeType = null;

attachBtn.addEventListener('click', function() {
    imageInput.click();
});

imageInput.addEventListener('change', function() {
    const file = this.files[0];
    if (!file) return;

    selectedMimeType = file.type;
    const reader = new FileReader();
    reader.onload = function(e) {
        previewImg.src = e.target.result;
        previewBox.style.display = 'flex';
        selectedBase64 = e.target.result.split(',')[1];
    };
    reader.readAsDataURL(file);
});

function removeImage() {
    selectedBase64 = null;
    selectedMimeType = null;
    imageInput.value = '';
    previewBox.style.display = 'none';
}

function clearChat() {
    chatBox.innerHTML = '<div class="ai6">Чат очищен! Задай вопрос, отправь фото или попроси что-нибудь нарисовать.</div>';
    removeImage();
}

function setTheme(themeName) {
    document.body.className = '';
    if (themeName !== 'default') {
        document.body.classList.add('theme-' + themeName);
    }
}

function formatMessageHTML(text) {
    const escaped = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return escaped
        .replace(urlRegex, '<a href="$1" target="_blank">$1</a>')
        .replace(/\n/g, '<br>');
}

function addMessage(text, className, imgSrc) {
    const msgDiv = document.createElement('div');
    msgDiv.className = className;

    if (imgSrc) {
        const img = document.createElement('img');
        img.src = imgSrc;
        img.className = 'ai17';
        msgDiv.appendChild(img);
    }

    const textSpan = document.createElement('div');
    textSpan.innerHTML = formatMessageHTML(text);
    msgDiv.appendChild(textSpan);

    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    return msgDiv;
}

function attachCopyButton(msgDiv, rawText) {
    const copyBtn = document.createElement('button');
    copyBtn.className = 'ai18';
    copyBtn.textContent = 'Копировать';
    copyBtn.onclick = function() {
        navigator.clipboard.writeText(rawText);
        copyBtn.textContent = 'Скопировано!';
        setTimeout(function() {
            copyBtn.textContent = 'Копировать';
        }, 1500);
    };
    msgDiv.appendChild(copyBtn);
}

function isImageRequest(text) {
    const lower = text.toLowerCase();
    const keywords = ['нарисуй', 'сгенерируй фото', 'создай фото', 'сгенерируй картинку', 'создай картинку', 'сгенерируй изображение', 'создай изображение', 'сделай фото', 'покажи фото'];
    return keywords.some(function(word) {
        return lower.includes(word);
    });
}

chatForm.addEventListener('submit', async function(event) {
    event.preventDefault();
    
    const text = userInput.value.trim();
    if (text === '' && !selectedBase64) return;

    const currentImgSrc = selectedBase64 ? previewImg.src : null;
    const currentBase64 = selectedBase64;
    const currentMime = selectedMimeType;

    addMessage(text || 'Что на этом изображении?', 'ai10', currentImgSrc);
    userInput.value = '';
    removeImage();

    if (text && !currentBase64 && isImageRequest(text)) {
        const loadingMsg = addMessage('Рисую изображение...', 'ai6', null);
[31.12.2026 15:25] Мухаммад1134: try {
            const promptRes = await fetch(URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: 'Translate and expand this image generation request into a detailed English prompt (only output the English prompt, nothing else): ' + text
                        }]
                    }]
                })
            });

            const promptData = await promptRes.json();
            let engPrompt = text;
            if (promptData.candidates && promptData.candidates[0].content) {
                engPrompt = promptData.candidates[0].content.parts[0].text.trim();
            }

            const seed = Math.floor(Math.random() * 1000000);
            const imgHost = 'image.pollinations.ai';
            const imgUrl = 'https://' + imgHost + '/prompt/' + encodeURIComponent(engPrompt) + '?width=768&height=768&nologo=true&seed=' + seed;

            const genImg = document.createElement('img');
            genImg.className = 'ai17';
            genImg.alt = text;

            genImg.onload = function() {
                loadingMsg.innerHTML = '';
                loadingMsg.appendChild(genImg);

                const caption = document.createElement('div');
                caption.textContent = 'Готово! Вот изображение по запросу: ' + text;
                loadingMsg.appendChild(caption);

                const openBtn = document.createElement('a');
                openBtn.href = imgUrl;
                openBtn.target = '_blank';
                openBtn.className = 'ai18';
                openBtn.style.textDecoration = 'none';
                openBtn.textContent = 'Открыть / Скачать фото';
                loadingMsg.appendChild(openBtn);

                chatBox.scrollTop = chatBox.scrollHeight;
            };

            genImg.onerror = function() {
                loadingMsg.textContent = 'Не удалось сгенерировать картинку. Попробуй написать запрос иначе.';
            };

            genImg.src = imgUrl;
        } catch (error) {
            loadingMsg.textContent = 'Ошибка генерации: ' + error.message;
        }
        return;
    }

    const loadingMsg = addMessage('Думаю...', 'ai6', null);

    const parts = [];
    if (text) {
        parts.push({ text: text });
    } else {
        parts.push({ text: 'Подробно опиши, что изображено на этой картинке, и ответь, если на ней есть текст или задача.' });
    }

    if (currentBase64) {
        parts.push({
            inline_data: {
                mime_type: currentMime,
                data: currentBase64
            }
        });
    }

    try {
        const response = await fetch(URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                system_instruction: {
                    parts: [{ 
                        text: 'Ты универсальный, умный и дружелюбный ИИ-помощник. Отвечай подробно, понятно и по делу на любые вопросы и изображения пользователя на русском языке.' 
                    }]
                },
                contents: [{ parts: parts }]
            })
        });

        const data = await response.json();

        if (data.candidates && data.candidates[0].content) {
            const aiReply = data.candidates[0].content.parts[0].text;
            loadingMsg.innerHTML = '<div>' + formatMessageHTML(aiReply) + '</div>';
            attachCopyButton(loadingMsg, aiReply);
        } else {
            loadingMsg.textContent = 'Ошибка API: ' + (data.error ? data.error.message : 'Проверь свой ключ.');
        }
    } catch (error) {
        loadingMsg.textContent = 'Ошибка соединения: ' + error.message;
    }
});
