const AUTH_KEYS = {
  USERS: "pymind_users_v1",
  SESSION: "pymind_session_v1",
};

function readUsers() {
  try {
    const raw = localStorage.getItem(AUTH_KEYS.USERS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(AUTH_KEYS.USERS, JSON.stringify(users));
}

export function getCurrentSession() {
  try {
    const raw = localStorage.getItem(AUTH_KEYS.SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(user) {
  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    plan: user.plan,
    trialEndsAt: user.trialEndsAt,
    createdAt: user.createdAt,
  };
  localStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(safeUser));
  return safeUser;
}

function makeTrialEndDate() {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return date.toISOString();
}

export function registerUser({ name, email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  if (!cleanName) throw new Error("Full name is required.");
  if (!cleanEmail || !cleanEmail.includes("@")) throw new Error("Please enter a valid email address.");
  if (!password || password.length < 6) throw new Error("Password must be at least 6 characters.");

  const users = readUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error("An account with this email already exists. Please sign in.");
  }

  const newUser = {
    id: `usr_${Date.now().toString(36)}`,
    name: cleanName,
    email: cleanEmail,
    password, // Local demo storage only
    plan: "trial", // 1-month free trial by default
    trialEndsAt: makeTrialEndDate(),
    createdAt: new Date().toISOString(),
  };

  writeUsers([...users, newUser]);
  return saveSession(newUser);
}

export function loginUser({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) throw new Error("Email is required.");
  if (!password) throw new Error("Password is required.");

  const users = readUsers();
  const found = users.find((u) => u.email === cleanEmail);
  if (!found || found.password !== password) {
    throw new Error("Invalid email or password.");
  }

  return saveSession(found);
}

export function loginDemoUser() {
  const demoEmail = "demo@pymind.local";
  const users = readUsers();
  let demo = users.find((u) => u.email === demoEmail);
  if (!demo) {
    demo = {
      id: "usr_demo",
      name: "Python Learner",
      email: demoEmail,
      password: "demo-user",
      plan: "trial",
      trialEndsAt: makeTrialEndDate(),
      createdAt: new Date().toISOString(),
    };
    writeUsers([...users, demo]);
  }
  return saveSession(demo);
}

export function updateUserPlan(planId) {
  const session = getCurrentSession();
  if (!session) return null;

  const updatedSession = {
    ...session,
    plan: planId,
    trialEndsAt: planId === "trial" ? makeTrialEndDate() : session.trialEndsAt,
  };
  localStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(updatedSession));

  const users = readUsers();
  const nextUsers = users.map((u) =>
    u.id === session.id ? { ...u, plan: planId, trialEndsAt: updatedSession.trialEndsAt } : u
  );
  writeUsers(nextUsers);
  return updatedSession;
}

export function logoutUser() {
  localStorage.removeItem(AUTH_KEYS.SESSION);
}

export function getTrialDaysRemaining(trialEndsAt) {
  if (!trialEndsAt) return 30;
  const diffMs = new Date(trialEndsAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}
