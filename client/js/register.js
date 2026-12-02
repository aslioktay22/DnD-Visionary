// accounts are saved in this browser's localStorage.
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

const registerForm = document.getElementById("register-form");
const registerMessage = document.getElementById("register-message");

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  registerMessage.textContent = "";

  const username = document.getElementById("registerUsername").value.trim();
  const emailInput = document.getElementById("registerEmail");
  const email = emailInput.value.trim();
  const password = document.getElementById("registerPassword").value;
  const confirm = document.getElementById("registerConfirm").value;

  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    registerMessage.textContent = "Username must be 3–20 characters: letters, numbers or _.";
    return;
  }
  if (!email || !emailInput.checkValidity()) {
    registerMessage.textContent = "Please enter a valid email address.";
    return;
  }
  if (password.length < 8) {
    registerMessage.textContent = "Password must be at least 8 characters.";
    return;
  }
  if (password !== confirm) {
    registerMessage.textContent = "Passwords don't match.";
    return;
  }

  const users = getUsers();

  if (username.toLowerCase() === "admin" ||
      users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    registerMessage.textContent = "That username is already taken!";
    return;
  }
  if (users.some(u => u.email && u.email.toLowerCase() === email.toLowerCase())) {
    registerMessage.textContent = "An account with that email already exists.";
    return;
  }

  users.push({ username, email, password, role: "user" });
  saveUsers(users);

  sessionStorage.setItem("loggedInUser", username);
  sessionStorage.setItem("userRole", "user");
  window.location.href = "main.html";
});