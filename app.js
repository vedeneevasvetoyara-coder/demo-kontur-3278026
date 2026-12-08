const form = document.querySelector('form');
form.addEventListener('submit', event => {
  event.preventDefault();
  form.querySelector('[role="status"]').textContent = 'Пример запроса заполнен. Данные не отправлены.';
});
