
const USERS_KEY = "myAppUsers";
const SESSION_KEY = "myAppSession";

// Mengambil data pengguna
function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

// Tampilan register
function showRegister() {
  document.getElementById("loginForm").classList.add("hidden");
  document.getElementById("registerForm").classList.remove("hidden");
}

// Tampilan login
function showLogin() {
  document.getElementById("registerForm").classList.add("hidden");
  document.getElementById("loginForm").classList.remove("hidden");
}

// Daftar akun
function register() {
  const username = document.getElementById("regUser").value.trim();
  const password = document.getElementById("regPass").value;

  if (!username || !password) {
    alert("Isi semua data!");
    return;
  }

  if (password.length < 6) {
    alert("Password minimal 6 karakter!");
    return;
  }

  const users = getUsers();

  if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    alert("Username sudah digunakan!");
    return;
  }

  users.push({ username, password });
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  alert("Pendaftaran berhasil!");

  document.getElementById("regUser").value = "";
  document.getElementById("regPass").value = "";

  showLogin();
}

// Login
function login() {
  const username = document.getElementById("loginUser").value.trim();
  const password = document.getElementById("loginPass").value;

  const user = getUsers().find(u =>
    u.username.toLowerCase() === username.toLowerCase() &&
    u.password === password
  );

  if (!user) {
    alert("Username atau password salah!");
    return;
  }

  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ username: user.username })
  );

  showDashboard(user.username);
}

// Menampilkan dashboard
function showDashboard(username) {
  document.getElementById("authCard").classList.add("hidden");
  document.getElementById("dashboard").classList.remove("hidden");

  document.getElementById("welcomeUser").textContent = username;

  renderTasks();
}

// Kunci penyimpanan tugas masing-masing pengguna
function getTaskKey() {
  const session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  return session ? "taskkuTasks_" + session.username : null;
}

// Mengambil daftar tugas
function getTasks() {
  const key = getTaskKey();
  return key ? JSON.parse(localStorage.getItem(key) || "[]") : [];
}

// Menyimpan daftar tugas
function saveTasks(tasks) {
  const key = getTaskKey();
  if (key) {
    localStorage.setItem(key, JSON.stringify(tasks));
  }
}

// Menambahkan tugas
function addTask() {
  const input = document.getElementById("taskInput");
  const taskName = input.value.trim();

  if (!taskName) {
    alert("Masukkan tugas terlebih dahulu!");
    return;
  }

  const tasks = getTasks();

  tasks.push({
    id: Date.now(),
    name: taskName,
    completed: false
  });

  saveTasks(tasks);
  input.value = "";
  renderTasks();
}

// Menampilkan tugas
function renderTasks() {
  const tasks = getTasks();
  const list = document.getElementById("taskList");

  list.replaceChildren();

  tasks.forEach(task => {
    const li = document.createElement("li");

    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.name;

    if (task.completed) {
      name.classList.add("completed");
    }

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const doneButton = document.createElement("button");
    doneButton.className = "done-btn";
    doneButton.textContent = task.completed ? "Batal" : "Selesai";
    doneButton.onclick = () => toggleTask(task.id);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Hapus";
    deleteButton.onclick = () => deleteTask(task.id);

    actions.append(doneButton, deleteButton);
    li.append(name, actions);
    list.appendChild(li);
  });

  const completed = tasks.filter(t => t.completed).length;

  document.getElementById("totalTask").textContent = tasks.length;
  document.getElementById("doneTask").textContent = completed;
  document.getElementById("pendingTask").textContent =
    tasks.length - completed;

  document.getElementById("emptyMessage").style.display =
    tasks.length === 0 ? "block" : "none";
}

// Menandai tugas selesai
function toggleTask(id) {
  const tasks = getTasks().map(task => {
    if (task.id === id) {
      task.completed = !task.completed;
    }
    return task;
  });

  saveTasks(tasks);
  renderTasks();
}

// Menghapus tugas
function deleteTask(id) {
  if (!confirm("Yakin ingin menghapus tugas ini?")) return;

  const tasks = getTasks().filter(task => task.id !== id);

  saveTasks(tasks);
  renderTasks();
}

// Logout
function logout() {
  localStorage.removeItem(SESSION_KEY);

  document.getElementById("dashboard").classList.add("hidden");
  document.getElementById("authCard").classList.remove("hidden");

  document.getElementById("loginUser").value = "";
  document.getElementById("loginPass").value = "";

  showLogin();
}

// Periksa sesi saat halaman dibuka
window.onload = function() {
  const session = JSON.parse(
    localStorage.getItem(SESSION_KEY) || "null"
  );

  if (session) {
    showDashboard(session.username);
  }
};
