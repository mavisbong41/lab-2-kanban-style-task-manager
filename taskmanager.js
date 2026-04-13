const tasks = [];
let nextTaskId = 1;
let currentEditTaskId = null;
let currentColumnId = 'todo';

const taskCounter = document.getElementById('taskCounter');
const taskModal = document.getElementById('taskModal');

const taskTitleInput = document.getElementById('taskTitle');
const taskDescriptionInput = document.getElementById('taskDescription');
const taskPriorityInput = document.getElementById('taskPriority');
const taskDueDateInput = document.getElementById('taskDueDate');

const saveTaskBtn = document.getElementById('saveTaskBtn');
const cancelTaskBtn = document.getElementById('cancelTaskBtn');
const addTaskButtons = document.querySelectorAll('.add-task-btn');

function updateTaskCounter() {
  taskCounter.textContent = String(tasks.length) + ' Tasks';
}

function openModal() {
  taskModal.classList.remove('hidden');
}

function closeModal() {
  taskModal.classList.add('hidden');
  clearModalFields();
}

function clearModalFields() {
  taskTitleInput.value = '';
  taskDescriptionInput.value = '';
  taskPriorityInput.value = 'Low';
  taskDueDateInput.value = '';
  currentEditTaskId = null;
}

function createTaskCard(taskObj) {
  const li = document.createElement('li');
  li.classList.add('task-card');
  li.setAttribute('data-id', String(taskObj.id));

  const title = document.createElement('h3');
  title.classList.add('task-title');
  title.textContent = taskObj.title;

  const description = document.createElement('p');
  description.classList.add('task-description');
  description.textContent = taskObj.description;

  const priorityBadge = document.createElement('span');
  priorityBadge.classList.add('priority-badge');

  if (taskObj.priority === 'High') {
    priorityBadge.classList.add('priority-high');
  } else if (taskObj.priority === 'Medium') {
    priorityBadge.classList.add('priority-medium');
  } else {
    priorityBadge.classList.add('priority-low');
  }

  priorityBadge.textContent = taskObj.priority;

  const dueDate = document.createElement('p');
  dueDate.classList.add('task-due-date');
  dueDate.textContent = 'Due: ' + taskObj.dueDate;

  const buttonContainer = document.createElement('div');
  buttonContainer.classList.add('task-actions');

  const editButton = document.createElement('button');
  editButton.classList.add('edit-btn');
  editButton.setAttribute('type', 'button');
  editButton.setAttribute('data-id', String(taskObj.id));
  editButton.textContent = 'Edit';

  const deleteButton = document.createElement('button');
  deleteButton.classList.add('delete-btn');
  deleteButton.setAttribute('type', 'button');
  deleteButton.setAttribute('data-id', String(taskObj.id));
  deleteButton.textContent = 'Delete';

  editButton.addEventListener('click', function () {
    editTask(taskObj.id);
  });

  deleteButton.addEventListener('click', function () {
    deleteTask(taskObj.id);
  });

  buttonContainer.appendChild(editButton);
  buttonContainer.appendChild(deleteButton);

  li.appendChild(title);
  li.appendChild(description);
  li.appendChild(priorityBadge);
  li.appendChild(dueDate);
  li.appendChild(buttonContainer);

  return li;
}

function addTask(columnId, taskObj) {
  const targetList = document.getElementById(columnId + 'List');
  const taskCard = createTaskCard(taskObj);

  targetList.appendChild(taskCard);
  updateTaskCounter();
}

function deleteTask(taskId) {
  const taskIndex = tasks.findIndex(function (task) {
    return task.id === taskId;
  });

  if (taskIndex === -1) {
    return;
  }

  const taskCard = document.querySelector('.task-card[data-id="' + String(taskId) + '"]');

  if (!taskCard) {
    return;
  }

  taskCard.classList.add('fade-out');

  taskCard.addEventListener('animationend', function () {
    taskCard.remove();
  }, { once: true });

  setTimeout(function () {
    const existingCard = document.querySelector('.task-card[data-id="' + String(taskId) + '"]');
    if (existingCard) {
      existingCard.remove();
    }
  }, 400);

  tasks.splice(taskIndex, 1);
  updateTaskCounter();
}

function editTask(taskId) {
  const task = tasks.find(function (item) {
    return item.id === taskId;
  });

  if (!task) {
    return;
  }

  currentEditTaskId = taskId;
  currentColumnId = task.column;

  taskTitleInput.value = task.title;
  taskDescriptionInput.value = task.description;
  taskPriorityInput.value = task.priority;
  taskDueDateInput.value = task.dueDate;

  openModal();
}

function updateTask(taskId, updatedData) {
  const taskIndex = tasks.findIndex(function (task) {
    return task.id === taskId;
  });

  if (taskIndex === -1) {
    return;
  }

  tasks[taskIndex].title = updatedData.title;
  tasks[taskIndex].description = updatedData.description;
  tasks[taskIndex].priority = updatedData.priority;
  tasks[taskIndex].dueDate = updatedData.dueDate;
  tasks[taskIndex].column = updatedData.column;

  const oldCard = document.querySelector('.task-card[data-id="' + String(taskId) + '"]');

  if (!oldCard) {
    return;
  }

  const newCard = createTaskCard(tasks[taskIndex]);
  const oldParent = oldCard.parentElement;
  const newParent = document.getElementById(updatedData.column + 'List');

  oldCard.remove();
  newParent.appendChild(newCard);

  updateTaskCounter();
}

function handleSaveTask() {
  const titleValue = taskTitleInput.value.trim();
  const descriptionValue = taskDescriptionInput.value.trim();
  const priorityValue = taskPriorityInput.value;
  const dueDateValue = taskDueDateInput.value;

  if (titleValue === '' || descriptionValue === '' || dueDateValue === '') {
    return;
  }

  if (currentEditTaskId === null) {
    const newTask = {
      id: nextTaskId,
      title: titleValue,
      description: descriptionValue,
      priority: priorityValue,
      dueDate: dueDateValue,
      column: currentColumnId
    };

    tasks.push(newTask);
    addTask(currentColumnId, newTask);
    nextTaskId += 1;
  } else {
    updateTask(currentEditTaskId, {
      title: titleValue,
      description: descriptionValue,
      priority: priorityValue,
      dueDate: dueDateValue,
      column: currentColumnId
    });
  }

  closeModal();
}

addTaskButtons.forEach(function (button) {
  button.addEventListener('click', function () {
    currentColumnId = button.getAttribute('data-column');
    currentEditTaskId = null;
    openModal();
  });
});

saveTaskBtn.addEventListener('click', handleSaveTask);

cancelTaskBtn.addEventListener('click', function () {
  closeModal();
});

updateTaskCounter();