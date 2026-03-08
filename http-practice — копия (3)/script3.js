/**
 * Функция для выполнения запроса с повторными попытками
 * @param {string} url - URL для запроса
 * @param {number} retries - Количество попыток
 * @param {number} baseDelay - Базовая задержка в мс
 * @returns {Promise} - Результат запроса
 */
async function fetchWithRetry(url, retries = 3, baseDelay = 800) {
    let lastError;
    
    console.log(`🚀 Начинаем запрос к: ${url}`);
    console.log(`   Попыток: ${retries}, базовая задержка: ${baseDelay}мс`);
    
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            console.log(`\n📌 Попытка ${attempt}/${retries}...`);
            
            // Выполняем запрос
            const response = await fetch(url);
            
            // Проверяем статус
            if (!response.ok) {
                // Если это серверная ошибка (5xx) и есть еще попытки
                if (response.status >= 500 && attempt < retries) {
                    const delay = baseDelay * attempt;
                    console.log(`⚠️ Серверная ошибка ${response.status}. Ждем ${delay}мс...`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                    continue; // Переходим к следующей попытке
                }
                
                // Если это клиентская ошибка (4xx) - нет смысла повторять
                if (response.status >= 400 && response.status < 500) {
                    throw new Error(`Клиентская ошибка ${response.status}. Повторять бесполезно.`);
                }
                
                // Другие ошибки
                throw new Error(`HTTP ошибка! Статус: ${response.status}`);
            }
            
            // Успешный ответ
            const data = await response.json();
            console.log(`✅ Попытка ${attempt} успешна!`);
            return data;
            
        } catch (error) {
            lastError = error;
            
            // Если это последняя попытка
            if (attempt === retries) {
                console.log(`❌ Попытка ${attempt} не удалась. Больше попыток нет.`);
                break;
            }
            
            // Рассчитываем задержку для следующей попытки
            const delay = baseDelay * attempt;
            console.log(`⚠️ Ошибка: ${error.message}. Ждем ${delay}мс перед повтором...`);
            
            // Ждем перед следующей попыткой
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
    
    // Если все попытки исчерпаны
    throw new Error(`Все ${retries} попыток не удались. Последняя ошибка: ${lastError.message}`);
}

/**
 * Функция для демонстрации
 */
async function demonstrateRetry() {
    console.log('🚀 Демонстрация повторных попыток запросов');
    console.log('=' .repeat(60));
    
    // Пример 1: Успешный запрос
    try {
        console.log('\n📌 Пример 1: Успешный запрос');
        const data = await fetchWithRetry(
            'https://dummyjson.com/products?limit=3',
            2,
            500
        );
        console.log('   Получено продуктов:', data.products.length);
        
    } catch (error) {
        console.error('   Финальная ошибка:', error.message);
    }
    
    // Пример 2: Запрос к несуществующему ресурсу (404 - клиентская ошибка)
    try {
        console.log('\n📌 Пример 2: Несуществующий ресурс (404)');
        const data = await fetchWithRetry(
            'https://dummyjson.com/products/999999',
            3,
            500
        );
        
    } catch (error) {
        console.error('   Финальная ошибка:', error.message);
    }
    
    // Пример 3: Запрос с задержкой (должен успеть)
    try {
        console.log('\n📌 Пример 3: Запрос с задержкой 1500мс');
        const data = await fetchWithRetry(
            'https://dummyjson.com/products?delay=1500&limit=2',
            3,
            500
        );
        console.log('   Получено продуктов:', data.products.length);
        
    } catch (error) {
        console.error('   Финальная ошибка:', error.message);
    }
    
    console.log('\n' + '=' .repeat(60));
    console.log('🏁 Демонстрация завершена');
}

// Запускаем демонстрацию
demonstrateRetry().catch(error => {
    console.error('❌ Критическая ошибка:', error.message);
});