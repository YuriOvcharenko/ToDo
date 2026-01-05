// --- Стан додатка ---
let timeLeft = 25 * 60;
let timerId = null;
let currentModeTime = 25;
let navDate = new Date(); // Для навігації календаря
let selectedDate = new Date().toDateString(); // Вибраний день
let allTasks = JSON.parse(localStorage.getItem('studyFlowTasks')) || {};

// --- Ініціалізація дати в заголовку ---
document.getElementById('current-date').textContent = new Date().toLocaleDateString('uk-UA', { 
    weekday: 'long', day: 'numeric', month: 'long' 
});

// --- ТАЙМЕР ---
function updateTimerDisplay() {
    const min = Math.floor(timeLeft / 60);
    const sec = timeLeft % 60;
    document.getElementById('timer').textContent = `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

function setTimer(min, label) {
    clearInterval(timerId);
    timerId = null;
    currentModeTime = min;
    timeLeft = min * 60;
    document.getElementById('timer-label').textContent = label;
    document.getElementById('start-btn').textContent = 'Start';
    updateTimerDisplay();
}

document.getElementById('start-btn').onclick = function() {
    if (timerId) {
        clearInterval(timerId);
        timerId = null;
        this.textContent = 'Continue';
    } else {
        this.textContent = 'Pause';
        timerId = setInterval(() => {
            if (timeLeft > 0) {
                timeLeft--;
                updateTimerDisplay();
            } else {
                clearInterval(timerId);
                alert("Час вийшов! Зробіть перерву.");
            }
        }, 1000);
    }
};

document.getElementById('reset-btn').onclick = () => setTimer(currentModeTime, document.getElementById('timer-label').textContent);

// --- КАЛЕНДАР ---
function renderCalendar() {
    const daysContainer = document.getElementById('calendar-days');
    const monthYearLabel = document.getElementById('month-year');
    
    let firstDayOfMonth = new Date(navDate.getFullYear(), navDate.getMonth(), 1);
    let lastDayOfMonth = new Date(navDate.getFullYear(), navDate.getMonth() + 1, 0).getDate();
    
    // Пн = 0, Нд = 6
    let startDayIndex = firstDayOfMonth.getDay();
    startDayIndex = (startDayIndex === 0) ? 6 : startDayIndex - 1;

    monthYearLabel.textContent = navDate.toLocaleDateString('uk-UA', { month: 'long', year: 'numeric' });
    daysContainer.innerHTML = "";

    // Порожні місця
    for (let i = 0; i < startDayIndex; i++) {
        daysContainer.innerHTML += `<div></div>`;
    }

    // Дні
    for (let i = 1; i <= lastDayOfMonth; i++) {
        const dateObj = new Date(navDate.getFullYear(), navDate.getMonth(), i);
        const dateStr = dateObj.toDateString();
        
        const dayDiv = document.createElement('div');
        dayDiv.textContent = i;
        
        if (dateStr === new Date().toDateString()) dayDiv.classList.add('today');
        if (dateStr === selectedDate) dayDiv.classList.add('selected');
        if (allTasks[dateStr] && allTasks[dateStr].length > 0) dayDiv.classList.add('has-deadline');

        dayDiv.onclick = () => {
            selectedDate = dateStr;
            document.getElementById('target-date-display').textContent = dateObj.toLocaleDateString('uk-UA');
            renderCalendar();
            renderTasks();
        };
        daysContainer.appendChild(dayDiv);
    }
}

document.getElementById('prev-month').onclick = () => { navDate.setMonth(navDate.getMonth() - 1); renderCalendar(); };
document.getElementById('next-month').onclick = () => { navDate.setMonth(navDate.getMonth() + 1); renderCalendar(); };

// --- TODO LIST ---
function renderTasks() {
    const todoList = document.getElementById('todo-list');
    todoList.innerHTML = "";
    const tasks = allTasks[selectedDate] || [];

    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        if (task.completed) li.classList.add('completed');
        li.innerHTML = `
            <span>${task.text}</span>
            <button class="delete-btn" onclick="deleteTask(${index})">✕</button>
        `;
        li.onclick = (e) => {
            if (e.target.tagName !== 'BUTTON') {
                task.completed = !task.completed;
                saveTasks();
            }
        };
        todoList.appendChild(li);
    });
}

function addTask() {
    const input = document.getElementById('todo-input');
    if (!input.value.trim()) return;
    if (!allTasks[selectedDate]) allTasks[selectedDate] = [];
    allTasks[selectedDate].push({ text: input.value, completed: false });
    input.value = "";
    saveTasks();
}

function deleteTask(index) {
    allTasks[selectedDate].splice(index, 1);
    saveTasks();
}

function saveTasks() {
    localStorage.setItem('studyFlowTasks', JSON.stringify(allTasks));
    renderTasks();
    renderCalendar();
}

document.getElementById('add-btn').onclick = addTask;
document.getElementById('todo-input').onkeypress = (e) => { if (e.key === 'Enter') addTask(); };

// --- НОТАТКИ ---
const notesEl = document.getElementById('student-notes');
notesEl.value = localStorage.getItem('studyFlowNotes') || "";
notesEl.oninput = () => localStorage.setItem('studyFlowNotes', notesEl.value);

// СТАРТ
document.getElementById('target-date-display').textContent = new Date().toLocaleDateString('uk-UA');
renderCalendar();
renderTasks();