const SUPABASE_URL = "https://deabqwvsqxshfitkctpe.supabase.co";
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRlYWJxd3ZzcXhzaGZpdGtjdHBlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxMTkzMDksImV4cCI6MjA4NTY5NTMwOX0.c9tHUTTIJKMLp2o0E5AFtAbHHjJA075lwl1aZhdI_jg";

const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let allmotorparts = [];
let cart = [];

async function loadmotorparts() {
  const { data, error } = await client.from("motorparts").select("*");

  if (error) {
    console.error(error);
    return;
  }

  allmotorparts = data;
  displaymotorparts(data);
}

function displaymotorparts(motorparts) {
  const container = document.getElementById("motorparts");
  container.innerHTML = "";

  motorparts.forEach((item) => {
    container.innerHTML += `
      <div class="motorparts">
        <img src="${item.image_url}">
        <h3>${item.name}</h3>
        <p>${item.brand}</p>
        <p>${item.description}</p>
        <p>$${item.price}</p>
        <button onclick="addToCart('${item.id}')">Add to Cart</button>
      </div>
    `;
  });
}

async function applyFilter() {
  // get selected brand
  const selectedBrand = document.getElementById("brandFilter").value;

  // if All Brands selected, load everything
  if (selectedBrand === "") {
    loadmotorparts();
    return;
  }

  // fetch filtered data from Supabase
  const { data, error } = await client
    .from("motorparts")
    .select("*")
    .ilike("brand", `%${selectedBrand}%`);

  if (error) {
    console.error("Error filtering brand:", error);
    return;
  }

  // display filtered results
  displaymotorparts(data);
}

async function getNameBrand(brandName) {
  const { data, error } = await client
    .from("motorparts") // your table name
    .select("*")
    .ilike("brand", `%${brandName}%`); // search brand column

  if (error) {
    console.error("Error fetching brand:", error);
    return;
  }

  displaymotorparts(data);
}
async function resetBrandFilter() {
  const { data, error } = await client.from("motorparts").select("*");

  if (error) {
    console.error("Error resetting filter:", error);
    return;
  }

  displaymotorparts(data);
}

async function applyFilters() {
  // get all checked checkboxes
  const checkedBoxes = document.querySelectorAll(".price-checkbox:checked");

  // if nothing selected, show all motorparts
  if (checkedBoxes.length === 0) {
    loadmotorparts();
    return;
  }

  let allResults = [];

  // loop through each selected range
  for (let checkbox of checkedBoxes) {
    const value = checkbox.value; // example: "0-50"
    const [min, max] = value.split("-");

    const { data, error } = await client
      .from("motorparts")
      .select("*")
      .gte("price", min)
      .lte("price", max);

    if (error) {
      console.error(error);
      continue;
    }

    allResults = allResults.concat(data);
  }

  // remove duplicates (important if ranges overlap)
  const uniqueResults = Array.from(
    new Map(allResults.map((item) => [item.id, item])).values(),
  );

  displaymotorparts(uniqueResults);
}

function addToCart(id) {
  const motorparts = allmotorparts.find((p) => p.id == id);
  cart.push(motorparts);
  updateCart();
}

function updateCart() {
  const items = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotal");

  items.innerHTML = "";

  let total = 0;

  cart.forEach((item, i) => {
    total += item.price;

    items.innerHTML += `
      <div>
        ${item.name} - $${item.price}
        <button onclick="removeFromCart(${i})">X</button>
      </div>
    `;
  });

  totalEl.innerText = total;
}

function removeFromCart(i) {
  cart.splice(i, 1);
  updateCart();
}

function toggleCart() {
  document.getElementById("cartPanel").classList.toggle("active");
}

loadmotorparts();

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

  const { data, error } = await client.auth.signUp({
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

// =====================================
// LOGOUT FUNCTION
// =====================================
async function handleLogout() {
  const { error } = await client.auth.signOut();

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
  const { data, error } = await client.auth.getUser();

  const user = data?.user;

  // If NOT logged in and on motorparts page → redirect
  if (!user && window.location.pathname.includes("motor.html")) {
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

async function loadAdminProducts() {
  const { data, error } = await client.from("motorparts").select("*");

  if (error) {
    console.error(error);
    return;
  }
  renderAdminProducts(data);
}

loadAdminProducts();

function renderAdminProducts(products) {
  const container = document.getElementById("admin-products");
  container.innerHTML = "";

  products.forEach((product) => {
    container.innerHTML += `
      <div class="product-card">
        <div class="product-card-img">
          ${
            product.image_url
              ? `<img src="${product.image_url}" alt="${product.name}" />`
              : `<span style="font-size:2.5rem">${product.icon || ""}</span>`
          }
        </div>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <p class="price">$${Number(product.price).toFixed(2)}</p>
        <div class="product-actions">
          <button class="btn-delete" onclick="deleteProduct('${product.id}')">Delete</button>
          <button class="btn-update" onclick="updateProduct('${product.id}')">Edit</button>
        </div>
      </div>`;
  });
}

// ADD PRODUCT FUNCTION
async function addProduct(event) {
  event.preventDefault();

  const name = document.getElementById("name").value;
  const brand = document.getElementById("brand").value;
  const price = document.getElementById("price").value;
  const imageFile = document.getElementById("image").files[0];
  const description = document.getElementById("description").value;

  if (!name || !description || !brand || !price || !imageFile) {
    alert("please fill all fields");
    return;
  }

  const fileName = `${Date.now()}-${imageFile.name}`;
  const { error: uploadError } = await client.storage
    .from("PRODUCT-IMAGES")
    .upload(fileName, imageFile);

  if (uploadError) {
    alert(uploadError.message);
    return;
  }
  const { data } = client.storage.from("PRODUCT-IMAGES").getPublicUrl(fileName);
  const image_url = data.publicUrl;
  const { error } = await client.from("motorparts").insert([
    {
      name: name,
      brand: brand,
      price: price,
      image_url,
      description: description,
    },
  ]);

  if (error) {
    document.getElementById("message").innerText = error.message;
    document.getElementById("message").style.color = "red";
  } else {
    document.getElementById("message").innerText = "Product added successfully";
    document.getElementById("message").style.color = "green";

    document.querySelector("form").reset();
  }
}

async function deleteProduct(id) {
  if (!confirm("Delete this product?")) return;
  const { error } = await client.from("motorparts").delete().eq("id", id);
  if (error) {
    alert(error.message);
    return;
  }
  loadAdminProducts();
}

async function updateProduct(id) {
  const name = prompt("New name:");
  if (!name) return;
  const description = prompt("New description:");
  if (!description) return;
  const price = prompt("New price:");
  if (!price) return;

  const { error } = await client
    .from("motorparts")
    .update({ name, description, price })
    .eq("id", id);

  if (error) {
    alert(error.message);
    return;
  }
  loadAdminProducts();
}
checkUserSession();
