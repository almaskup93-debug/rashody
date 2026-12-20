'use strict';

const STORAGE_KEY = 'rashody.expenses.v1';
const BUDGET_STORAGE_PREFIX = 'rashody.budgets.v1.';
const CATEGORIES = ['Еда', 'Транспорт', 'Дом', 'Другое', 'Коммуналка', 'Подписки'];
const form = document.querySelector('#expense-form');
const amountInput = document.querySelector('#amount');
const dateInput = document.querySelector('#date');
const statusLine = document.querySelector('#status');
let expenses = [];
let storageReady = true;
let budgetMonth = '';

function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00`);
  return !Number.isNaN(date.getTime()) && localDate(date) === value;
}

function parseAmount(value) {
  const text = value.trim();
  if (!/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/.test(text)) return null;
  const digits = text.replace(/[ \u00a0\u202f]/g, '');
  const amount = Number(digits);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
}

function money(amount) {
  return `${amount < 0 ? '−' : ''}${String(Math.abs(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₸`;
}

function readBudgetLimits(month) {
  try {
    const raw = localStorage.getItem(BUDGET_STORAGE_PREFIX + month);
    const limits = raw === null ? {} : JSON.parse(raw);
    if (!limits || typeof limits !== 'object' || Array.isArray(limits)) return null;
    let total = 0;
    for (const [category, limit] of Object.entries(limits)) {
      if (!CATEGORIES.includes(category) || !Number.isSafeInteger(limit) || limit <= 0) return null;
      total += limit;
      if (!Number.isSafeInteger(total)) return null;
    }
    return limits;
  } catch {
    return null;
  }
}

function renderBudgetLimits() {
  const month = localDate().slice(0, 7);
  if (budgetMonth === month) return;
  budgetMonth = month;
  const limits = readBudgetLimits(month);
  const budgetStatus = document.querySelector('#budget-status');
  budgetStatus.textContent = limits === null ? 'Не удалось прочитать лимиты. Сохранённые данные не изменены. Проверьте хранилище браузера и обновите страницу.' : '';
  document.querySelector('#budget-month').textContent = new Intl.DateTimeFormat('ru', { month: 'long', year: 'numeric' }).format(new Date());
  const container = document.querySelector('#budget-forms');
  container.replaceChildren();
  CATEGORIES.forEach((category, index) => {
    const budgetForm = document.createElement('form');
    budgetForm.className = 'budget-form min-w-0 rounded-md border border-solid border-outline bg-surface-container p-4';
    budgetForm.noValidate = true;
    const title = document.createElement('h3');
    title.className = 'm-0 mb-4 text-title font-bold';
    title.id = `budget-category-${index}`;
    title.textContent = category;
    budgetForm.setAttribute('aria-labelledby', title.id);
    const label = document.createElement('label');
    label.textContent = 'Лимит, ₸';
    const input = document.createElement('input');
    input.type = 'text';
    input.name = 'limit';
    input.inputMode = 'numeric';
    input.required = true;
    input.placeholder = '15 000';
    input.value = limits && limits[category] ? money(limits[category]).replace(' ₸', '') : '';
    const saved = document.createElement('p');
    saved.id = `budget-saved-${index}`;
    saved.className = 'mt-4 mb-0 text-on-surface-variant [overflow-wrap:anywhere]';
    saved.setAttribute('aria-live', 'polite');
    saved.textContent = limits === null ? 'Лимит недоступен' : limits[category] ? `Лимит: ${money(limits[category])}` : 'Лимит не задан';
    const error = document.createElement('p');
    error.id = `budget-error-${index}`;
    error.className = 'budget-error error';
    error.setAttribute('role', 'status');
    input.setAttribute('aria-describedby', `${saved.id} ${error.id}`);
    label.append(input);
    const button = document.createElement('button');
    button.type = 'submit';
    button.textContent = 'Сохранить';
    budgetForm.append(title, label, button, saved, error);
    const spent = document.createElement('p');
    spent.className = 'my-4 [overflow-wrap:anywhere]';
    spent.id = `budget-spent-${index}`;
    const balance = document.createElement('p');
    balance.id = `budget-balance-${index}`;
    const warning = document.createElement('p');
    warning.id = `budget-warning-${index}`;
    warning.setAttribute('role', 'status');
    budgetForm.append(spent, balance, warning);
    budgetForm.addEventListener('submit', event => {
      event.preventDefault();
      if (month !== localDate().slice(0, 7)) {
        renderBudgetLimits();
        updateBudgetBalances();
        budgetStatus.textContent = 'Начался новый месяц. Введите лимит заново.';
        return;
      }
      const limit = parseAmount(input.value);
      input.setAttribute('aria-invalid', String(limit === null));
      error.textContent = '';
      if (limit === null) {
        error.textContent = 'Введите положительный целый лимит, например 15 000.';
        input.focus();
        return;
      }
      const previous = readBudgetLimits(month);
      if (previous === null) {
        error.textContent = 'Не удалось прочитать лимиты. Данные не перезаписаны. Проверьте хранилище браузера.';
        return;
      }
      const total = CATEGORIES.reduce((sum, name) => sum + (name === category ? limit : previous[name] || 0), 0);
      if (!Number.isSafeInteger(total)) {
        error.textContent = 'Общая сумма лимитов слишком велика для точного расчёта.';
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      try {
        localStorage.setItem(BUDGET_STORAGE_PREFIX + month, JSON.stringify({ ...previous, [category]: limit }));
      } catch {
        error.textContent = 'Не удалось сохранить лимит. Проверьте свободное место и доступ к хранилищу браузера.';
        return;
      }
      input.value = money(limit).replace(' ₸', '');
      saved.textContent = `Лимит: ${money(limit)}`;
      budgetStatus.textContent = '';
      updateBudgetBalances();
    });
    container.append(budgetForm);
  });
}

function updateBudgetBalances() {
  const month = localDate().slice(0, 7);
  const limits = readBudgetLimits(month);
  const current = expenses.filter(item => item.date.slice(0, 7) === month);
  CATEGORIES.forEach((category, index) => {
    const spent = current.filter(item => item.category === category).reduce((sum, item) => sum + item.amount, 0);
    const limit = limits === null ? undefined : limits[category];
    const saved = document.querySelector(`#budget-saved-${index}`);
    const balance = document.querySelector(`#budget-balance-${index}`);
    const warning = document.querySelector(`#budget-warning-${index}`);
    saved.textContent = limits === null ? 'Лимит недоступен' : limit ? `Лимит: ${money(limit)}` : 'Лимит не задан';
    document.querySelector(`#budget-spent-${index}`).textContent = storageReady ? `Потрачено: ${money(spent)}` : 'Потрачено: недоступно';
    balance.className = 'my-4 [overflow-wrap:anywhere]';
    warning.className = 'my-4 [overflow-wrap:anywhere] empty:hidden';
    warning.textContent = '';
    if (limits === null || !storageReady) {
      balance.textContent = 'Осталось: недоступно';
    } else if (limit === undefined) {
      balance.textContent = 'Осталось: —';
    } else {
      const remaining = limit - spent;
      balance.textContent = `Осталось: ${money(remaining)}`;
      if (remaining <= 0) {
        const state = remaining < 0 ? 'text-error font-bold' : 'text-warning font-bold';
        balance.className += ` ${state}`;
        warning.className += ` ${state}`;
        warning.textContent = remaining < 0 ? 'Перерасход' : 'Лимит достигнут';
      }
    }
  });
}

