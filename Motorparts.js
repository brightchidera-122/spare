const SUPABASE_URL = "https://deabqwvsqxshfitkctpe.supabase.co";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRlYWJxd3ZzcXhzaGZpdGtjdHBlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxMTkzMDksImV4cCI6MjA4NTY5NTMwOX0.c9tHUTTIJKMLp2o0E5AFtAbHHjJA075lwl1aZhdI_jg";

// =====================================
// MESSAGE DISPLAY
// =====================================
function showMessage(message, color = "red") {
  const messageArea = document.getElementById("messageArea");

  if (messageArea) {
    messageArea.innerText = message;
    messageArea.style.color = color;
  }
}

// =====================================
// SWITCH BETWEEN SIGNIN AND SIGNUP
// =====================================
function switchTab(tab) {
  const signinForm = document.getElementById("signinForm");
  const signupForm = document.getElementById("signupForm");

  const buttons = document.querySelectorAll(".tab-btn");

  buttons.forEach((btn) => btn.classList.remove("active"));

  if (tab === "signin") {
    signinForm.classList.add("active");
    signupForm.classList.remove("active");

    buttons[0].classList.add("active");
  } else {
    signupForm.classList.add("active");
    signinForm.classList.remove("active");

    buttons[1].classList.add("active");
  }
}

// =====================================
// PASSWORD SHOW / HIDE
// =====================================
function togglePassword(id) {
  const input = document.getElementById(id);

  if (input.type === "password") input.type = "text";
  else input.type = "password";
}

// =====================================
// SIGN UP FUNCTION
// =====================================
async function handleSignUp(event) {
  event.preventDefault();

  const name = document.getElementById("signup-name").value;
  const email = document.getElementById("signup-email").value;
  const password = document.getElementById("signup-password").value;
  const confirmPassword = document.getElementById(
    "signup-confirm-password",
  ).value;

  if (password !== confirmPassword) {
    showMessage("Passwords do not match");
    return;
  }

  const { data, error } = await supabase.auth.signUp({
    email: email,
    password: password,

    options: {
      data: {
        full_name: name,
      },
    },
  });

  if (error) {
    showMessage(error.message);
  } else {
    showMessage("Account created successfully. Please sign in.", "green");

    switchTab("signin");
  }
}

// =====================================
// SIGN IN FUNCTION
// =====================================
async function handleSignIn(event) {
  event.preventDefault();

  const email = document.getElementById("signin-email").value;
  const password = document.getElementById("signin-password").value;

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password,
  });

  if (error) {
    showMessage(error.message);
  } else {
    showMessage("Login successful!", "green");

    // redirect to motorparts page
    window.location.href = "motorparts.html";
  }
}

// =====================================
// LOGOUT FUNCTION
// =====================================
async function handleLogout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert("Logout failed");
  } else {
    alert("Logged out successfully");

    window.location.href = "login.html";
  }
}

// =====================================
// CHECK LOGIN SESSION
// Protect motorparts.html
// =====================================
async function checkUserSession() {
  const { data, error } = await supabase.auth.getUser();

  const user = data?.user;

  // If NOT logged in and on motorparts page → redirect
  if (!user && window.location.pathname.includes("motorparts.html")) {
    window.location.href = "login.html";
  }

  // If logged in → load motorparts
  if (user) {
    console.log("Logged in user:", user.email);

    // automatically load motorparts
    if (typeof loadMotorParts === "function") {
      loadMotorParts();
    }
  }
}

// run when page loads
checkUserSession();
