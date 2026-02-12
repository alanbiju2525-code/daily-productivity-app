let tasks = [];
let totalEarned = 0;
let totalPossible = 0;
let streak = 0;

// Utility: format time
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// Add Task
function addTask() {
  const name = document.getElementById("taskName").value.trim();
  const timeMin = parseFloat(document.getElementById("taskTime").value);
  const points = parseFloat(document.getElementById("taskPoints").value);

  if (!name || !timeMin || !points) {
    alert("Please fill all fields correctly.");
    return;
  }

  const task = {
    id: Date.now(),
    name,
    plannedTime: Math.round(timeMin * 60),
    points,
    elapsed: 0,
    earned: 0,
    completed: false,
    interval: null
  };

  tasks.push(task);
  totalPossible += points;

  document.getElementById("taskName").value = "";
  document.getElementById("taskTime").value = "";
  document.getElementById("taskPoints").value = "";

  renderTasks();
  updateSummary();
}

// Start Task
function startTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task || task.completed || task.interval) return;

  task.interval = setInterval(() => {
    task.elapsed++;
    renderTasks();

    // Auto-complete at 100%
    if (task.elapsed >= task.plannedTime) {
      completeTask(id, true);
    }
  }, 1000);
}

// Stop Task (partial points)
function stopTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task || task.completed) return;

  clearInterval(task.interval);
  task.interval = null;

  const ratio = task.elapsed / task.plannedTime;
  task.earned = Math.round(task.points * ratio);
  task.completed = true;

  totalEarned += task.earned;

  renderTasks();
  updateSummary();
}

// Complete Task (full points)
function completeTask(id, auto = false) {
  const task = tasks.find(t => t.id === id);
  if (!task || task.completed) return;

  // 90% rule unless auto
  if (!auto && task.elapsed < 0.9 * task.plannedTime) {
    alert("You can complete only after 90% of the planned time.");
    return;
  }

  clearInterval(task.interval);
  task.interval = null;

  task.earned = task.points;
  task.completed = true;

  totalEarned += task.earned;

  renderTasks();
  updateSummary();
}

// Render Tasks
function renderTasks() {
  const container = document.getElementById("taskList");
  container.innerHTML = "";

  tasks.forEach(task => {
    const card = document.createElement("div");
    card.className = "task-card";

    const progressPercent = Math.min(100, Math.round((task.elapsed / task.plannedTime) * 100));
    const completeDisabled = task.elapsed < 0.9 * task.plannedTime;

    card.innerHTML = `
      <div class="task-header">
        <div>
          <div class="task-title">${task.name}</div>
          <div class="task-meta">Planned: ${Math.floor(task.plannedTime / 60)} min • Points: ${task.points}</div>
        </div>
        <div class="timer">${formatTime(task.elapsed)}</div>
      </div>

      <div class="progress-bar">
        <div class="progress-bar-fill" style="width: ${progressPercent}%"></div>
      </div>

      <div class="task-footer">
        <div>Earned: ${task.earned}</div>
        ${task.completed ? `<div class="task-complete">✔ Completed</div>` : ""}
      </div>

      <div class="task-buttons">
        <button class="start-btn" onclick="startTask(${task.id})" ${task.completed ? "disabled" : ""}>Start</button>
        <button class="stop-btn" onclick="stopTask(${task.id})" ${task.completed ? "disabled" : ""}>Stop</button>
        <button class="complete-btn" onclick="completeTask(${task.id})" ${task.completed || completeDisabled ? "disabled" : ""}>Complete</button>
      </div>
    `;

    container.appendChild(card);
  });
}

// Update Summary Dashboard
function updateSummary() {
  document.getElementById("earnedPoints").innerText = totalEarned;
  document.getElementById("possiblePoints").innerText = totalPossible;

  const percent = totalPossible === 0 ? 0 : Math.round((totalEarned / totalPossible) * 100);
  document.getElementById("productivityPercent").innerText = percent + "%";

  updateProgressRing(percent);
  updatePerformanceBadge(percent);
  updateStreak(percent);
}

// Progress Ring Animation
function updateProgressRing(percent) {
  const circle = document.getElementById("progressCircle");
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  circle.style.strokeDashoffset = offset;
}

// Performance Badge
function updatePerformanceBadge(percent) {
  const badge = document.getElementById("performanceBadge");

  if (percent >= 90) {
    badge.innerText = "Excellent";
    badge.style.background = "linear-gradient(135deg, #00ffcc, #22c55e)";
  } else if (percent >= 70) {
    badge.innerText = "Good";
    badge.style.background = "linear-gradient(135deg, #3b82f6, #22d3ee)";
  } else if (percent >= 50) {
    badge.innerText = "Average";
    badge.style.background = "linear-gradient(135deg, #f59e0b, #f97316)";
  } else {
    badge.innerText = "Improve";
    badge.style.background = "linear-gradient(135deg, #ef4444, #f87171)";
  }
}

// Streak System (basic)
function updateStreak(percent) {
  if (percent >= 70) {
    streak++;
  } else {
    streak = 0;
  }
  document.getElementById("streakCount").innerText = streak;
}

// Theme Toggle (optional light mode base)
document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("light-mode");
});
