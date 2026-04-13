const tasks = [];
let nextTaskId = 1;
let currentEditTaskId = null;
let currentColumnId = 'todo';

const taskCounter = document.getElementById('taskCounter');
const taskModal = document.getElementById('taskModal');
const priorityFilter = document.getElementById('priorityFilter');

const taskTitleInput = document.getElementById('taskTitle');
const taskDescriptionInput = document.getElementById('taskDescription');
const taskPriorityInput = document.getElementById('taskPriority');
const taskDueDateInput = document.getElementById('taskDueDate');

const saveTaskBtn = document.getElementById('saveTaskBtn');
const cancelTaskBtn = document.getElementById('cancelTaskBtn');
const addTaskButtons = document.querySelectorAll('.add-task-btn');
const clearDoneBtn = document.getElementById('clearDoneBtn');

const todoList = document.getElementById('todoList');
const inprogressList = document.getElementById('inprogressList');
const doneList = document.getElementById('doneList');

// Update the task counter shown in the header
function updateTaskCounter() {
  taskCounter.textContent = String(tasks.length) + ' Tasks';
}

// Show and hide the modal
function openModal() {
  taskModal.classList.remove('hidden');
}

function closeModal() {
  taskModal.classList.add('hidden');
  clearModalFields();
}

// Reset modal fields after save/cancel
function clearModalFields() {
  taskTitleInput.value = '';
  taskDescriptionInput.value = '';
  taskPriorityInput.value = 'Low';
  taskDueDateInput.value = '';
  currentEditTaskId = null;
}

// Filter cards by selected priority
function applyPriorityFilter() {
  const selectedPriority = priorityFilter.value;
  const allCards = document.querySelectorAll('.task-card');

  allCards.forEach(function (card) {
    const cardPriority = card.getAttribute('data-priority');
    const shouldHide = selectedPriority !== 'all' && cardPriority !== selectedPriority;
    card.classList.toggle('is-hidden', shouldHide);
  });
}

// Build one task card using DOM methods only
function createTaskCard(taskObj) {
  const li = document.createElement('li');
  li.classList.add('task-card');
  li.setAttribute('data-id', String(taskObj.id));
  li.setAttribute('data-priority', taskObj.priority);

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
  editButton.setAttribute('data-action', 'edit');
  editButton.setAttribute('data-id', String(taskObj.id));
  editButton.textContent = 'Edit';

  const deleteButton = document.createElement('button');
  deleteButton.classList.add('delete-btn');
  deleteButton.setAttribute('type', 'button');
  deleteButton.setAttribute('data-action', 'delete');
  deleteButton.setAttribute('data-id', String(taskObj.id));
  deleteButton.textContent = 'Delete';

  buttonContainer.appendChild(editButton);
  buttonContainer.appendChild(deleteButton);

  li.appendChild(title);
  li.appendChild(description);
  li.appendChild(priorityBadge);
  li.appendChild(dueDate);
  li.appendChild(buttonContainer);

  // Double-click title to rename task inline
  title.addEventListener('dblclick', function () {
    enableInlineEdit(taskObj.id);
  });

  return li;
}

// Add a task card into the correct column
function addTask(columnId, taskObj) {
  const targetList = document.getElementById(columnId + 'List');
  const taskCard = createTaskCard(taskObj);

  targetList.appendChild(taskCard);
  updateTaskCounter();
  applyPriorityFilter();
}

// Delete task with fade-out animation first
function deleteTask(taskId) {
  const taskCard = document.querySelector('.task-card[data-id="' + String(taskId) + '"]');

  if (!taskCard) {
    return;
  }

  taskCard.classList.add('fade-out');

  setTimeout(function () {
    const existingCard = document.querySelector('.task-card[data-id="' + String(taskId) + '"]');

    if (existingCard) {
      existingCard.remove();
    }

    const taskIndex = tasks.findIndex(function (task) {
      return task.id === taskId;
    });

    if (taskIndex !== -1) {
      tasks.splice(taskIndex, 1);
    }

    updateTaskCounter();
  }, 300);
}

// Open modal and preload task data for editing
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

// Update task data and refresh the matching card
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
  const newParent = document.getElementById(updatedData.column + 'List');

  oldCard.remove();
  newParent.appendChild(newCard);

  updateTaskCounter();
  applyPriorityFilter();
}

// Replace task title with input field for inline editing
function enableInlineEdit(taskId) {
  const task = tasks.find(function (item) {
    return item.id === taskId;
  });

  if (!task) {
    return;
  }

  const card = document.querySelector('.task-card[data-id="' + String(taskId) + '"]');

  if (!card) {
    return;
  }

  const titleElement = card.querySelector('.task-title');

  if (!titleElement) {
    return;
  }

  const input = document.createElement('input');
  input.setAttribute('type', 'text');
  input.classList.add('inline-edit-input');
  input.value = task.title;

  card.replaceChild(input, titleElement);
  input.focus();

  function commitInlineEdit() {
    const newTitle = input.value.trim();

    if (newTitle !== '') {
      task.title = newTitle;
    }

    const newTitleElement = document.createElement('h3');
    newTitleElement.classList.add('task-title');
    newTitleElement.textContent = task.title;

    newTitleElement.addEventListener('dblclick', function () {
      enableInlineEdit(taskId);
    });

    card.replaceChild(newTitleElement, input);
  }

  input.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      commitInlineEdit();
    }
  });

  input.addEventListener('blur', function () {
    commitInlineEdit();
  });
}

// Save either a new task or an edited task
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

// Event delegation: one click listener handles Edit and Delete
function handleTaskListClick(event) {
  const action = event.target.getAttribute('data-action');
  const idStr = event.target.getAttribute('data-id');

  if (!action || !idStr) {
    return;
  }

  const taskId = parseInt(idStr, 10);

  if (action === 'delete') {
    deleteTask(taskId);
  }

  if (action === 'edit') {
    editTask(taskId);
  }
}

// Remove all tasks from Done column one by one
function clearDoneTasks() {
  const doneTasks = tasks.filter(function (task) {
    return task.column === 'done';
  });

  doneTasks.forEach(function (task, index) {
    setTimeout(function () {
      deleteTask(task.id);
    }, index * 100);
  });
}

addTaskButtons.forEach(function (button) {
  button.addEventListener('click', function () {
    currentColumnId = button.getAttribute('data-column');
    currentEditTaskId = null;
    openModal();
  });
});

saveTaskBtn.addEventListener('click', handleSaveTask);
cancelTaskBtn.addEventListener('click', closeModal);

priorityFilter.addEventListener('change', applyPriorityFilter);

todoList.addEventListener('click', handleTaskListClick);
inprogressList.addEventListener('click', handleTaskListClick);
doneList.addEventListener('click', handleTaskListClick);

if (clearDoneBtn) {
  clearDoneBtn.addEventListener('click', clearDoneTasks);
}

updateTaskCounter();