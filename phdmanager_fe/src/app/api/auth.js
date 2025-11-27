//Authentication(login/signup) API calls
//fetch("/api/blank/", ...) is used by app router to locate where to send data and where to receive confirmation/errors from
export async function signupUser({ name, email, password }, role) {
  const message = await fetch("/api/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: name,
      email: email,
      password: password,
      role: role,
    }),
  });
//   if (!message.ok) {
//     throw new Error("Failed Signup");
//   }
  if (!message.ok) {
    const errorText = await message.text();
    throw new Error(`Failed Signup: ${message.status} ${errorText}`);
  }
  //response from backend
  const response = await message.json();
  return response;
}

export async function loginUser(email, password, rememberMe = true) {
  const message = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: email,
      password: password,
      rememberMe: rememberMe,
    }),
  });

  if (!message.ok) {
    const errorData = await message.json();
    throw new Error(errorData.error || "Failed Login");
  }

  //response from backend
  const response = await message.json();
  return response;
}