function loadExpenses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const saved = raw === null ? [] : JSON.parse(raw);
    const ids = new Set();
    let sum = 0;
    if (!Array.isArray(saved) || !saved.every(item => {
      if (!item || typeof item.id !== 'string' || !item.id || ids.has(item.id) ||
          !Number.isSafeInteger(item.amount) || item.amount <= 0 || !CATEGORIES.includes(item.category) ||
          !validDate(item.date) || typeof item.comment !== 'string') return false;
      ids.add(item.id);
      sum += item.amount;
      return Number.isSafeInteger(sum);
    })) throw new Error('Некорректные данные');
    expenses = saved;
  } catch {
    storageReady = false;
    statusLine.textContent = 'Не удалось прочитать сохранённые траты. Данные не перезаписаны. Проверьте доступ к хранилищу браузера.';
  }
}

function saveExpenses(next) {
  if (!storageReady) {
    statusLine.textContent = 'Сохранение недоступно: сначала проверьте хранилище браузера и обновите страницу.';
    return false;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    expenses = next;
    return true;
  } catch {
    statusLine.textContent = 'Не удалось сохранить изменения. Проверьте свободное место и доступ к хранилищу браузера.';
    return false;
  }
}

function render() {
  renderBudgetLimits();
  updateBudgetBalances();
  const month = localDate().slice(0, 7);
  const current = expenses.filter(item => item.date.slice(0, 7) === month);
  document.querySelector('#month-label').textContent = new Intl.DateTimeFormat('ru', { month: 'long', year: 'numeric' }).format(new Date());
  document.querySelector('#total').textContent = money(current.reduce((sum, item) => sum + item.amount, 0));
  const categoryTotals = document.querySelector('#category-totals');
  categoryTotals.replaceChildren();
  for (const category of CATEGORIES) {
    const group = document.createElement('div');
    group.className = 'min-w-0 rounded-md bg-surface-container p-4';
    const label = document.createElement('dt');
    label.className = 'text-label text-on-surface-variant';
    const value = document.createElement('dd');
    value.className = 'm-0 mt-2 font-bold [overflow-wrap:anywhere]';
    label.textContent = category;
    value.textContent = money(current.filter(item => item.category === category).reduce((sum, item) => sum + item.amount, 0));
    group.append(label, value);
    categoryTotals.append(group);
  }
  const list = document.querySelector('#expenses');
  list.replaceChildren();
  document.querySelector('#empty').hidden = expenses.length > 0;
  for (const item of expenses) {
    const row = document.createElement('li');
    row.className = 'flex items-center justify-between gap-4 border-0 border-t border-solid border-outline py-4 first:border-t-0';
    const info = document.createElement('div');
    info.className = 'min-w-0 [overflow-wrap:anywhere]';
    const amount = document.createElement('strong');
    amount.className = 'text-title font-bold';
    amount.textContent = money(item.amount);
    const details = document.createElement('p');
    details.className = 'm-0 mt-2 text-body text-on-surface-variant';
    details.textContent = `${item.category} · ${item.date.split('-').reverse().join('.')}`;
    info.append(amount, details);
    if (item.comment) {
      const comment = document.createElement('p');
      comment.className = 'm-0 mt-2 text-body';
      comment.textContent = item.comment;
      info.append(comment);
    }
    row.append(info);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete';
    remove.textContent = 'Удалить';
    remove.setAttribute('aria-label', `Удалить трату ${money(item.amount)}, ${item.category}, ${item.date.split('-').reverse().join('.')}`);
    remove.addEventListener('click', () => {
      if (saveExpenses(expenses.filter(expense => expense.id !== item.id))) {
        statusLine.textContent = 'Трата удалена.';
        render();
        amountInput.focus();
      }
    });
    row.append(remove);
    list.append(row);
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const amount = parseAmount(amountInput.value);
  const category = document.querySelector('#category').value;
  const date = dateInput.value;
  document.querySelector('#amount-error').textContent = amount === null ? 'Введите положительную целую сумму, например 5 000.' : '';
  document.querySelector('#date-error').textContent = validDate(date) ? '' : 'Укажите корректную дату.';
  amountInput.setAttribute('aria-invalid', String(amount === null));
  dateInput.setAttribute('aria-invalid', String(!validDate(date)));
  if (amount === null) { amountInput.focus(); return; }
  if (!validDate(date)) { dateInput.focus(); return; }
  if (!CATEGORIES.includes(category)) return;
  if (!Number.isSafeInteger(expenses.reduce((sum, item) => sum + item.amount, 0) + amount)) {
    document.querySelector('#amount-error').textContent = 'Сумма слишком велика для точного расчёта.';
    amountInput.setAttribute('aria-invalid', 'true');
    amountInput.focus();
    return;
  }
  const item = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, amount, category, date, comment: document.querySelector('#comment').value.trim() };
  if (saveExpenses([item, ...expenses])) {
    form.reset();
    dateInput.value = localDate();
    statusLine.textContent = 'Трата добавлена.';
    render();
    amountInput.focus();
  }
});

