// ===== Feedback page: sends answers to our Google Form =====

const GOOGLE_FORM_ACTION =
  "https://docs.google.com/forms/d/e/1FAIpQLSdWp8_CWImrQ9-xNBIJ3XLbQjS-WLzdSrxI5gjoo5xPLSgUiQ/formResponse";

// Entry IDs from the pre-filled link
const ENTRY = {
  type:     "entry.2142255002",
  area:     "entry.839094793",
  message:  "entry.1281073226",
  rating:   "entry.1506195950",
  email:    "entry.361937606",
  username: "entry.1398347565",
  page:     "entry.225537316"
};

const form = document.getElementById("feedback-form");
const message = document.getElementById("feedback-message");
const thanks = document.getElementById("feedback-thanks");
const sendButton = form.querySelector('button[type="submit"]');

// Filled in automatically
const username = sessionStorage.getItem("loggedInUser") || "Not logged in";
let fromPage = "Unknown";
if (document.referrer) {
  fromPage = new URL(document.referrer).pathname.split("/").pop() || "Unknown";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";

  const type = document.getElementById("fb-type").value;
  const area = document.getElementById("fb-area").value;
  const text = document.getElementById("fb-message").value.trim();
  const emailInput = document.getElementById("fb-email");
  const rating = form.querySelector('input[name="rating"]:checked');

  // Check the input
  if (!type || !area || !text) {
    message.textContent = "Please choose a type, a part of the site, and write a message.";
    return;
  }
  if (emailInput.value && !emailInput.checkValidity()) {
    message.textContent = "That email doesn't look right. You can also leave it empty.";
    return;
  }

  // Package the answers for Google Forms
  const data = new URLSearchParams();
  data.append(ENTRY.type, type);
  data.append(ENTRY.area, area);
  data.append(ENTRY.message, text);
  if (rating) data.append(ENTRY.rating, rating.value);
  if (emailInput.value) data.append(ENTRY.email, emailInput.value.trim());
  data.append(ENTRY.username, username);
  data.append(ENTRY.page, fromPage);

  sendButton.disabled = true;
  sendButton.textContent = "Sending…";

  try {
    // "no-cors" lets the browser send to Google from our site
    await fetch(GOOGLE_FORM_ACTION, { method: "POST", mode: "no-cors", body: data });
    form.hidden = true;
    thanks.hidden = false;
  } catch (error) {
    message.textContent = "Couldn't send right now. Please check your internet and try again.";
    sendButton.disabled = false;
    sendButton.textContent = "Send Feedback";
  }
});