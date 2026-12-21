// Считает символы в тексте: эмодзи и редкие буквы — за один символ.
function countCharacters(text) {
  return Array.from(text).length
}

// Возвращает текст ошибки для имени или пустую строку, если имя верное.
export function getNameError(value) {
  const name = value.trim()
  if (name === '') {
    return 'Введите имя.'
  } else if (countCharacters(name) > 100) {
    return 'Имя должно быть не длиннее 100 символов.'
  } else if (!/^[\p{L}\p{M}]+(?:[ -][\p{L}\p{M}]+)*$/u.test(name)) {
    return 'Используйте только буквы, одиночные пробелы и дефисы между частями имени.'
  }
  return ''
}

// Возвращает текст ошибки для email или пустую строку, если email верный.
export function getEmailError(value) {
  const email = value.trim()
  if (email === '') {
    return 'Введите email.'
  } else if (/\s/.test(email)) {
    return 'Email не должен содержать пробелы.'
  }
  const parts = email.split('@')
  if (parts.length !== 2 || parts[0] === '' || parts[1] === '') {
    return 'Введите email с одним @ и текстом до и после него.'
  }
  const domainParts = parts[1].split('.')
  if (domainParts.length < 2 || domainParts.includes('')) {
    return 'После @ укажите адрес с точкой, например example.kz.'
  }
  return ''
}

// Оформляет номер как +7 (701) 123-45-67; неподходящий ввод возвращает без изменений.
export function formatPhone(value) {
  if (!/^\s*\+?[\d\s()-]*$/.test(value)) return value
  const digits = value.replace(/\D/g, '')
  const startsWithPlus = value.trim().startsWith('+')
  if (digits === '' || digits.length > 11) return value
  if (digits[0] !== '7' && (digits[0] !== '8' || startsWithPlus)) return value
  let phone = '+7'
  if (digits.length > 1) phone += ` (${digits.slice(1, 4)}`
  if (digits.length > 4) phone += `) ${digits.slice(4, 7)}`
  if (digits.length > 7) phone += `-${digits.slice(7, 9)}`
  if (digits.length > 9) phone += `-${digits.slice(9, 11)}`
  return phone
}

// Возвращает текст ошибки для телефона или пустую строку, если номер верный.
export function getPhoneError(value) {
  const phone = value.trim()
  if (phone === '') {
    return 'Введите телефон.'
  } else if (!/^[\d+\s()-]+$/.test(phone)) {
    return 'Используйте в телефоне только цифры, +, пробелы, скобки и дефисы.'
  } else if (!/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(formatPhone(phone))) {
    return 'Введите телефон в формате +7 (701) 123-45-67.'
  }
  return ''
}

// Возвращает текст ошибки для сообщения или пустую строку, если оно верное.
export function getMessageError(value) {
  const message = value.trim()
  if (message === '') {
    return 'Введите сообщение.'
  } else if (countCharacters(message) > 300) {
    return 'Сообщение должно быть не длиннее 300 символов.'
  }
  return ''
}

// Находит место курсора сразу после указанного по счёту номера цифры.
export function findCaretPosition(text, digitCount) {
  let position = text.startsWith('+') ? 1 : 0
  let found = 0
  while (found < digitCount && position < text.length) {
    if (/\d/.test(text[position])) found += 1
    position += 1
  }
  return position
}
