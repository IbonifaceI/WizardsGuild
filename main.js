const API_URL = 'http://localhost:4000';
const ordersContainer = document.querySelector('#order-list');
const modal = document.getElementById('modal');
const closeModalBtn = modal.querySelector('.close-modal');

// Получаем список заказов
async function fetchOrders() {
  try {
    let response = await fetch(`${API_URL}/orders`);
    if (!response.ok) throw new Error(`Ошибка HTTP ${response.status}`);
    return await response.json();
  } catch(error) {
    console.error("Ошибка при получении заказов:", error.message);
  }
}

// Рендерим карточку заказа
function renderOrder(order) {
  let card = document.createElement('div');
  card.classList.add('order-card');

  // Аватар и название заказа
  card.innerHTML += `
    <div class="avatar"><img src="${order.assignee.avatar}" alt="${order.assignee.name}'s Avatar"/></div>
    <strong>${order.title}</strong><br/>
    <span>Customer: ${order.customerName}<br/>Status: ${order.status}<br/>Reward: ${order.reward}<br/>Deadline: ${new Date(order.deadline).toLocaleDateString()}<br/>Created At: ${new Date(order.createdAt).toLocaleDateString()}</span>
  `;

  // Блок действий (редактировать и удалить)
  let actionsDiv = document.createElement('div');
  actionsDiv.classList.add('actions');
  actionsDiv.innerHTML = `
    <button data-id="${order.id}" class="edit-btn">Edit</button>
    <button data-id="${order.id}" class="delete-btn">Delete</button>
  `;
  card.appendChild(actionsDiv);

  ordersContainer.appendChild(card);
}

// Удаляем заказ
async function deleteOrder(id) {
  try {
    let response = await fetch(`${API_URL}/orders/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error(`Ошибка HTTP ${response.status}`);
    alert('Заказ успешно удалён!');
    location.reload(); // перезагружаем страницу
  } catch(error) {
    console.error("Ошибка при удалении заказа:", error.message);
  }
}

// Открываем модалочку для редактирования
function openEditModal(id) {
  fetch(`${API_URL}/orders/${id}`)
    .then(response => response.json())
    .then(data => {
      modal.style.display = 'block';
      
      // Формируем форму редактирования заказа с полной информацией
      modal.querySelector('#modal-message').innerHTML = `
        <form onsubmit="updateOrder(${data.id}, this); return false;">
          <label for="titleInput">Title:</label>
          <input type="text" id="titleInput" name="title" value="${data.title}" required /><br />
          
          <label for="descriptionTextarea">Description:</label>
          <textarea id="descriptionTextarea" name="description" rows="4" cols="50" required>${data.description}</textarea><br />
          
          <label for="customerNameInput">Customer Name:</label>
          <input type="text" id="customerNameInput" name="customerName" value="${data.customerName}" required /><br />
          
          <label for="assigneeNameInput">Assignee Name:</label>
          <input type="text" id="assigneeNameInput" name="assigneeName" value="${data.assignee.name}" required /><br />
          
          <label for="statusSelect">Status:</label>
          <select id="statusSelect" name="status" required>
            <option value="In Progress" ${data.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
            <option value="Completed" ${data.status === 'Completed' ? 'selected' : ''}>Completed</option>
            <option value="Pending" ${data.status === 'Pending' ? 'selected' : ''}>Pending</option>
          </select><br />
          
          <label for="rewardInput">Reward:</label>
          <input type="text" id="rewardInput" name="reward" value="${data.reward}" required /><br />
          
          <label for="deadlineInput">Deadline:</label>
          <input type="datetime-local" id="deadlineInput" name="deadline" value="${formatDateTime(data.deadline)}" required /><br />
          
          <button type="submit">Обновить</button>
        </form>
      `;
    })
    .catch(err => console.error("Ошибка при открытии формы редактирования:", err));
}

// Вспомогательная функция для преобразования даты в нужный формат datetime-local
function formatDateTime(dateStr) {
  const dateObj = new Date(dateStr);
  return `${dateObj.toISOString().slice(0, 16)}`;
}
// Обновляем заказ
async function updateOrder(id, form) {
  let updatedData = {
    title: form.elements[0].value.trim(),
    description: form.elements[1].value.trim()
  };

  try {
    let response = await fetch(`${API_URL}/orders/${id}`, {
      method: 'PUT',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(updatedData)
    });

    if (!response.ok) throw new Error(`Ошибка HTTP ${response.status}`);
    alert('Заказ успешно обновлен!');
    location.reload(); // перезагружаем страницу
  } catch(error) {
    console.error("Ошибка при обновлении заказа:", error.message);
  }
}

// Слушатели событий
document.addEventListener('DOMContentLoaded', () => {
  fetchOrders().then(orders => {
    orders.forEach(renderOrder);
  });
});

document.addEventListener('click', event => {
  if (event.target.matches('.delete-btn')) {
    if (confirm('Вы действительно хотите удалить этот заказ?')) {
      deleteOrder(event.target.dataset.id);
    }
  } else if (event.target.matches('.edit-btn')) {
    openEditModal(event.target.dataset.id);
  }
});

// Закрытие модалки
closeModalBtn.addEventListener('click', () => {
  modal.style.display = 'none';
});