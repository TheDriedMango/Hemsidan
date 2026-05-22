document.addEventListener('DOMContentLoaded', function() {
    let darkMode = false;
    let currentBgColor = '#667eea';
    let currentSort = null;

    function darkenColor(hex, amount = 60) {
        hex = hex.replace('#', '');
        let r = parseInt(hex.substring(0, 2), 16);
        let g = parseInt(hex.substring(2, 4), 16);
        let b = parseInt(hex.substring(4, 6), 16);
        r = Math.max(0, r - amount);
        g = Math.max(0, g - amount);
        b = Math.max(0, b - amount);
        return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
    }

    function applyDarkMode() {
        document.body.style.backgroundColor = darkMode ? darkenColor(currentBgColor) : currentBgColor;
        document.body.classList.toggle('dark', darkMode);
        toggleTrack.style.backgroundColor = darkMode ? '#667eea' : '#ccc';
        toggleThumb.style.transform = darkMode ? 'translateX(24px)' : 'translateX(0)';

        messageContainer.querySelectorAll('.message-item').forEach(msg => {
            if (darkMode) {
                msg.dataset.lightColor = msg.dataset.lightColor || msg.style.backgroundColor;
                msg.style.backgroundColor = darkenColor(msg.dataset.lightColor, 40);
            } else {
                if (msg.dataset.lightColor) {
                    msg.style.backgroundColor = msg.dataset.lightColor;
                }
            }
        });
    }

    function sortMessages(type) {
        const items = [...messageContainer.querySelectorAll('.message-item')];
        if (items.length === 0) return;

        items.sort((a, b) => {
            const textA = a.querySelector('.msg-text').textContent.trim();
            const textB = b.querySelector('.msg-text').textContent.trim();

            if (type === 'alphabetical') {
                return textA.localeCompare(textB);
            }
            if (type === 'words') {
                const wordsA = textA.split(/\s+/).filter(w => w.length > 0).length;
                const wordsB = textB.split(/\s+/).filter(w => w.length > 0).length;
                return wordsB - wordsA;
            }
            if (type === 'time') {
                const timeA = a.querySelector('.msg-time').textContent.trim();
                const timeB = b.querySelector('.msg-time').textContent.trim();
                return timeA.localeCompare(timeB);
            }
            return 0;
        });

        items.forEach(item => messageContainer.appendChild(item));
        saveMessages();

        sortOptions.forEach(opt => {
            opt.classList.toggle('active', opt.dataset.sort === type);
        });

        currentSort = type;
    }

    const toggleWrapper = document.createElement('div');
    toggleWrapper.className = 'toggle-wrapper';
    document.body.appendChild(toggleWrapper);

    const toggleLabel = document.createElement('span');
    toggleLabel.className = 'toggle-label';
    toggleLabel.textContent = 'Dark Mode';
    toggleWrapper.appendChild(toggleLabel);

    const toggleTrack = document.createElement('div');
    toggleTrack.className = 'toggle-track';
    toggleWrapper.appendChild(toggleTrack);

    const toggleThumb = document.createElement('div');
    toggleThumb.className = 'toggle-thumb';
    toggleTrack.appendChild(toggleThumb);

    toggleTrack.addEventListener('click', function() {
        darkMode = !darkMode;
        applyDarkMode();
    });

    const colorPickerContainer = document.createElement('div');
    colorPickerContainer.className = 'color-picker-container';
    document.body.appendChild(colorPickerContainer);

    const colorPickerBtn = document.createElement('button');
    colorPickerBtn.className = 'color-picker-btn';
    colorPickerBtn.textContent = 'Background';
    colorPickerContainer.appendChild(colorPickerBtn);

    const colorOptions = document.createElement('div');
    colorOptions.className = 'color-options';
    colorPickerContainer.appendChild(colorOptions);

    const backgroundColors = [
        { name: 'Blue', color: '#667eea' },
        { name: 'Red', color: '#e74c3c' },
        { name: 'Green', color: '#27ae60' },
        { name: 'Orange', color: '#f39c12' },
        { name: 'Purple', color: '#8e44ad' },
        { name: 'Pink', color: '#e91e63' }
    ];

    backgroundColors.forEach(bg => {
        const colorOption = document.createElement('button');
        colorOption.className = 'color-option';

        const colorCircle = document.createElement('div');
        colorCircle.className = 'color-option-circle';
        colorCircle.style.backgroundColor = bg.color;
        colorOption.appendChild(colorCircle);

        const label = document.createElement('span');
        label.className = 'color-option-label';
        label.textContent = bg.name;
        colorOption.appendChild(label);

        colorOption.addEventListener('click', function() {
            currentBgColor = bg.color;
            document.body.style.backgroundColor = darkMode ? darkenColor(currentBgColor) : currentBgColor;
            colorOptions.style.display = 'none';
        });
        colorOptions.appendChild(colorOption);
    });

    colorPickerBtn.addEventListener('click', function() {
        colorOptions.style.display = colorOptions.style.display === 'flex' ? 'none' : 'flex';
    });

    const welcome = document.createElement('h1');
    welcome.textContent = 'Welcome to Message App';
    document.body.appendChild(welcome);

    const container = document.createElement('div');
    container.className = 'container';
    document.body.appendChild(container);

    const inputGroup = document.createElement('div');
    inputGroup.className = 'input-group';
    container.appendChild(inputGroup);

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Type your message here...';
    input.maxLength = '30';
    inputGroup.appendChild(input);

    const charCounter = document.createElement('div');
    charCounter.className = 'char-counter';
    charCounter.textContent = '0/30';
    inputGroup.appendChild(charCounter);

    input.addEventListener('input', function() {
        const len = input.value.length;
        charCounter.textContent = len + '/30';
        charCounter.classList.toggle('warning', len >= 25);
    });

    const buttonGroup = document.createElement('div');
    buttonGroup.className = 'button-group';
    container.appendChild(buttonGroup);

    const messageCounter = document.createElement('div');
    messageCounter.className = 'message-counter';

    function updateMessageCounter() {
        const count = messageContainer.querySelectorAll('.message-item').length;
        if (count === 0) {
            messageCounter.textContent = '';
        } else if (count === 1) {
            messageCounter.textContent = '1 message';
        } else {
            messageCounter.textContent = count + ' messages';
        }
    }

    function saveMessages() {
        const messages = [];
        messageContainer.querySelectorAll('.message-item').forEach(msg => {
            messages.push({
                text: msg.querySelector('.msg-text').textContent,
                time: msg.querySelector('.msg-time').textContent,
                color: msg.dataset.lightColor || msg.style.backgroundColor || '#667eea'
            });
        });
        localStorage.setItem('messages', JSON.stringify(messages));
    }

    function loadMessages() {
        const saved = localStorage.getItem('messages');
        if (!saved) return;
        const messages = JSON.parse(saved);
        messages.forEach(data => {
            const message = createMessageElement(data.text, data.time, data.color);
            messageContainer.appendChild(message);
        });
    }

    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'modal-overlay';
    document.body.appendChild(modalOverlay);

    const modalBox = document.createElement('div');
    modalBox.className = 'modal-box';
    modalOverlay.appendChild(modalBox);

    const modalTitle = document.createElement('h2');
    modalTitle.className = 'modal-title';
    modalTitle.textContent = 'Delete All Messages?';
    modalBox.appendChild(modalTitle);

    const modalText = document.createElement('p');
    modalText.className = 'modal-text';
    modalText.textContent = 'This will permanently remove all your messages. This cannot be undone.';
    modalBox.appendChild(modalText);

    const modalButtons = document.createElement('div');
    modalButtons.className = 'modal-buttons';
    modalBox.appendChild(modalButtons);

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'cancel-btn';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', function() {
        modalOverlay.style.display = 'none';
    });
    modalButtons.appendChild(cancelBtn);

    const confirmBtn = document.createElement('button');
    confirmBtn.className = 'confirm-btn';
    confirmBtn.textContent = 'Delete All';
    confirmBtn.addEventListener('click', function() {
        messageContainer.innerHTML = '';
        showEmptyState();
        updateMessageCounter();
        saveMessages();
        modalOverlay.style.display = 'none';
    });
    modalButtons.appendChild(confirmBtn);

    modalOverlay.addEventListener('click', function(e) {
        if (e.target === modalOverlay) {
            modalOverlay.style.display = 'none';
        }
    });

    function showEmptyState() {
        if (messageContainer.querySelectorAll('.message-item').length === 0) {
            const empty = document.createElement('p');
            empty.className = 'empty-state';
            empty.textContent = 'No messages yet. Type something above!';
            messageContainer.appendChild(empty);
        }
    }

    function removeEmptyState() {
        const empty = messageContainer.querySelector('.empty-state');
        if (empty) empty.remove();
    }

    let dragSrc = null;

    function addDragEvents(message) {
        message.setAttribute('draggable', 'true');

        message.addEventListener('dragstart', function(e) {
            dragSrc = message;
            const ghost = message.cloneNode(true);
            ghost.style.position = 'absolute';
            ghost.style.top = '-1000px';
            ghost.style.opacity = '1';
            ghost.style.width = message.offsetWidth + 'px';
            document.body.appendChild(ghost);
            e.dataTransfer.setDragImage(ghost, e.offsetX, e.offsetY);
            setTimeout(() => document.body.removeChild(ghost), 0);
            e.dataTransfer.effectAllowed = 'move';
            setTimeout(() => { message.style.opacity = '1'; }, 0);
        });

        message.addEventListener('dragend', function() {
            message.style.opacity = '1';
            messageContainer.querySelectorAll('.message-item').forEach(m => {
                m.classList.remove('drag-over');
            });
            saveMessages();
        });

        message.addEventListener('dragover', function(e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            if (message !== dragSrc) {
                message.classList.add('drag-over');
            }
        });

        message.addEventListener('dragleave', function() {
            message.classList.remove('drag-over');
        });

        message.addEventListener('drop', function(e) {
            e.preventDefault();
            if (dragSrc && dragSrc !== message) {
                const allMessages = [...messageContainer.querySelectorAll('.message-item')];
                const srcIndex = allMessages.indexOf(dragSrc);
                const targetIndex = allMessages.indexOf(message);
                if (srcIndex < targetIndex) {
                    messageContainer.insertBefore(dragSrc, message.nextSibling);
                } else {
                    messageContainer.insertBefore(dragSrc, message);
                }
            }
            message.classList.remove('drag-over');
        });
    }

    function addEditEvents(message) {
        const msgText = message.querySelector('.msg-text');

        msgText.addEventListener('dblclick', function() {
            const deleteBtn = buttonGroup.querySelector('.delete-btn');
            if (deleteBtn.textContent === 'Done Deleting') return;

            msgText.contentEditable = 'true';
            msgText.classList.add('editing');
            msgText.focus();

            const range = document.createRange();
            range.selectNodeContents(msgText);
            range.collapse(false);
            const sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
        });

        msgText.addEventListener('keydown', function(e) {
            if (msgText.contentEditable !== 'true') return;
            if (msgText.textContent.length >= 30 && e.key !== 'Backspace' && e.key !== 'Delete' && !e.metaKey && !e.ctrlKey) {
                e.preventDefault();
            }
            if (e.key === 'Enter') {
                e.preventDefault();
                msgText.blur();
            }
            if (e.key === 'Escape') {
                msgText.blur();
            }
        });

        msgText.addEventListener('blur', function() {
            if (msgText.contentEditable !== 'true') return;
            msgText.contentEditable = 'false';
            msgText.classList.remove('editing');
            if (msgText.textContent.trim() === '') {
                msgText.textContent = 'Empty message';
            }
            saveMessages();
        });
    }

    function createMessageElement(text, time, color) {
        const message = document.createElement('p');
        message.className = 'message-item fade-in';
        message.dataset.lightColor = color || '#667eea';
        message.style.backgroundColor = darkMode ? darkenColor(color || '#667eea', 40) : (color || '#667eea');

        const dragHandle = document.createElement('span');
        dragHandle.className = 'drag-handle';
        dragHandle.textContent = '+';
        message.appendChild(dragHandle);

        const messageText = document.createElement('span');
        messageText.className = 'msg-text';
        messageText.textContent = text;
        message.appendChild(messageText);

        const timestamp = document.createElement('span');
        timestamp.className = 'msg-time';
        timestamp.textContent = time;
        message.appendChild(timestamp);

        addDragEvents(message);
        addEditEvents(message);

        return message;
    }

    const editHint = document.createElement('p');
    editHint.className = 'edit-hint';
    editHint.textContent = 'Double-click a message to edit it · Drag + to reorder';

    const button = document.createElement('button');
    button.textContent = 'Add Message';
    button.addEventListener('click', function() {
        if (input.value.trim() !== '') {
            removeEmptyState();

            const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const message = createMessageElement(input.value, time, '#667eea');
            messageContainer.appendChild(message);

            updateMessageCounter();
            saveMessages();

            input.value = '';
            charCounter.textContent = '0/30';
            charCounter.classList.remove('warning');
            input.focus();
        } else {
            input.classList.remove('shake');
            void input.offsetWidth;
            input.classList.add('shake');
            input.addEventListener('animationend', () => input.classList.remove('shake'), { once: true });
        }
    });
    buttonGroup.appendChild(button);

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-btn';
    deleteButton.textContent = 'Delete';
    let deleteMode = false;
    deleteButton.addEventListener('click', function() {
        deleteMode = !deleteMode;
        const messages = messageContainer.querySelectorAll('.message-item');

        if (deleteMode) {
            deleteButton.textContent = 'Done Deleting';
            deleteButton.style.opacity = '0.7';
            messages.forEach(msg => {
                msg.style.cursor = 'pointer';
                msg.style.border = '2px solid #e74c3c';
            });
        } else {
            deleteButton.textContent = 'Delete';
            deleteButton.style.opacity = '1';
            messages.forEach(msg => {
                msg.style.cursor = 'default';
                msg.style.border = 'none';
            });
        }
    });
    buttonGroup.appendChild(deleteButton);

    const deleteAllButton = document.createElement('button');
    deleteAllButton.className = 'delete-all-btn';
    deleteAllButton.textContent = 'Delete All';
    deleteAllButton.addEventListener('click', function() {
        if (messageContainer.querySelectorAll('.message-item').length === 0) return;
        modalOverlay.style.display = 'flex';
    });
    buttonGroup.appendChild(deleteAllButton);

    const messageColors = [
        { name: 'Blue', color: '#667eea' },
        { name: 'Red', color: '#e74c3c' },
        { name: 'Green', color: '#27ae60' },
        { name: 'Orange', color: '#f39c12' },
        { name: 'Purple', color: '#9b59b6' },
        { name: 'Pink', color: '#e91e63' }
    ];

    const colorBtnWrapper = document.createElement('div');
    colorBtnWrapper.style.position = 'relative';
    colorBtnWrapper.style.flex = '1';
    colorBtnWrapper.style.minWidth = '100px';
    buttonGroup.appendChild(colorBtnWrapper);

    const colorButton = document.createElement('button');
    colorButton.className = 'color-btn';
    colorButton.textContent = 'Message Color';
    colorButton.style.width = '100%';
    colorBtnWrapper.appendChild(colorButton);

    const msgColorMenu = document.createElement('div');
    msgColorMenu.className = 'msg-color-menu';
    colorBtnWrapper.appendChild(msgColorMenu);

    messageColors.forEach(mc => {
        const opt = document.createElement('button');
        opt.className = 'msg-color-option';

        const circle = document.createElement('div');
        circle.className = 'msg-color-circle';
        circle.style.backgroundColor = mc.color;
        opt.appendChild(circle);

        const lbl = document.createElement('span');
        lbl.textContent = mc.name;
        opt.appendChild(lbl);

        opt.addEventListener('click', function() {
            const messages = messageContainer.querySelectorAll('.message-item');
            messages.forEach(msg => {
                msg.dataset.lightColor = mc.color;
                msg.style.backgroundColor = darkMode ? darkenColor(mc.color, 40) : mc.color;
            });
            saveMessages();
            msgColorMenu.classList.remove('open');
        });

        msgColorMenu.appendChild(opt);
    });

    colorButton.addEventListener('click', function(e) {
        e.stopPropagation();
        msgColorMenu.classList.toggle('open');
        colorOptions.style.display = 'none';
        sortMenu.classList.remove('open');
    });

    const sortWrapper = document.createElement('div');
    sortWrapper.style.position = 'relative';
    sortWrapper.style.flex = '1';
    sortWrapper.style.minWidth = '100px';
    buttonGroup.appendChild(sortWrapper);

    const sortButton = document.createElement('button');
    sortButton.className = 'sort-btn';
    sortButton.textContent = 'Sort';
    sortButton.style.width = '100%';
    sortWrapper.appendChild(sortButton);

    const sortMenu = document.createElement('div');
    sortMenu.className = 'sort-menu';
    sortWrapper.appendChild(sortMenu);

    const sortTypes = [
        { label: 'By Time', value: 'time' },
        { label: 'By Word Count', value: 'words' },
        { label: 'Alphabetically', value: 'alphabetical' }
    ];

    const sortOptions = [];

    sortTypes.forEach(type => {
        const opt = document.createElement('button');
        opt.className = 'sort-option';
        opt.textContent = type.label;
        opt.dataset.sort = type.value;
        opt.addEventListener('click', function() {
            sortMessages(type.value);
            sortMenu.classList.remove('open');
        });
        sortMenu.appendChild(opt);
        sortOptions.push(opt);
    });

    sortButton.addEventListener('click', function(e) {
        e.stopPropagation();
        sortMenu.classList.toggle('open');
        colorOptions.style.display = 'none';
        msgColorMenu.classList.remove('open');
    });

    document.addEventListener('click', function() {
        sortMenu.classList.remove('open');
        msgColorMenu.classList.remove('open');
    });

    sortMenu.addEventListener('click', function(e) {
        e.stopPropagation();
    });

    msgColorMenu.addEventListener('click', function(e) {
        e.stopPropagation();
    });

    const messageContainer = document.createElement('div');
    messageContainer.id = 'messageContainer';
    container.appendChild(messageCounter);
    container.appendChild(editHint);
    container.appendChild(messageContainer);

    loadMessages();
    showEmptyState();
    updateMessageCounter();

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && deleteMode) {
            deleteMode = false;
            deleteButton.textContent = 'Delete';
            deleteButton.style.opacity = '1';
            messageContainer.querySelectorAll('.message-item').forEach(msg => {
                msg.style.cursor = 'default';
                msg.style.border = 'none';
            });
        }
        if (e.key === 'Escape') {
            sortMenu.classList.remove('open');
            msgColorMenu.classList.remove('open');
        }
    });

    messageContainer.addEventListener('click', function(e) {
        if (e.target.classList.contains('message-item') || e.target.closest('.message-item')) {
            const deleteBtn = buttonGroup.querySelector('.delete-btn');
            const isDeleteMode = deleteBtn.textContent === 'Done Deleting';

            if (isDeleteMode) {
                e.target.closest('.message-item').remove();
                showEmptyState();
                updateMessageCounter();
                saveMessages();
            }
        }
    });

    input.addEventListener('keypress', function(event) {
        if (event.key === 'Enter') {
            button.click();
        }
    });
});