const feedbackForm = document.querySelector('#feedback-form');
const feedbackStatus = document.querySelector('#feedback-status');
const feedbackName = document.querySelector('#feedback-name');
const feedbackEmail = document.querySelector('#feedback-email');
const feedbackPhone = document.querySelector('#feedback-phone');
const feedbackMessage = document.querySelector('#feedback-message');

// Считает символы в тексте: эмодзи и редкие буквы — за один символ.
function countCharacters(text) {
  return Array.from(text).length;
}

// Возвращает текст ошибки для имени или пустую строку, если имя верное.
function getNameError(value) {
  const name = value.trim();
  if (name === '') {
    return 'Введите имя.';
  } else if (countCharacters(name) > 100) {
    return 'Имя должно быть не длиннее 100 символов.';
  } else if (!/^[\p{L}\p{M}]+(?:[ -][\p{L}\p{M}]+)*$/u.test(name)) {
    return 'Используйте только буквы, одиночные пробелы и дефисы между частями имени.';
  }
  return '';
}

// Возвращает текст ошибки для email или пустую строку, если email верный.
function getEmailError(value) {
  const email = value.trim();
  if (email === '') {
    return 'Введите email.';
  } else if (/\s/.test(email)) {
    return 'Email не должен содержать пробелы.';
  }
  const parts = email.split('@');
  if (parts.length !== 2 || parts[0] === '' || parts[1] === '') {
    return 'Введите email с одним @ и текстом до и после него.';
  }
  const domainParts = parts[1].split('.');
  if (domainParts.length < 2 || domainParts.includes('')) {
    return 'После @ укажите адрес с точкой, например example.kz.';
  }
  return '';
}

