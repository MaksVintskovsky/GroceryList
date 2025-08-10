
// ---- Select elements ----
const form = document.querySelector('.grocery-form');
const alertBox = document.querySelector('.alert');
const groceryInput = document.getElementById('grocery');
const submitBtn = document.querySelector('.submit-btn');
const container = document.querySelector('.grocery-container');
const list = document.querySelector('.grocery-list');
const clearBtn = document.querySelector('.clear-btn');

// ---- Edit options ----
let editElement;
let editFlag = false;
let editID = null;

// ---- Event Listeners ----
form.addEventListener('submit', addItem);
clearBtn.addEventListener('click', clearItems);
window.addEventListener('DOMContentLoaded', setupItems);

// Add new item or update existing when in edit mode
function addItem(e) {
  e.preventDefault();
  const value = groceryInput.value.trim();
  const id = new Date().getTime().toString();

  if (value && !editFlag) {
    createListItem(id, value);
    displayAlert('item added to the list', 'success');
    container.classList.add('show-container');
    addToLocalStorage(id, value);
    setBackToDefault();
  } else if (value && editFlag) {
    // update UI
    editElement.textContent = value;
    displayAlert('item changed', 'success');
    // update storage
    editLocalStorage(editID, value);
    setBackToDefault();
  } else {
    displayAlert('please enter value', 'danger');
  }
}

// Show alerts
function displayAlert(text, type) {
  alertBox.textContent = text;
  alertBox.classList.add(`alert-${type}`);
  // remove alert
  setTimeout(function () {
    alertBox.textContent = '';
    alertBox.classList.remove(`alert-${type}`);
  }, 1200);
}

// Clear all items
function clearItems() {
  const items = document.querySelectorAll('.grocery-item');
  if (items.length === 0) {
    displayAlert('nothing to clear', 'danger');
    return;
  }
  items.forEach(function (item) {
    list.removeChild(item);
  });
  container.classList.remove('show-container');
  displayAlert('empty list', 'success');
  localStorage.removeItem('groceryList');
  setBackToDefault();
}

// Delete single item
function deleteItem(e) {
  const element = e.currentTarget.closest('.grocery-item');
  const id = element.dataset.id;
  list.removeChild(element);
  if (list.children.length === 0) {
    container.classList.remove('show-container');
  }
  displayAlert('item removed', 'success');
  removeFromLocalStorage(id);
  setBackToDefault();
}

// Edit single item
function editItem(e) {
  const element = e.currentTarget.closest('.grocery-item');
  editElement = element.querySelector('.title');
  groceryInput.value = editElement.textContent;
  editFlag = true;
  editID = element.dataset.id;
  submitBtn.textContent = 'edit';
  groceryInput.focus();
}

// Set form back to default (not editing)
function setBackToDefault() {
  groceryInput.value = '';
  editFlag = false;
  editID = null;
  submitBtn.textContent = 'submit';
}

// Create and append <article> for each item
function createListItem(id, value) {
  const element = document.createElement('article');
  element.classList.add('grocery-item');
  element.setAttribute('data-id', id);
  element.innerHTML = `
    <p class="title">${value}</p>
    <div class="btn-container">
      <button type="button" class="edit-btn"><i class="fas fa-edit"></i></button>
      <button type="button" class="delete-btn"><i class="fas fa-trash"></i></button>
    </div>
  `;

  const deleteBtn = element.querySelector('.delete-btn');
  const editBtn = element.querySelector('.edit-btn');
  deleteBtn.addEventListener('click', deleteItem);
  editBtn.addEventListener('click', editItem);

  list.appendChild(element);
}

// ---- Local Storage ----
function addToLocalStorage(id, value) {
  const grocery = { id, value };
  const items = getLocalStorage();
  items.push(grocery);
  localStorage.setItem('groceryList', JSON.stringify(items));
}

function getLocalStorage() {
  return JSON.parse(localStorage.getItem('groceryList')) || [];
}

function removeFromLocalStorage(id) {
  let items = getLocalStorage();
  items = items.filter(function (item) {
    return item.id !== id;
  });
  localStorage.setItem('groceryList', JSON.stringify(items));
}

function editLocalStorage(id, value) {
  const items = getLocalStorage().map(function (item) {
    if (item.id === id) {
      return { ...item, value };
    }
    return item;
  });
  localStorage.setItem('groceryList', JSON.stringify(items));
}

function setupItems() {
  const items = getLocalStorage();
  if (items.length > 0) {
    items.forEach(function (item) {
      createListItem(item.id, item.value);
    });
    container.classList.add('show-container');
  }
}