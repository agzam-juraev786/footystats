
const API_KEY = 'a1c2647cc66c4f2b8a1c476d341cb878'; // Тот самый, что ты получил по почте


async function fetchMatches(leagueCode = 'PL') {
    const container = document.getElementById('matches-container');
    container.innerHTML = '<div class="loader">Синхронизация с сервером...</div>';
    currentLeague = leagueCode; // Обновляем текущую лигу

    // Проверяем, что leagueCode - это строка, а не событие клика (MouseEvent)
    const code = typeof leagueCode === 'string' ? leagueCode : 'PL';

    try {
        const url = `https://api.football-data.org/v4/competitions/${code}/matches?status=SCHEDULED`;
        
        const response = await fetch(url, {
            headers: { 'X-Auth-Token': API_KEY }
        });

        // Проверяем, успешен ли ответ сервера
        if (!response.ok) {
            throw new Error(`Ошибка сервера: ${response.status}`);
        }

        const data = await response.json();

        if (data.matches && data.matches.length > 0) {
            displayMatches(data.matches, data.competition.name);
        } else {
            container.innerHTML = `<p class="no-matches">В лиге ${code} пока нет запланированных матчей.</p>`;
        }
    } catch (error) {
        console.error('Детали ошибки:', error);
        container.innerHTML = `<p>Ошибка: ${error.message}. Проверьте соединение или API ключ.</p>`;
    }
    document.querySelectorAll('.league-btn').forEach(btn => btn.classList.remove('active'));
    const clickedBtn = document.querySelector(`button[onclick*="'${code}'"]`);
if (clickedBtn) clickedBtn.classList.add('active');

if (document.getElementById('standings-container').style.display === 'block') {
        fetchStandings(leagueCode);
    }
}

function displayMatches(matches, leagueName) {
    const container = document.getElementById('matches-container');
    container.innerHTML = '';
    
    // Обновляем заголовок на странице
    document.querySelector('.main-header h1').innerText = `Матчи: ${leagueName}`;

    matches.slice(0, 12).forEach(match => {
        const date = new Date(match.utcDate).toLocaleString('ru-RU', {
            day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
        });

        const cardHTML = `
            <div class="match-card">
                <div class="league-info">${leagueName}</div>
                <div class="teams-display">
                    <div class="team">
                        <img src="${match.homeTeam.crest}" onerror="this.src='https://via.placeholder.com/50'">
                        <span class="team-name">${match.homeTeam.shortName || match.homeTeam.name}</span>
                    </div>
                    <div class="score-section">
                        <div class="score">VS</div>
                        <div class="match-time">${date}</div>
                    </div>
                    <div class="team">
                        <img src="${match.awayTeam.crest}" onerror="this.src='https://via.placeholder.com/50'">
                        <span class="team-name">${match.awayTeam.shortName || match.awayTeam.name}</span>
                    </div>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', cardHTML);
    });
}

// Первый запуск
document.addEventListener('DOMContentLoaded', () => fetchMatches('PL'));



function toggleMode(mode) {
    // Убираем активный класс у всех кнопок режима
    document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
    
    if (mode === 'live') {
        document.getElementById('btn-live').classList.add('active');
        // Здесь можно вызвать функцию для загрузки только LIVE матчей
        // fetchMatches('ALL', 'live'); 
    } else {
        document.getElementById('btn-sched').classList.add('active');
        // Загружаем расписание
        fetchMatches('PL'); 
    }
}











// Переменная для хранения текущей лиги (чтобы таблица знала, что грузить)
let currentLeague = 'PL'; // Храним выбранную лигу

async function fetchStandings(leagueCode = currentLeague) {
    const container = document.getElementById('standings-container');
    
    try {
        const response = await fetch(`https://api.football-data.org/v4/competitions/${leagueCode}/standings`, {
            headers: { 'X-Auth-Token': API_KEY }
        });

        if (response.status === 429) {
            container.innerHTML = '<p class="no-matches">Слишком много запросов! Подождите 1 минуту...</p>';
            return;
        }

        const data = await response.json();
        if (data.standings) renderStandings(data.standings[0].table);
    } catch (error) {
        console.error('Ошибка:', error);
    }
}

function renderStandings(tableData) {
    const container = document.getElementById('standings-container');
    
    let tableHTML = `
        <table class="football-table">
            <thead>
                <tr>
                    <th>#</th>
                    <th>Команда</th>
                    <th>И</th>
                    <th>В</th>
                    <th>Н</th>
                    <th>П</th>
                    <th>Очки</th>
                </tr>
            </thead>
            <tbody>
    `;

    tableData.forEach(item => {
        tableHTML += `
            <tr>
                <td>${item.position}</td>
                <td class="team-td">
                    <img src="${item.team.crest}" width="25">
                    <span>${item.team.shortName || item.team.name}</span>
                </td>
                <td>${item.playedGames}</td>
                <td>${item.won}</td>
                <td>${item.draw}</td>
                <td>${item.lost}</td>
                <td class="points">${item.points}</td>
            </tr>
        `;
    });

    tableHTML += `</tbody></table>`;
    container.innerHTML = tableHTML;
}

// Функция для переключения вкладок
function switchView(view) {
    const matches = document.getElementById('matches-container');
    const standings = document.getElementById('standings-container');
    
    document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));

    if (view === 'matches') {
        matches.style.display = 'grid';
        standings.style.display = 'none';
        document.getElementById('view-matches').classList.add('active');
    } else {
        matches.style.display = 'none';
        standings.style.display = 'block';
        document.getElementById('view-table').classList.add('active');
        fetchStandings(); // Загружаем таблицу только когда она нужна
    }
    if (view === 'table') {
        fetchStandings(currentLeague); // Загружаем таблицу именно той лиги, которая выбрана сейчас
    }
}

function filterTeams() {
    const query = document.getElementById('team-search').value.toLowerCase();
    const rows = document.querySelectorAll('.football-table tbody tr');

    rows.forEach(row => {
        const teamName = row.querySelector('.team-td span').innerText.toLowerCase();
        if (teamName.includes(query)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

function globalFilter() {
    const query = document.getElementById('global-search').value.toLowerCase();
    
    // 1. Фильтруем карточки матчей
    const matchCards = document.querySelectorAll('.match-card');
    matchCards.forEach(card => {
        const homeTeam = card.querySelector('.team:first-child .team-name').innerText.toLowerCase();
        const awayTeam = card.querySelector('.team:last-child .team-name').innerText.toLowerCase();
        
        if (homeTeam.includes(query) || awayTeam.includes(query)) {
            card.style.display = '';
        } else {
            card.style.display = 'none';
        }
    });

    // 2. Фильтруем строки таблицы (если она есть на экране)
    const tableRows = document.querySelectorAll('.football-table tbody tr');
    tableRows.forEach(row => {
        const teamName = row.querySelector('.team-td span').innerText.toLowerCase();
        if (teamName.includes(query)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}