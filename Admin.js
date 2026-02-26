async function checkAdminAccess() {
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) {
    window.location.href = "login.html";
  }
}

const { data: profile } = await client
  .from("profiles")
  .select("is_admin")
  .eq("id", user.id)
  .single();

if (profile && !profile.is_admin) {
  alert("Not authorized");
  window.location.href = "motor.html";
}

checkAdminAccess();
