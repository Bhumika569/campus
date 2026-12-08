/**
 * CampusConnect - Authentication & Registration State (auth.js)
 * Manages student accounts, login sessions, event registrations,
 * workshop enrollments, and club memberships using localStorage.
 */

const STORAGE_KEYS = {
  USERS: "campusconnect_users",
  CURRENT_USER: "campusconnect_current_user",
  EVENT_REGS: "campusconnect_event_registrations",
  WORKSHOP_REGS: "campusconnect_workshop_registrations",
  CLUB_JOINS: "campusconnect_club_memberships"
};

/**
 * Ensures there is always a friendly demo student account available
 * so anyone testing the app can log in right away or register a new account.
 */
function ensureDemoStudent() {
  const users = getAllUsers();
  const demoExists = users.some((u) => u.email.toLowerCase() === "alex@campus.edu");
  if (!demoExists) {
    users.push({
      id: "stu-demo-101",
      name: "Alex Rivera",
      email: "alex@campus.edu",
      studentId: "CC-2026-042",
      department: "Computer Science",
      year: "3rd Year",
      password: "password123"
    });
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    // Seed 1 initial event registration for the demo student
    const allEventRegs = getStoredMap(STORAGE_KEYS.EVENT_REGS);
    if (!allEventRegs["alex@campus.edu"]) {
      allEventRegs["alex@campus.edu"] = ["evt-hackathon"];
      localStorage.setItem(STORAGE_KEYS.EVENT_REGS, JSON.stringify(allEventRegs));
    }
  }
}

function getAllUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
  } catch {
    return [];
  }
}

function getStoredMap(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}

function getCurrentUser() {
  ensureDemoStudent();
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER));
  } catch {
    return null;
  }
}

function registerStudent({ name, email, studentId, department, year, password }) {
  ensureDemoStudent();
  const normalizedEmail = email.trim().toLowerCase();
  const users = getAllUsers();

  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, message: "An account with this college email already exists." };
  }

  const newUser = {
    id: "stu-" + Date.now(),
    name: name.trim(),
    email: normalizedEmail,
    studentId: studentId.trim().toUpperCase(),
    department: department.trim(),
    year,
    password
  };

  users.push(newUser);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(newUser));
  mergeGuestWorkshopsForEmail(newUser.email);
  return { ok: true, user: newUser };
}

function loginStudent(email, password) {
  ensureDemoStudent();
  const normalizedEmail = email.trim().toLowerCase();
  const users = getAllUsers();
  const found = users.find(
    (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
  );

  if (!found) {
    return { ok: false, message: "Invalid email or password. Try the demo login or register first." };
  }

  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(found));
  mergeGuestWorkshopsForEmail(found.email);
  return { ok: true, user: found };
}

/**
 * Moves any workshop seats booked while signed out (under the same email)
 * into the student's authenticated dashboard list.
 */
function mergeGuestWorkshopsForEmail(email) {
  const normalized = email.trim().toLowerCase();
  const map = getStoredMap(STORAGE_KEYS.WORKSHOP_REGS);
  const guestList = map["guest"] || [];
  if (guestList.length === 0) return;

  const matching = guestList.filter(
    (item) => (item.email || "").trim().toLowerCase() === normalized
  );
  if (matching.length === 0) return;

  const userList = map[normalized] || [];
  matching.forEach((item) => {
    if (!userList.some((existing) => existing.workshopId === item.workshopId)) {
      userList.push(item);
    }
  });

  map[normalized] = userList;
  map["guest"] = guestList.filter(
    (item) => (item.email || "").trim().toLowerCase() !== normalized
  );
  localStorage.setItem(STORAGE_KEYS.WORKSHOP_REGS, JSON.stringify(map));
}

function loginDemoStudent() {
  ensureDemoStudent();
  return loginStudent("alex@campus.edu", "password123");
}

function logoutStudent() {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
}

/* --- Event Registrations (per signed-in student) --- */
function getStudentEventIds() {
  const user = getCurrentUser();
  if (!user) return [];
  const map = getStoredMap(STORAGE_KEYS.EVENT_REGS);
  return map[user.email] || [];
}

function toggleEventRegistration(eventId) {
  const user = getCurrentUser();
  if (!user) {
    return { ok: false, needsAuth: true };
  }
  const map = getStoredMap(STORAGE_KEYS.EVENT_REGS);
  const list = map[user.email] || [];
  const index = list.indexOf(eventId);
  let registered = false;

  if (index === -1) {
    list.push(eventId);
    registered = true;
  } else {
    list.splice(index, 1);
    registered = false;
  }

  map[user.email] = list;
  localStorage.setItem(STORAGE_KEYS.EVENT_REGS, JSON.stringify(map));
  return { ok: true, registered };
}

/* --- Workshop Registrations --- */
function getStudentWorkshops() {
  const user = getCurrentUser();
  const map = getStoredMap(STORAGE_KEYS.WORKSHOP_REGS);
  if (user) {
    return map[user.email] || [];
  }
  return map["guest"] || [];
}

function saveWorkshopRegistration(entry) {
  const user = getCurrentUser();
  const bucketKey = user ? user.email : "guest";
  const map = getStoredMap(STORAGE_KEYS.WORKSHOP_REGS);
  const list = map[bucketKey] || [];

  if (list.some((item) => item.workshopId === entry.workshopId)) {
    return { ok: false, message: "You are already registered for this workshop." };
  }

  list.push({
    ...entry,
    registeredAt: new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    })
  });
  map[bucketKey] = list;
  localStorage.setItem(STORAGE_KEYS.WORKSHOP_REGS, JSON.stringify(map));
  return { ok: true };
}

function removeWorkshopRegistration(workshopId) {
  const user = getCurrentUser();
  const bucketKey = user ? user.email : "guest";
  const map = getStoredMap(STORAGE_KEYS.WORKSHOP_REGS);
  const list = map[bucketKey] || [];
  map[bucketKey] = list.filter((item) => item.workshopId !== workshopId);
  localStorage.setItem(STORAGE_KEYS.WORKSHOP_REGS, JSON.stringify(map));
}

/* --- Club Memberships --- */
function getStudentClubIds() {
  const user = getCurrentUser();
  if (!user) return [];
  const map = getStoredMap(STORAGE_KEYS.CLUB_JOINS);
  return map[user.email] || [];
}

function toggleClubMembership(clubId) {
  const user = getCurrentUser();
  if (!user) {
    return { ok: false, needsAuth: true };
  }
  const map = getStoredMap(STORAGE_KEYS.CLUB_JOINS);
  const list = map[user.email] || [];
  const index = list.indexOf(clubId);
  let joined = false;

  if (index === -1) {
    list.push(clubId);
    joined = true;
  } else {
    list.splice(index, 1);
    joined = false;
  }

  map[user.email] = list;
  localStorage.setItem(STORAGE_KEYS.CLUB_JOINS, JSON.stringify(map));
  return { ok: true, joined };
}
