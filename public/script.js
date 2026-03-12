const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const taskDeadline = document.getElementById('taskDeadline');

// Функція керування модальним вікном
function showCustomModal(type, title, message = '', inputValue = '') {
    return new Promise((resolve) => {
        const modal = document.getElementById('customModal');
        const modalTitle = document.getElementById('modalTitle');
        const modalMessage = document.getElementById('modalMessage');
        const modalInput = document.getElementById('modalInput');
        const okBtn = document.getElementById('modalOkBtn');
        const cancelBtn = document.getElementById('modalCancelBtn');

        modalTitle.innerText = title;

        if (type === 'alert') {
            modalMessage.innerText = message;
            modalMessage.classList.remove('hidden');
            modalInput.classList.add('hidden');
            cancelBtn.classList.add('hidden');
        } else if (type === 'prompt') {
            modalInput.value = inputValue;
            modalMessage.classList.add('hidden');
            modalInput.classList.remove('hidden');
            cancelBtn.classList.remove('hidden');
            setTimeout(() => modalInput.focus(), 10);
        }

        modal.classList.remove('hidden');

        const cleanup = () => {
            modal.classList.add('hidden');
            okBtn.onclick = null;
            cancelBtn.onclick = null;
        };

        okBtn.onclick = () => {
            const result = type === 'prompt' ? modalInput.value : true;
            cleanup();
            resolve(result);
        };

        cancelBtn.onclick = () => {
            cleanup();
            resolve(null);
        };
    });
}

// Функція для форматування дати
function formatDate(dateString) {
    if (!dateString) return ''; 
    
    const date = new Date(dateString);
    return date.toLocaleDateString('uk-UA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Функція завантаження
async function fetchTasks() {
    try {
        const response = await fetch('/api/tasks');
        const tasks = await response.json();
        
        taskList.innerHTML = ''; 
        tasks.forEach(task => renderTask(task));
    } catch (error) {
        console.error('Помилка завантаження завдань:', error);
    }
}

// Функція відображення одного завдання
function renderTask(task) {
    const li = document.createElement('li');
    
    if (task.is_completed) {
        li.classList.add('completed');
    }

    li.innerHTML = `
        <div class="task-info">
            <input type="checkbox" class="task-checkbox" 
                   ${task.is_completed ? 'checked' : ''} 
                   onchange="toggleComplete(${task.id}, this.checked)">
            
           <div class="task-text-container">
                <span class="task-title">${task.title}</span>
                <span class="task-date">Створено: ${formatDate(task.created_at)}</span>
                ${task.deadline ? `<span class="task-date" style="color: #f0ad4e;">Дедлайн: ${formatDate(task.deadline).split(',')[0]}</span>` : ''}
            </div>
        </div>
        <div class="action-buttons">
            <button class="edit-btn" onclick="editTask(${task.id}, this)">Редагувати</button>
            <button class="delete-btn" onclick="deleteTask(${task.id})">Видалити</button>
        </div>
    `;

    taskList.appendChild(li);
}

// Функція додавання
async function addTask() {
    const title = taskInput.value.trim();
    const deadline = taskDeadline.value;
    if (!title) {
        await showCustomModal('alert', 'Помилка', 'Будь ласка, введіть текст завдання!');
        return;
    }

    try {
        const response = await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, deadline })
        });

        if (response.ok) {
            taskInput.value = ''; 
            taskDeadline.value = '';
            fetchTasks(); 
        }
    } catch (error) {
        console.error('Помилка додавання завдання:', error);
    }
}

// Функція редагування тексту завдання
async function editTask(id, buttonElement) {
    const oldTitle = buttonElement.closest('li').querySelector('.task-title').innerText;
    
    const newTitle = await showCustomModal('prompt', 'Відредагуйте завдання:', '', oldTitle);
    
    if (newTitle === null || newTitle.trim() === '' || newTitle === oldTitle) {
        return; 
    }

    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: newTitle.trim() }) 
        });
        
        if (response.ok) fetchTasks(); 
    } catch (error) {
        console.error('Помилка редагування:', error);
    }
}

// Функція видалення завдання
async function deleteTask(id) {
    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) fetchTasks(); 
    } catch (error) {
        console.error('Помилка видалення:', error);
    }
}

// Функція зміни статусу 
async function toggleComplete(id, isCompleted) {
    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ is_completed: isCompleted ? 1 : 0 }) 
        });
        
        if (response.ok) fetchTasks();
    } catch (error) {
        console.error('Помилка оновлення статусу:', error);
    }
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
        e.preventDefault(); 
        addTask();
    }
});
fetchTasks();