const taskInput = document.getElementById('taskInput');
const taskTime = document.getElementById('taskTime');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');

function parseDateTimeLocal(dateTimeStr) {
    const [date, time] = dateTimeStr.split("T");
    const [year, month, day] = date.split("-").map(Number);
    const [hour, minute] = time.split(":").map(Number);
    return new Date(year, month - 1, day, hour, minute);
}


window.onload = () => {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks.forEach(task => addTaskToDOM(task));
};

if(Notification.permission !== 'granted'){
    Notification.requestPermission().then(permission => {
        if(permission !== "granted") {
            alert("Please approve notifications for the reminder feature to work.");
        }
    });
}


addBtn.addEventListener('click', () => {
    const name = taskInput.value.trim();
    const time = taskTime.value;
    if(name && time){
        const task = { name: name, time: time, notified: false };
        addTaskToDOM(task);
        saveTask(task);
        taskInput.value = '';
        taskTime.value = '';
    } else {
        alert("Please write the task and specify the time.");
    }
});


function addTaskToDOM(task){
    const li = document.createElement('li');
    li.textContent = `${task.name} - ${task.time}`;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.onclick = () => {
        taskList.removeChild(li);
        removeTask(task);
    };
    
    li.appendChild(deleteBtn);
    taskList.appendChild(li);
}


function saveTask(task){
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks.push(task);
    localStorage.setItem('tasks', JSON.stringify(tasks));
}


function removeTask(task){
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks = tasks.filter(t => !(t.name === task.name && t.time === task.time));
    localStorage.setItem('tasks', JSON.stringify(tasks));
}


setInterval(() => {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    const now = new Date();

    tasks.forEach(task => {
        const taskDate = parseDateTimeLocal(task.time);
        if(now >= taskDate && !task.notified){
            showNotification(task.name);
            task.notified = true; 
        }
    });

    localStorage.setItem('tasks', JSON.stringify(tasks));
}, 1000); 


function showNotification(taskName){
    if(Notification.permission === 'granted'){
        new Notification("Important reminder", {
            body: `The mission time has arrived: ${taskName}`
        });
    }
}
