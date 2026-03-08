/**
 * Функция для выполнения запроса с таймаутом
 * @param {string} url - URL для запроса
 * @param {number} timeoutMs - Таймаут в миллисекундах
 * @returns {Promise} - Результат запроса
 */
async function fetchWithTimeout(url, timeoutMs) {
    // Создаем контроллер для отмены
    const controller = new AbortController();
    const signal = controller.signal;
    
    // Создаем таймаут
    const timeoutId = setTimeout(() => {
        console.log(`⏰ Время вышло! Прерываем запрос (${timeoutMs}мс)`);
        controller.abort();
    }, timeoutMs);
    
    try {
        console.log(`📡 Запрос к: ${url}`);
        console.log(`⏱️ Таймаут установлен: ${timeoutMs}мс`);
        
        // Выполняем запрос
        const response = await fetch(url, { signal });
        
        // Очищаем таймер, т.к. запрос выполнился вовремя
        clearTimeout(timeoutId);
        
        if (!response.ok) {
            throw new Error(`HTTP ошибка! Статус: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('✅ Запрос успешно выполнен до таймаута!');
        
        return data;
        
    } catch (error) {
        // Очищаем таймер в случае ошибки
        clearTimeout(timeoutId);
        
        // Проверяем тип ошибки
        if (error.name === 'AbortError') {
            throw new Error(`❌ Запрос прерван по таймауту (${timeoutMs}мс)`);
        } else {
            throw error;
        }
    }
}

/**
 * Функция для демонстрации
 */
async function demonstrateTimeout() {
    console.log('🚀 Демонстрация таймаутов запросов');
    console.log('=' .repeat(60));
    
    // Пример 1: Таймаут больше задержки (успех)
    try {
        console.log('\n📌 Пример 1: Таймаут 5000мс, задержка сервера 2000мс');
        console.log('   Должно быть УСПЕШНО (успеем получить ответ)');
        
        const data = await fetchWithTimeout(
            'https://dummyjson.com/products?delay=2000&limit=2',
            5000
        );
        
        console.log('   Результат:', data.products.map(p => p.title).join('; '));
        
    } catch (error) {
        console.error('   ' + error.message);
    }
    
    // Пример 2: Таймаут меньше задержки (отмена)
    try {
        console.log('\n📌 Пример 2: Таймаут 3000мс, задержка сервера 6000мс');
        console.log('   Должна быть ОТМЕНА (сервер не успеет ответить)');
        
        const data = await fetchWithTimeout(
            'https://dummyjson.com/products?delay=6000&limit=2',
            3000
        );
        
        console.log('   Результат:', data.products.map(p => p.title).join('; '));
        
    } catch (error) {
        console.error('   ' + error.message);
    }
    
    console.log('\n' + '=' .repeat(60));
    console.log('🏁 Демонстрация завершена');
}

// Запускаем демонстрацию
demonstrateTimeout();