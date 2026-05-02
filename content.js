const fixedElements = new WeakSet();

// Универсальная функция фикса для одного элемента
function fixElement(el) {
  if (!el || el.nodeType !== 1 || fixedElements.has(el)) return;

  // 1. Изображения
  if (el.tagName === 'IMG') {
    let alt = el.getAttribute('alt');
    if (!alt || alt.trim() === '' || alt.toLowerCase().includes('image')) {
      el.setAttribute('alt', 'Content image');
    }
  }

  // 2. Кнопки и кликабельные div
  if (el.tagName === 'BUTTON' || el.hasAttribute('onclick') || el.getAttribute('role') === 'button') {
    if (!el.innerText.trim() && !el.hasAttribute('aria-label')) {
      el.setAttribute('aria-label', 'Action button');
    }
    if (el.tagName === 'DIV' && el.hasAttribute('onclick')) {
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
    }
  }

  // 3. Ссылки
  if (el.tagName === 'A' && !el.innerText.trim() && !el.hasAttribute('aria-label')) {
    el.setAttribute('aria-label', 'Navigation link');
  }

  fixedElements.add(el);
}

// Эффективный обработчик мутаций
const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    // Обрабатываем только добавленные узлы (Incremental)
    mutation.addedNodes.forEach(node => {
      if (node.nodeType === 1) { // Если это Element
        fixElement(node);
        // Если внутри добавленного узла есть дети — фиксим и их
        node.querySelectorAll('img, button, a, div[onclick]').forEach(fixElement);
      }
    });

    // Если изменились атрибуты у существующего элемента
    if (mutation.type === 'attributes' && mutation.target.nodeType === 1) {
      fixedElements.delete(mutation.target); // Даем шанс перепроверить
      fixElement(mutation.target);
    }
  }
});

// Запуск
function init() {
  // Первичный проход (один раз)
  document.querySelectorAll('img, button, a, div[onclick]').forEach(fixElement);
  
  // Наблюдение только за изменениями
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['alt', 'onclick', 'role'] // Оптимизация: следим только за важными аттрибутами
  });
}

init();
