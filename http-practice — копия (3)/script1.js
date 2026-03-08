let controller;

/**
 * Функция поиска продуктов
 * @param {string} query - Поисковый запрос
 */
async function searchProducts(query) {
    // Если есть предыдущий запрос - отменяем его
    if (controller) {
        console.log(`🛑 Отменяем предыдущий запрос: "${query}"`);
        controller.abort();
    }
    
    // Создаем новый контроллер для текущего запроса
    controller = new AbortController();
    const signal = controller.signal;
    
    try {
        console.log(`🔍 Ищем: "${query}"...`);
        
        // Выполняем запрос с сигналом отмены
        const response = await fetch(
            `https://dummyjson.com/products/search?q=${query}&limit=5`,
            { signal }
        );
        
        const data = await response.json();
        
        // Выводим результаты
        console.log(`✅ Найдено товаров по запросу "${query}":`, data.products.length);
        console.log('Товары:', data.products.map(p => p.title).join(', '));
        
    } catch (error) {
        // Проверяем, не была ли это отмена запроса
        if (error.name === 'AbortError') {
            console.log(`⏸️ Запрос "${query}" был отменен`);
        } else {
            console.error('❌ Ошибка:', error.message);
        }
    }
}

/**
 * Функция debounce
 * @param {Function} func - Функция для выполнения
 * @param {number} delay - Задержка в мс
 * @returns {Function} - Обернутая функция с задержкой
 */
function debounce(func, delay) {
    let timeout;
    
    return function(...args) {
        // Очищаем предыдущий таймер
        clearTimeout(timeout);
        
        // Устанавливаем новый таймер
        timeout = setTimeout(() => {
            func.apply(this, args);
        }, delay);
        
        console.log(`⏱️ Таймер сброшен. Выполнение через ${delay}мс`);
    };
}

// Создаем debounced-версию функции поиска
const debouncedSearch = debounce(searchProducts, 700);

// Демонстрация работы
console.log('🚀 Запуск демонстрации debounce и отмены запросов');
console.log('=' .repeat(50));

// Имитируем быстрый ввод текста пользователем
debouncedSearch('phone');      // Запланируется через 700мс

setTimeout(() => {
    debouncedSearch('smart');   // Отменяет предыдущий таймер, планируется через 700мс от этого момента
}, 200);

setTimeout(() => {
    debouncedSearch('laptop');  // Снова отменяет таймер
}, 400);

setTimeout(() => {
    debouncedSearch('headphones'); // Последний запрос, выполнится через 700мс
}, 1200);