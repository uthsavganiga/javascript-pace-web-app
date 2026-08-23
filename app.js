const goalInput = document.getElementById("goalInput");
const addGoalBtn = document.getElementById("addGoalBtn");
const goalList = document.getElementById("goalList");

const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");


let goals = [];
let streak = 0;
let lastCompletedDate = null;

function renderGoals() {
    goalList.innerHTML = '';

    if (goals.length === 0) {
        goalList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🎯</div>
                <p>No goals yet</p>
                <span>Add your first goal to begin the day</span>
            </div>
        `;
        return;
    }
    
    goals.forEach((goal, index) => {
        const li = document.createElement("li");li.className = "goal-item";
        
       li.innerHTML = `
    <div class="goal-info">

        <span class="goal-text ${goal.completed ? 'completed' : ''}">
            ${goal.text}
        </span>

        <div class="goal-meta">
            <span class="goal-category">${goal.category}</span>
            <span class="goal-priority priority-${goal.priority.toLowerCase()}">
                ${goal.priority}
            </span>
        </div>

    </div>

    <div class="goal-actions">
        <button class="edit-btn">✏️</button>
        <button class="delete-btn">❌</button>
    </div>
`;
        li.querySelector(".goal-text").addEventListener("click", () =>{
            toggleGoal(index);
        });
        li.querySelector(".delete-btn").addEventListener("click", () =>{
            deleteGoal(index);
        });

        li.querySelector(".edit-btn").addEventListener("click", () => {
            editGoal(index);
        });
        

        goalList.appendChild(li);
    });
}

function saveGoals() {
    localStorage.setItem('pace-goals', JSON.stringify(goals));
    localStorage.setItem('pace-streak', streak);
    localStorage.setItem('pace-last-date', lastCompletedDate);
}

function addGoal() {
    const text = goalInput.value.trim();

    if(text === '') return;

    goals.push({
    text: text,
    completed: false,
    category: categoryInput.value,
    priority: priorityInput.value
});

    saveGoals();
    renderGoals();
    updateProgress();

    goalInput.value = '';
}

function deleteGoal(index) {
    goals.splice(index, 1); 
    saveGoals(); 
    renderGoals(); 
    updateProgress(); 
}

function editGoal(index) {
    const newText = prompt("Edit your goal:", goals[index].text);

    if (newText === null) return;

    const trimmedText = newText.trim();

    if (trimmedText === '') return;

    goals[index].text = trimmedText;

    saveGoals();
    renderGoals();
    updateProgress();
}
    function toggleGoal(index) {
  goals[index].completed = !goals[index].completed;

  saveGoals();
  renderGoals();
  updateProgress();

  updateStreak();
}

function updateStreak() {
    const today = new Date().toDateString();

    const hasCompletedGoal = goals.some(g => g.completed);

    if(!hasCompletedGoal) return;

    if(lastCompletedDate === today) return;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if(lastCompletedDate === yesterday.toDateString()) {
        streak++;
    } else{
        streak = 1;
    }

    lastCompletedDate = today;

    saveGoals();
    renderStreak();
}

function renderStreak() { 
    document.getElementById('streakNumber').textContent = streak; 
    
    if (lastCompletedDate) { 
        document.getElementById('streakMeta').textContent = 
        `Last active: ${lastCompletedDate}`; 
    } else { 
        document.getElementById('streakMeta').textContent = 
        'Start completing goals today'; 
    } 
}

function checkStreak() {
    if (!lastCompletedDate) return;

    const today = new Date();
    const yesterday = new Date();

    yesterday.setDate(today.getDate() - 1);

    if (
        lastCompletedDate !== today.toDateString() &&
        lastCompletedDate !== yesterday.toDateString()
    ) {
        streak = 0;
        saveGoals();
    }

    renderStreak();
}

function updateProgress() {
  const completed = goals.filter(g => g.completed).length;
  const total = goals.length;

  const percent = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  document.getElementById('progressText').textContent = `${percent}%`;
  document.getElementById('progressCount').textContent =
    `${completed} of ${total} completed`;

  const circle = document.querySelector('.progress');
  const circumference = 327;

  const offset = circumference - (percent / 100) * circumference;

  circle.style.strokeDashoffset = offset;
}

addGoalBtn.addEventListener('click', addGoal);

goalInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addGoal();
});

const savedGoals = localStorage.getItem('pace-goals');
const savedStreak = localStorage.getItem('pace-streak');
const savedLastDate = localStorage.getItem('pace-last-date');

if (savedGoals) {
    goals = JSON.parse(savedGoals);
    renderGoals();
}

if (savedStreak) {
    streak = Number(savedStreak);
}

if (savedLastDate) {
    lastCompletedDate = savedLastDate;
}

updateProgress();
checkStreak();


const timerDisplay = document.getElementById('timerDisplay');
const timerBtn = document.getElementById('timerBtn');

let timeLeft = 25 * 60;
let timerId = null;
let isRunning = false;

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timerDisplay.textContent =
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function startTimer() {
    timerId = setInterval(() => {
        timeLeft--;

        updateTimerDisplay();

        if (timeLeft <= 0) {
            clearInterval(timerId);
            timerId = null;
            isRunning = false;

            timeLeft = 25 * 60;
            updateTimerDisplay();
            
            timerBtn.textContent = "Start";

            alert("Focus session complete!");
        }
    }, 1000);
}

timerBtn.addEventListener("click", () => {

    if (!isRunning) {

        startTimer();
        isRunning = true;
        timerBtn.textContent = "Pause";

    } else {

        clearInterval(timerId);
        timerId = null;
        isRunning = false;
        timerBtn.textContent = "Start";
    }

});

updateTimerDisplay();

function updateGreeting() {
    const greetingText = document.getElementById('greetingText');
    const now = new Date();
    const hours = now.getHours();

    const userName = localStorage.getItem('pace-user-name') || "User";

    let timeOfDay = 'Good morning';

    if (hours >= 12 && hours < 18) {
        timeOfDay = 'Good afternoon';
    } else if (hours >= 18) {
        timeOfDay = 'Good evening';
    }

    greetingText.textContent = `${timeOfDay}, ${userName}`;
}

updateGreeting();

function editUserName() { 
    // Fetching the current name so we can show it in the prompt
    const currentName = localStorage.getItem('pace-user-name') || "User";
    
    // Using currentName as the default value instead of hardcoding 
    const newName = prompt("Enter your name:", currentName);
    
    if (newName !== null && newName.trim() !== "") {
        localStorage.setItem('pace-user-name', newName.trim());
        updateGreeting();
    }
}

document.getElementById('editNameBtn').addEventListener('click', editUserName);

const thoughts = [
    "Small steps every day lead to big results.",
    "Consistency beats motivation.",
    "Focus on progress, not perfection.",
    "Keep going. Your future self will thank you.",
    "Discipline is choosing what you want most over what you want now.",
    "Progress happens when you keep showing up.",
    "Do something today that your future self will be proud of.",
    "One productive day can change your entire week.",
    "Your goals need consistency, not perfection.",
    "Make today count."
];

function updateThought() {
    const thoughtElement = document.getElementById("dailyThought");

    const today = new Date();
    const dayNumber = Math.floor(
        today.getTime() / (1000 * 60 * 60 * 24)
    );

    const thoughtIndex = dayNumber % thoughts.length;

    thoughtElement.textContent = thoughts[thoughtIndex];
}

updateThought();