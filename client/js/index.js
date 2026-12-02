// Opening the login page logs you out
sessionStorage.removeItem("loggedInUser");
sessionStorage.removeItem("userRole");

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("users")) || [];
  } catch (error) {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

// Make sure the admin account exists
const users = getUsers();
if (!users.some(user => user.username === "admin")) {
  users.push({ name: "Administrator", username: "admin", password: "123", role: "admin" });
  saveUsers(users);
}

const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();          // stop the page from reloading
  loginMessage.textContent = "";

  const username = document.getElementById("loginUsername").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (!username || !password) {
    loginMessage.textContent = "Please enter your username and password.";
    return;
  }

  const user = getUsers().find(u =>
    u.username.toLowerCase() === username.toLowerCase() &&
    u.password === password
  );

  if (!user) {
    loginMessage.textContent = "Incorrect username or password.";
    return;
  }

  sessionStorage.setItem("loggedInUser", user.username);
  sessionStorage.setItem("userRole", user.role || "user");
  window.location.href = "main.html";
});