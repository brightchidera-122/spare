async function checkAdminAccess() {
  // Step 1: Check if user is logged in
  const {
    data: { user },
  } = await client.auth.getUser();

  if (!user) {
    // Not logged in → redirect to login
    window.location.href = "login.html";
    return; // Stop everything else
  }

  // Step 2: Check if the logged-in user is an admin
  const { data: profile, error } = await client
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single();

  if (error || !profile || !profile.is_admin) {
    // Logged in but NOT an admin → block access
    alert("Access denied. Admins only.");
    window.location.href = "motor.html";
    return; // Stop everything else
  }

  // Step 3: User is logged in AND is an admin → allow page to load
  console.log("Admin access granted:", user.email);
}

// Run the check immediately when the page loads
checkAdminAccess();
