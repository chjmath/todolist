// 전역 변수
let todos = [];
let currentDate = new Date();
let currentEditId = null;

// DOM 요소들
const todoInput = document.getElementById('todoInput');
const todoDate = document.getElementById('todoDate');
const addTodoBtn = document.getElementById('addTodoBtn');
const todoList = document.getElementById('todoList');
const listViewBtn = document.getElementById('listViewBtn');
const calendarViewBtn = document.getElementById('calendarViewBtn');
const listView = document.getElementById('listView');
const calendarView = document.getElementById('calendarView');
const currentMonthEl = document.getElementById('currentMonth');
const calendarDays = document.getElementById('calendarDays');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const editModal = document.getElementById('editModal');
const editTodoInput = document.getElementById('editTodoInput');
const editTodoDate = document.getElementById('editTodoDate');
const saveEditBtn = document.getElementById('saveEditBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const closeModal = document.querySelector('.close');

// 초기화
document.addEventListener('DOMContentLoaded', function() {
    loadTodos();
    setTodayDate();
    renderTodos();
    renderCalendar();
    setupEventListeners();
});

// 이벤트 리스너 설정
function setupEventListeners() {
    addTodoBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addTodo();
    });
    
    listViewBtn.addEventListener('click', () => switchView('list'));
    calendarViewBtn.addEventListener('click', () => switchView('calendar'));
    
    prevMonthBtn.addEventListener('click', () => changeMonth(-1));
    nextMonthBtn.addEventListener('click', () => changeMonth(1));
    
    saveEditBtn.addEventListener('click', saveEdit);
    cancelEditBtn.addEventListener('click', closeEditModal);
    closeModal.addEventListener('click', closeEditModal);
    
    // 모달 외부 클릭시 닫기
    editModal.addEventListener('click', function(e) {
        if (e.target === editModal) closeEditModal();
    });
}

// 오늘 날짜를 기본값으로 설정
function setTodayDate() {
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    todoDate.value = formattedDate;
}

// 로컬스토리지에서 할일 불러오기
function loadTodos() {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
    }
}

// 로컬스토리지에 할일 저장
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 할일 추가
function addTodo() {
    const text = todoInput.value.trim();
    const date = todoDate.value;
    
    if (!text) {
        alert('할 일을 입력해주세요!');
        return;
    }
    
    if (!date) {
        alert('날짜를 선택해주세요!');
        return;
    }
    
    const todo = {
        id: Date.now(),
        text: text,
        date: date,
        completed: false
    };
    
    todos.push(todo);
    saveTodos();
    
    todoInput.value = '';
    setTodayDate(); // 날짜를 오늘로 리셋
    
    renderTodos();
    renderCalendar();
}

// 할일 삭제
function deleteTodo(id) {
    if (confirm('정말 삭제하시겠습니까?')) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
        renderCalendar();
    }
}

// 할일 수정 모달 열기
function editTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        currentEditId = id;
        editTodoInput.value = todo.text;
        editTodoDate.value = todo.date;
        editModal.classList.add('active');
    }
}

// 할일 수정 저장
function saveEdit() {
    const text = editTodoInput.value.trim();
    const date = editTodoDate.value;
    
    if (!text) {
        alert('할 일을 입력해주세요!');
        return;
    }
    
    if (!date) {
        alert('날짜를 선택해주세요!');
        return;
    }
    
    const todoIndex = todos.findIndex(t => t.id === currentEditId);
    if (todoIndex !== -1) {
        todos[todoIndex].text = text;
        todos[todoIndex].date = date;
        saveTodos();
        renderTodos();
        renderCalendar();
        closeEditModal();
    }
}

// 수정 모달 닫기
function closeEditModal() {
    editModal.classList.remove('active');
    currentEditId = null;
    editTodoInput.value = '';
    editTodoDate.value = '';
}

// 뷰 전환
function switchView(view) {
    if (view === 'list') {
        listViewBtn.classList.add('active');
        calendarViewBtn.classList.remove('active');
        listView.classList.add('active');
        calendarView.classList.remove('active');
    } else {
        calendarViewBtn.classList.add('active');
        listViewBtn.classList.remove('active');
        calendarView.classList.add('active');
        listView.classList.remove('active');
    }
}

// 할일 목록 렌더링
function renderTodos() {
    todoList.innerHTML = '';
    
    // 날짜순으로 정렬
    const sortedTodos = [...todos].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    if (sortedTodos.length === 0) {
        todoList.innerHTML = '<div style="text-align: center; color: #999; padding: 40px; font-size: 1.1rem;">아직 할 일이 없습니다. 새로운 할 일을 추가해보세요!</div>';
        return;
    }
    
    sortedTodos.forEach(todo => {
        const todoItem = document.createElement('div');
        todoItem.className = 'todo-item';
        
        const formattedDate = new Date(todo.date).toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'short'
        });
        
        todoItem.innerHTML = `
            <div class="todo-content">
                <div class="todo-text">${todo.text}</div>
                <div class="todo-date">${formattedDate}</div>
            </div>
            <div class="todo-actions">
                <button class="todo-btn edit-btn" onclick="editTodo(${todo.id})">수정</button>
                <button class="todo-btn delete-btn" onclick="deleteTodo(${todo.id})">삭제</button>
            </div>
        `;
        
        todoList.appendChild(todoItem);
    });
}

// 달력 렌더링
function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // 월 제목 업데이트
    currentMonthEl.textContent = `${year}년 ${month + 1}월`;
    
    // 달력 날짜 계산
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const endDate = new Date(lastDay);
    endDate.setDate(endDate.getDate() + (6 - lastDay.getDay()));
    
    // 달력 날짜 생성
    calendarDays.innerHTML = '';
    const today = new Date();
    
    for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        
        const isCurrentMonth = date.getMonth() === month;
        const isToday = date.toDateString() === today.toDateString();
        
        if (!isCurrentMonth) {
            dayElement.classList.add('other-month');
        }
        
        if (isToday) {
            dayElement.classList.add('today');
        }
        
        const dateString = formatDateForComparison(date);
        const dayTodos = todos.filter(todo => todo.date === dateString);
        
        dayElement.innerHTML = `
            <div class="day-number">${date.getDate()}</div>
            <div class="day-todos">
                ${dayTodos.map(todo => `<div class="day-todo-item">${todo.text}</div>`).join('')}
            </div>
        `;
        
        calendarDays.appendChild(dayElement);
    }
}

// 월 변경
function changeMonth(direction) {
    currentDate.setMonth(currentDate.getMonth() + direction);
    renderCalendar();
}

// 날짜 비교를 위한 포맷팅 함수 (YYYY-MM-DD)
function formatDateForComparison(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// 날짜 포맷팅 유틸리티 함수
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'short'
    });
}

// 키보드 단축키
document.addEventListener('keydown', function(e) {
    // ESC 키로 모달 닫기
    if (e.key === 'Escape' && editModal.classList.contains('active')) {
        closeEditModal();
    }
    
    // Ctrl/Cmd + Enter로 할일 추가
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (document.activeElement === todoInput) {
            addTodo();
        }
    }
});

// 애니메이션 효과를 위한 intersection observer
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// 할일 아이템들에 애니메이션 적용
function observeTodoItems() {
    const todoItems = document.querySelectorAll('.todo-item');
    todoItems.forEach((item, index) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        item.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`;
        observer.observe(item);
    });
}

// 렌더링 후 애니메이션 적용
const originalRenderTodos = renderTodos;
renderTodos = function() {
    originalRenderTodos();
    setTimeout(observeTodoItems, 100);
};