// Оформляет номер как +7 (701) 123-45-67; неподходящий ввод возвращает без изменений.
function formatPhone(value) {
  if (!/^\s*\+?[\d\s()-]*$/.test(value)) return value;
  const digits = value.replace(/\D/g, '');
  const startsWithPlus = value.trim().startsWith('+');
  if (digits === '' || digits.length > 11) return value;
  if (digits[0] !== '7' && (digits[0] !== '8' || startsWithPlus)) return value;
  let phone = '+7';
  if (digits.length > 1) phone += ` (${digits.slice(1, 4)}`;
  if (digits.length > 4) phone += `) ${digits.slice(4, 7)}`;
  if (digits.length > 7) phone += `-${digits.slice(7, 9)}`;
  if (digits.length > 9) phone += `-${digits.slice(9, 11)}`;
  return phone;
}

// Возвращает текст ошибки для телефона или пустую строку, если номер верный.
function getPhoneError(value) {
  const phone = value.trim();
  if (phone === '') {
    return 'Введите телефон.';
  } else if (!/^[\d+\s()-]+$/.test(phone)) {
    return 'Используйте в телефоне только цифры, +, пробелы, скобки и дефисы.';
  } else if (!/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(formatPhone(phone))) {
    return 'Введите телефон в формате +7 (701) 123-45-67.';
  }
  return '';
}

// Возвращает текст ошибки для сообщения или пустую строку, если оно верное.
function getMessageError(value) {
  const message = value.trim();
  if (message === '') {
    return 'Введите сообщение.';
  } else if (countCharacters(message) > 300) {
    return 'Сообщение должно быть не длиннее 300 символов.';
  }
  return '';
}

// Показывает ошибку под полем; пустой текст убирает прежнюю ошибку.
function showFieldError(field, errorText) {
  document.querySelector(`#${field.id}-error`).textContent = errorText;
  field.setAttribute('aria-invalid', String(errorText !== ''));
}

// Находит место курсора сразу после указанного по счёту номера цифры.
function findCaretPosition(text, digitCount) {
  let position = text.startsWith('+') ? 1 : 0;
  let found = 0;
  while (found < digitCount && position < text.length) {
    if (/\d/.test(text[position])) found += 1;
    position += 1;
  }
  return position;
}

// Оформляет телефон во время ввода и оставляет курсор у той же цифры.
function applyPhoneMask() {
  const phone = formatPhone(feedbackPhone.value);
  if (phone === feedbackPhone.value) return;
  const digitsBeforeCaret = feedbackPhone.value.slice(0, feedbackPhone.selectionStart).replace(/\D/g, '').length;
  const caret = findCaretPosition(phone, digitsBeforeCaret);
  feedbackPhone.value = phone;
  feedbackPhone.setSelectionRange(caret, caret);
}

// Проверяет все поля обратной связи и возвращает первое неверное или null.
function findInvalidFeedbackField() {
  const checks = [
    { field: feedbackName, error: getNameError(feedbackName.value) },
    { field: feedbackEmail, error: getEmailError(feedbackEmail.value) },
    { field: feedbackPhone, error: getPhoneError(feedbackPhone.value) },
    { field: feedbackMessage, error: getMessageError(feedbackMessage.value) },
  ];
  let firstInvalid = null;
  for (const check of checks) {
    showFieldError(check.field, check.error);
    if (check.error !== '' && firstInvalid === null) firstInvalid = check.field;
  }
  return firstInvalid;
}

feedbackPhone.addEventListener('input', applyPhoneMask);

feedbackForm.addEventListener('submit', event => {
  event.preventDefault();
  feedbackStatus.textContent = '';
  const invalidField = findInvalidFeedbackField();
  if (invalidField !== null) {
    invalidField.focus();
  } else {
    feedbackForm.reset();
    feedbackStatus.textContent = 'Спасибо, сообщение получено';
  }
});

dateInput.value = localDate();
loadExpenses();
render();
window.addEventListener('focus', render);
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
