/**
 * CampusConnect - Main UI & Page Controller (app.js)
 * Handles navigation, search & category filters, interactive modals,
 * toast feedback, forms, and rendering for every page.
 */

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  ensureModalAndToastContainers();

  const page = document.body.dataset.page;
  switch (page) {
    case "home":
      initHomePage();
      break;
    case "events":
      initEventsPage();
      break;
    case "workshops":
      initWorkshopsPage();
      break;
    case "clubs":
      initClubsPage();
      break;
    case "announcements":
      initAnnouncementsPage();
      break;
    case "login":
      initLoginPage();
      break;
    case "register":
      initRegisterPage();
      break;
    case "dashboard":
      initDashboardPage();
      break;
    default:
      break;
  }
});

/* ==========================================================================
   1. Shared Navigation, Auth Actions, Modal & Toast Utilities
   ========================================================================== */
function initNavigation() {
  const toggleBtn = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");

  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
      toggleBtn.textContent = isOpen ? "✕" : "☰";
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navMenu.classList.contains("open")) {
        navMenu.classList.remove("open");
        toggleBtn.setAttribute("aria-expanded", "false");
        toggleBtn.textContent = "☰";
      }
    });
  }

  renderNavAuthActions();
}

function renderNavAuthActions() {
  const navActions = document.getElementById("navActions");
  if (!navActions) return;

  const user = getCurrentUser();
  if (user) {
    const firstName = user.name.split(" ")[0];
    navActions.innerHTML = `
      <a href="dashboard.html" class="user-pill" title="Open Student Dashboard">
        <span>🎓</span>
        <span>${escapeHTML(firstName)}</span>
      </a>
      <a href="dashboard.html" class="btn btn-primary btn-sm">Dashboard</a>
      <button type="button" id="navLogoutBtn" class="btn btn-secondary btn-sm">Logout</button>
    `;
    const logoutBtn = document.getElementById("navLogoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        logoutStudent();
        showToast("You have been logged out.", "warning");
        setTimeout(() => {
          window.location.href = "index.html";
        }, 500);
      });
    }
  } else {
    navActions.innerHTML = `
      <a href="login.html" class="btn btn-secondary btn-sm">Login</a>
      <a href="register.html" class="btn btn-primary btn-sm">Register</a>
    `;
  }
}

function ensureModalAndToastContainers() {
  if (!document.getElementById("toastContainer")) {
    const toastDiv = document.createElement("div");
    toastDiv.id = "toastContainer";
    toastDiv.className = "toast-container";
    toastDiv.setAttribute("aria-live", "polite");
    document.body.appendChild(toastDiv);
  }

  if (!document.getElementById("globalModal")) {
    const modal = document.createElement("div");
    modal.id = "globalModal";
    modal.className = "modal-backdrop";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "modalTitle");
    modal.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header">
          <h2 id="modalTitle" style="font-size:1.2rem;font-weight:700;">Details</h2>
          <button type="button" id="modalCloseBtn" class="modal-close" aria-label="Close modal">✕</button>
        </div>
        <div id="modalBody" class="modal-body"></div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });
  }
}

function openModal(title, htmlContent) {
  const modal = document.getElementById("globalModal");
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = htmlContent;
  modal.classList.add("open");
}

function closeModal() {
  const modal = document.getElementById("globalModal");
  if (modal) modal.classList.remove("open");
}

function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3400);
}

function promptLoginModal(actionLabel) {
  openModal(
    "Student Sign-In Required",
    `
      <p style="color:var(--text-muted);margin-bottom:1.1rem;">
        Please log in to your CampusConnect student account to <strong>${escapeHTML(actionLabel)}</strong> and save it to your Student Dashboard.
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
        <a href="login.html" class="btn btn-primary">Go to Login</a>
        <a href="register.html" class="btn btn-secondary">Create Student Account</a>
        <button type="button" id="quickDemoAuthBtn" class="btn btn-outline-purple">1-Click Demo Student Login</button>
      </div>
    `
  );

  const demoBtn = document.getElementById("quickDemoAuthBtn");
  if (demoBtn) {
    demoBtn.addEventListener("click", () => {
      loginDemoStudent();
      closeModal();
      renderNavAuthActions();
      showToast("Signed in as Alex Rivera (Demo Student)!", "success");
      // Re-render current page state
      document.dispatchEvent(new CustomEvent("campus:authChanged"));
    });
  }
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* ==========================================================================
   2. Home Page
   ========================================================================== */
function initHomePage() {
  const featuredContainer = document.getElementById("homeFeaturedEvents");
  const announcementsContainer = document.getElementById("homeLatestAnnouncements");

  const renderHomeEvents = () => {
    if (!featuredContainer) return;
    const registeredIds = getStudentEventIds();
    const featured = CAMPUS_DATA.events.filter((evt) => evt.featured).slice(0, 3);
    featuredContainer.innerHTML = featured
      .map((evt) => createEventCardHTML(evt, registeredIds.includes(evt.id)))
      .join("");
    attachEventCardListeners(featuredContainer, renderHomeEvents);
  };

  if (announcementsContainer) {
    const latest = CAMPUS_DATA.announcements.slice(0, 3);
    announcementsContainer.innerHTML = latest.map(createAnnouncementCardHTML).join("");
    attachAnnouncementListeners(announcementsContainer);
  }

  renderHomeEvents();
  document.addEventListener("campus:authChanged", renderHomeEvents);
}

/* ==========================================================================
   3. Events Page (Search + Category Filter + Register + Details Modal)
   ========================================================================== */
function initEventsPage() {
  const grid = document.getElementById("eventsGrid");
  const searchInput = document.getElementById("eventSearch");
  const chipsContainer = document.getElementById("eventCategoryChips");
  const countLabel = document.getElementById("eventsCount");
  if (!grid) return;

  let activeCategory = "All";
  let searchQuery = "";

  const render = () => {
    const registeredIds = getStudentEventIds();
    const filtered = CAMPUS_DATA.events.filter((evt) => {
      const matchesCat = activeCategory === "All" || evt.category === activeCategory;
      const matchesSearch =
        evt.title.toLowerCase().includes(searchQuery) ||
        evt.summary.toLowerCase().includes(searchQuery) ||
        evt.venue.toLowerCase().includes(searchQuery);
      return matchesCat && matchesSearch;
    });

    if (countLabel) {
      countLabel.textContent = `Showing ${filtered.length} of ${CAMPUS_DATA.events.length} events`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1 / -1;">
          <h3>No matching events found</h3>
          <p>Try clearing your search keyword or choosing another category.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((evt) => createEventCardHTML(evt, registeredIds.includes(evt.id)))
      .join("");
    attachEventCardListeners(grid, render);
  };

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      render();
    });
  }

  if (chipsContainer) {
    chipsContainer.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      chipsContainer.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category;
      render();
    });
  }

  render();
  document.addEventListener("campus:authChanged", render);
}

function createEventCardHTML(evt, isRegistered) {
  return `
    <article class="card">
      <div class="card-media">
        <img src="${evt.image}" alt="${escapeHTML(evt.title)}" loading="lazy" />
        <span class="card-date-pill">${escapeHTML(evt.date)}</span>
      </div>
      <div class="card-body">
        <div class="card-meta">
          <span class="badge badge-purple">${escapeHTML(evt.category)}</span>
          <span>${escapeHTML(evt.seats)}</span>
        </div>
        <h3 class="card-title">${escapeHTML(evt.title)}</h3>
        <p class="card-text">${escapeHTML(evt.summary)}</p>
        <ul class="card-details-list">
          <li><strong>Time:</strong> ${escapeHTML(evt.time)}</li>
          <li><strong>Venue:</strong> ${escapeHTML(evt.venue)}</li>
        </ul>
        <div class="card-actions">
          <button type="button" class="btn ${isRegistered ? "btn-registered" : "btn-primary"} btn-sm js-event-register" data-id="${evt.id}">
            ${isRegistered ? "✓ Registered" : "Register Now"}
          </button>
          <button type="button" class="btn btn-secondary btn-sm js-event-details" data-id="${evt.id}">
            Details
          </button>
        </div>
      </div>
    </article>
  `;
}

function attachEventCardListeners(container, refreshCallback) {
  container.querySelectorAll(".js-event-register").forEach((btn) => {
    btn.addEventListener("click", () => {
      const eventId = btn.dataset.id;
      const evt = CAMPUS_DATA.events.find((item) => item.id === eventId);
      const result = toggleEventRegistration(eventId);

      if (result.needsAuth) {
        promptLoginModal(`register for "${evt.title}"`);
        return;
      }

      if (result.registered) {
        showToast(`Registered for ${evt.title}! View it in your Dashboard.`, "success");
      } else {
        showToast(`Cancelled registration for ${evt.title}.`, "warning");
      }
      refreshCallback();
    });
  });

  container.querySelectorAll(".js-event-details").forEach((btn) => {
    btn.addEventListener("click", () => {
      const evt = CAMPUS_DATA.events.find((item) => item.id === btn.dataset.id);
      if (!evt) return;
      openModal(
        evt.title,
        `
          <img src="${evt.image}" alt="${escapeHTML(evt.title)}" style="border-radius:12px;margin-bottom:1rem;width:100%;aspect-ratio:16/9;object-fit:cover;" />
          <p style="margin-bottom:0.85rem;"><span class="badge badge-purple">${escapeHTML(evt.category)}</span> <span class="badge badge-blue">${escapeHTML(evt.date)}</span></p>
          <p style="color:var(--text-muted);margin-bottom:1rem;">${escapeHTML(evt.summary)}</p>
          <ul class="card-details-list" style="margin-bottom:1rem;">
            <li><strong>Time:</strong> ${escapeHTML(evt.time)}</li>
            <li><strong>Venue:</strong> ${escapeHTML(evt.venue)}</li>
            <li><strong>Organizer:</strong> ${escapeHTML(evt.organizer)}</li>
            <li><strong>Capacity:</strong> ${escapeHTML(evt.seats)}</li>
          </ul>
          <a href="dashboard.html" class="btn btn-primary" style="width:100%;">Go to Student Dashboard</a>
        `
      );
    });
  });
}

/* ==========================================================================
   4. Workshops Page (Cards + Search/Filter + Interactive Registration Form)
   ========================================================================== */
function initWorkshopsPage() {
  const listContainer = document.getElementById("workshopsList");
  const searchInput = document.getElementById("workshopSearch");
  const chipsContainer = document.getElementById("workshopCategoryChips");
  const selectEl = document.getElementById("wsSelect");
  const form = document.getElementById("workshopRegForm");
  if (!listContainer || !form) return;

  let activeCategory = "All";
  let searchQuery = "";

  // Populate workshop select options
  if (selectEl) {
    selectEl.innerHTML = CAMPUS_DATA.workshops
      .map((ws) => `<option value="${ws.id}">${escapeHTML(ws.title)} (${escapeHTML(ws.date)})</option>`)
      .join("");
  }

  // Pre-fill user details if signed in
  const prefillUser = () => {
    const user = getCurrentUser();
    if (user) {
      document.getElementById("wsName").value = user.name;
      document.getElementById("wsEmail").value = user.email;
      document.getElementById("wsStudentId").value = user.studentId;
    }
  };
  prefillUser();

  const render = () => {
    const enrolled = getStudentWorkshops().map((w) => w.workshopId);
    const filtered = CAMPUS_DATA.workshops.filter((ws) => {
      const matchesCat = activeCategory === "All" || ws.category === activeCategory;
      const matchesSearch =
        ws.title.toLowerCase().includes(searchQuery) ||
        ws.description.toLowerCase().includes(searchQuery) ||
        ws.instructor.toLowerCase().includes(searchQuery);
      return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
      listContainer.innerHTML = `
        <div class="empty-state">
          <h3>No matching workshops</h3>
          <p>Try another topic filter or search query.</p>
        </div>
      `;
      return;
    }

    listContainer.innerHTML = filtered
      .map((ws) => {
        const isEnrolled = enrolled.includes(ws.id);
        return `
          <article class="card">
            <div class="card-body">
              <div class="card-meta">
                <span class="badge badge-blue">${escapeHTML(ws.category)}</span>
                <span class="badge badge-purple">${escapeHTML(ws.level)}</span>
              </div>
              <h3 class="card-title">${escapeHTML(ws.title)}</h3>
              <p class="card-text">${escapeHTML(ws.description)}</p>
              <ul class="card-details-list">
                <li><strong>Date &amp; Time:</strong> ${escapeHTML(ws.date)} • ${escapeHTML(ws.time)}</li>
                <li><strong>Instructor:</strong> ${escapeHTML(ws.instructor)}</li>
                <li><strong>Venue:</strong> ${escapeHTML(ws.venue)} (${Math.max(0, ws.seatsLeft - (isEnrolled ? 1 : 0))} seats left)</li>
              </ul>
              <div class="card-actions">
                <button type="button" class="btn ${isEnrolled ? "btn-registered" : "btn-primary"} btn-sm js-select-workshop" data-id="${ws.id}">
                  ${isEnrolled ? "✓ Seat Reserved" : "Select & Register →"}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    listContainer.querySelectorAll(".js-select-workshop").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (selectEl) {
          selectEl.value = btn.dataset.id;
          selectEl.focus();
          document.getElementById("workshopFormPanel").scrollIntoView({ behavior: "smooth", block: "nearest" });
          showToast("Workshop selected in the registration form!", "success");
        }
      });
    });
  };

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      render();
    });
  }

  if (chipsContainer) {
    chipsContainer.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      chipsContainer.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category;
      render();
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const workshopId = selectEl.value;
    const name = document.getElementById("wsName").value.trim();
    const email = document.getElementById("wsEmail").value.trim();
    const studentId = document.getElementById("wsStudentId").value.trim();
    const experience = document.getElementById("wsLevel").value;
    const notes = document.getElementById("wsNotes").value.trim();

    if (!name || !email || !studentId) {
      showToast("Please complete all required registration fields.", "warning");
      return;
    }

    const ws = CAMPUS_DATA.workshops.find((item) => item.id === workshopId);
    const result = saveWorkshopRegistration({
      workshopId,
      workshopTitle: ws ? ws.title : workshopId,
      date: ws ? ws.date : "",
      venue: ws ? ws.venue : "",
      name,
      email,
      studentId,
      experience,
      notes
    });

    const statusBox = document.getElementById("wsSuccessMsg");
    if (statusBox) {
      statusBox.style.display = "none";
      statusBox.textContent = "";
    }

    if (!result.ok) {
      showToast(result.message, "warning");
      return;
    }

    if (statusBox) {
      statusBox.style.display = "block";
      statusBox.textContent = `Confirmed! ${name}, your seat for "${ws.title}" is reserved.`;
    }
    showToast(`Registered for ${ws.title}!`, "success");
    document.getElementById("wsNotes").value = "";
    render();
  });

  render();
  document.addEventListener("campus:authChanged", () => {
    prefillUser();
    render();
  });
}

/* ==========================================================================
   5. Clubs Page
   ========================================================================== */
function initClubsPage() {
  const grid = document.getElementById("clubsGrid");
  const searchInput = document.getElementById("clubSearch");
  const chipsContainer = document.getElementById("clubCategoryChips");
  if (!grid) return;

  let activeCategory = "All";
  let searchQuery = "";

  const render = () => {
    const joinedIds = getStudentClubIds();
    const filtered = CAMPUS_DATA.clubs.filter((club) => {
      const matchesCat = activeCategory === "All" || club.category === activeCategory;
      const matchesSearch =
        club.name.toLowerCase().includes(searchQuery) ||
        club.description.toLowerCase().includes(searchQuery) ||
        club.lead.toLowerCase().includes(searchQuery);
      return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1 / -1;">
          <h3>No clubs match your filter</h3>
          <p>Try searching a different keyword or select "All".</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((club) => {
        const isJoined = joinedIds.includes(club.id);
        return `
          <article class="card">
            <div class="card-body">
              <div class="card-meta">
                <span class="badge badge-purple">${escapeHTML(club.category)}</span>
                <span>${club.members + (isJoined ? 1 : 0)} Members</span>
              </div>
              <h3 class="card-title">${escapeHTML(club.name)}</h3>
              <p class="card-text">${escapeHTML(club.description)}</p>
              <ul class="card-details-list">
                <li><strong>Meets:</strong> ${escapeHTML(club.schedule)}</li>
                <li><strong>Room:</strong> ${escapeHTML(club.location)}</li>
                <li><strong>President:</strong> ${escapeHTML(club.lead)}</li>
              </ul>
              <div class="card-actions">
                <button type="button" class="btn ${isJoined ? "btn-registered" : "btn-primary"} btn-sm js-join-club" data-id="${club.id}">
                  ${isJoined ? "✓ Member" : "Join Club"}
                </button>
                <button type="button" class="btn btn-outline-purple btn-sm js-club-info" data-id="${club.id}">
                  Club Info
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll(".js-join-club").forEach((btn) => {
      btn.addEventListener("click", () => {
        const club = CAMPUS_DATA.clubs.find((c) => c.id === btn.dataset.id);
        const res = toggleClubMembership(btn.dataset.id);
        if (res.needsAuth) {
          promptLoginModal(`join "${club.name}"`);
          return;
        }
        showToast(
          res.joined ? `Welcome to ${club.name}!` : `Left ${club.name}.`,
          res.joined ? "success" : "warning"
        );
        render();
      });
    });

    grid.querySelectorAll(".js-club-info").forEach((btn) => {
      btn.addEventListener("click", () => {
        const club = CAMPUS_DATA.clubs.find((c) => c.id === btn.dataset.id);
        if (!club) return;
        openModal(
          club.name,
          `
            <p style="margin-bottom:0.75rem;"><span class="badge badge-purple">${escapeHTML(club.category)}</span></p>
            <p style="color:var(--text-muted);margin-bottom:1rem;">${escapeHTML(club.description)}</p>
            <ul class="card-details-list">
              <li><strong>Weekly Schedule:</strong> ${escapeHTML(club.schedule)}</li>
              <li><strong>Meeting Location:</strong> ${escapeHTML(club.location)}</li>
              <li><strong>Club President:</strong> ${escapeHTML(club.lead)}</li>
              <li><strong>Active Members:</strong> ${club.members}</li>
            </ul>
          `
        );
      });
    });
  };

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      render();
    });
  }

  if (chipsContainer) {
    chipsContainer.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      chipsContainer.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category;
      render();
    });
  }

  render();
  document.addEventListener("campus:authChanged", render);
}

/* ==========================================================================
   6. Announcements Page
   ========================================================================== */
function initAnnouncementsPage() {
  const container = document.getElementById("announcementsList");
  const searchInput = document.getElementById("announcementSearch");
  const chipsContainer = document.getElementById("announcementCategoryChips");
  if (!container) return;

  let activeCategory = "All";
  let searchQuery = "";

  const render = () => {
    const filtered = CAMPUS_DATA.announcements.filter((item) => {
      const matchesCat = activeCategory === "All" || item.category === activeCategory;
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery) ||
        item.content.toLowerCase().includes(searchQuery) ||
        item.postedBy.toLowerCase().includes(searchQuery);
      return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No announcements found</h3>
          <p>Try another keyword or category.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(createAnnouncementCardHTML).join("");
    attachAnnouncementListeners(container);
  };

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      render();
    });
  }

  if (chipsContainer) {
    chipsContainer.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      chipsContainer.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category;
      render();
    });
  }

  render();
}

function createAnnouncementCardHTML(item) {
  const priorityClass =
    item.priority === "Urgent"
      ? "priority-urgent"
      : item.priority === "Important"
      ? "priority-important"
      : "";
  const badgeClass =
    item.priority === "Urgent"
      ? "badge-urgent"
      : item.priority === "Important"
      ? "badge-important"
      : "badge-blue";

  return `
    <article class="announcement-card ${priorityClass}">
      <div style="flex:1 1 420px;">
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;margin-bottom:0.5rem;">
          <span class="badge ${badgeClass}">${escapeHTML(item.priority)}</span>
          <span class="badge badge-purple">${escapeHTML(item.category)}</span>
          <span style="font-size:0.84rem;color:var(--text-light);">${escapeHTML(item.date)} • ${escapeHTML(item.postedBy)}</span>
        </div>
        <h3 style="font-size:1.12rem;font-weight:700;margin-bottom:0.35rem;">${escapeHTML(item.title)}</h3>
        <p style="color:var(--text-muted);font-size:0.95rem;">${escapeHTML(item.content)}</p>
      </div>
      <button type="button" class="btn btn-secondary btn-sm js-read-notice" data-id="${item.id}">
        Read Notice
      </button>
    </article>
  `;
}

function attachAnnouncementListeners(container) {
  container.querySelectorAll(".js-read-notice").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = CAMPUS_DATA.announcements.find((a) => a.id === btn.dataset.id);
      if (!item) return;
      openModal(
        item.title,
        `
          <p style="margin-bottom:0.75rem;">
            <span class="badge badge-purple">${escapeHTML(item.category)}</span>
            <span class="badge badge-blue">${escapeHTML(item.date)}</span>
          </p>
          <p style="font-size:0.9rem;color:var(--text-light);margin-bottom:1rem;">Posted by: <strong>${escapeHTML(item.postedBy)}</strong></p>
          <p style="color:var(--text-main);line-height:1.7;">${escapeHTML(item.content)}</p>
        `
      );
    });
  });
}

/* ==========================================================================
   7. Login & Registration Pages
   ========================================================================== */
function initLoginPage() {
  const form = document.getElementById("loginForm");
  const errorBox = document.getElementById("loginError");
  const demoBtn = document.getElementById("demoLoginBtn");

  if (getCurrentUser()) {
    window.location.href = "dashboard.html";
    return;
  }

  if (form) {
    form.addEventListener("input", () => {
      errorBox.textContent = "";
      errorBox.classList.remove("visible");
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      errorBox.textContent = "";
      errorBox.classList.remove("visible");

      const email = document.getElementById("loginEmail").value;
      const password = document.getElementById("loginPassword").value;
      const res = loginStudent(email, password);

      if (!res.ok) {
        errorBox.textContent = res.message;
        errorBox.classList.add("visible");
        return;
      }

      showToast(`Welcome back, ${res.user.name}!`, "success");
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 450);
    });
  }

  if (demoBtn) {
    demoBtn.addEventListener("click", () => {
      const res = loginDemoStudent();
      showToast(`Signed in as ${res.user.name}!`, "success");
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 450);
    });
  }
}

function initRegisterPage() {
  const form = document.getElementById("registerForm");
  const errorBox = document.getElementById("registerError");

  if (getCurrentUser()) {
    window.location.href = "dashboard.html";
    return;
  }

  if (form) {
    form.addEventListener("input", () => {
      errorBox.textContent = "";
      errorBox.classList.remove("visible");
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      errorBox.textContent = "";
      errorBox.classList.remove("visible");

      const name = document.getElementById("regName").value.trim();
      const email = document.getElementById("regEmail").value.trim();
      const studentId = document.getElementById("regStudentId").value.trim();
      const department = document.getElementById("regDepartment").value;
      const year = document.getElementById("regYear").value;
      const password = document.getElementById("regPassword").value;
      const confirm = document.getElementById("regConfirm").value;

      if (!name || !email || !studentId) {
        errorBox.textContent = "Please enter a valid name, college email, and student ID.";
        errorBox.classList.add("visible");
        return;
      }
      if (password.length < 6) {
        errorBox.textContent = "Password must be at least 6 characters long.";
        errorBox.classList.add("visible");
        return;
      }
      if (password !== confirm) {
        errorBox.textContent = "Passwords do not match.";
        errorBox.classList.add("visible");
        return;
      }

      const res = registerStudent({ name, email, studentId, department, year, password });
      if (!res.ok) {
        errorBox.textContent = res.message;
        errorBox.classList.add("visible");
        return;
      }

      showToast(`Account created! Welcome to CampusConnect, ${res.user.name}.`, "success");
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 500);
    });
  }
}

/* ==========================================================================
   8. Student Dashboard Page
   ========================================================================== */
function initDashboardPage() {
  const root = document.getElementById("dashboardRoot");
  if (!root) return;

  const renderDashboard = () => {
    const user = getCurrentUser();
    if (!user) {
      root.innerHTML = `
        <div class="empty-state" style="max-width:560px;margin:2rem auto;">
          <h2>Please Sign In to View Your Dashboard</h2>
          <p style="margin:0.75rem 0 1.35rem;">
            Your student dashboard tracks registered campus events, workshop seats, and club memberships.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;justify-content:center;">
            <a href="login.html" class="btn btn-primary">Student Login</a>
            <a href="register.html" class="btn btn-secondary">Register New Account</a>
            <button type="button" id="dashDemoLogin" class="btn btn-outline-purple">1-Click Demo Login</button>
          </div>
        </div>
      `;
      const btn = document.getElementById("dashDemoLogin");
      if (btn) {
        btn.addEventListener("click", () => {
          loginDemoStudent();
          renderNavAuthActions();
          renderDashboard();
          showToast("Signed in as Alex Rivera!", "success");
        });
      }
      return;
    }

    const registeredEventIds = getStudentEventIds();
    const registeredEvents = CAMPUS_DATA.events.filter((e) => registeredEventIds.includes(e.id));
    const enrolledWorkshops = getStudentWorkshops();
    const joinedClubIds = getStudentClubIds();
    const joinedClubs = CAMPUS_DATA.clubs.filter((c) => joinedClubIds.includes(c.id));

    root.innerHTML = `
      <div class="dashboard-header-card">
        <div>
          <span class="badge" style="background:rgba(255,255,255,0.2);color:#fff;margin-bottom:0.6rem;">
            Student ID: ${escapeHTML(user.studentId)}
          </span>
          <h1 style="font-size:clamp(1.6rem,3vw,2.2rem);font-weight:800;">Welcome, ${escapeHTML(user.name)}</h1>
          <p style="opacity:0.92;">${escapeHTML(user.department)} • ${escapeHTML(user.year)} • ${escapeHTML(user.email)}</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
          <a href="events.html" class="btn btn-secondary btn-sm">Browse Events</a>
          <a href="workshops.html" class="btn btn-secondary btn-sm">Book Workshop</a>
        </div>
      </div>

      <div class="dashboard-stats">
        <div class="dash-stat-card">
          <div class="dash-stat-num">${registeredEvents.length}</div>
          <div style="font-weight:600;">Registered Events</div>
        </div>
        <div class="dash-stat-card">
          <div class="dash-stat-num">${enrolledWorkshops.length}</div>
          <div style="font-weight:600;">Workshops Booked</div>
        </div>
        <div class="dash-stat-card">
          <div class="dash-stat-num">${joinedClubs.length}</div>
          <div style="font-weight:600;">Clubs Joined</div>
        </div>
      </div>

      <!-- Registered Events Section -->
      <section class="dashboard-section">
        <div class="section-header">
          <div>
            <h2 class="section-title" style="font-size:1.5rem;">My Registered Events</h2>
            <p class="section-subtitle">Manage your upcoming campus event passes.</p>
          </div>
          <a href="events.html" class="btn btn-outline-purple btn-sm">+ Explore More Events</a>
        </div>
        ${
          registeredEvents.length === 0
            ? `<div class="empty-state">
                <h3>No registered events yet</h3>
                <p style="margin-bottom:1rem;">Head over to the Events page to reserve your spot.</p>
                <a href="events.html" class="btn btn-primary btn-sm">Explore Events</a>
               </div>`
            : `<div class="card-grid">
                ${registeredEvents
                  .map(
                    (evt) => `
                  <article class="card">
                    <div class="card-media">
                      <img src="${evt.image}" alt="${escapeHTML(evt.title)}" />
                      <span class="card-date-pill">${escapeHTML(evt.date)}</span>
                    </div>
                    <div class="card-body">
                      <div class="card-meta">
                        <span class="badge badge-success">✓ Confirmed</span>
                        <span class="badge badge-purple">${escapeHTML(evt.category)}</span>
                      </div>
                      <h3 class="card-title">${escapeHTML(evt.title)}</h3>
                      <ul class="card-details-list">
                        <li><strong>Time:</strong> ${escapeHTML(evt.time)}</li>
                        <li><strong>Venue:</strong> ${escapeHTML(evt.venue)}</li>
                      </ul>
                      <div class="card-actions">
                        <button type="button" class="btn btn-danger-soft btn-sm js-dash-cancel-event" data-id="${evt.id}">
                          Cancel Registration
                        </button>
                      </div>
                    </div>
                  </article>
                `
                  )
                  .join("")}
               </div>`
        }
      </section>

      <!-- Workshops Section -->
      <section class="dashboard-section">
        <div class="section-header">
          <div>
            <h2 class="section-title" style="font-size:1.5rem;">My Workshop Registrations</h2>
            <p class="section-subtitle">Hands-on skill sessions you signed up for.</p>
          </div>
          <a href="workshops.html" class="btn btn-outline-purple btn-sm">+ Register Workshop</a>
        </div>
        ${
          enrolledWorkshops.length === 0
            ? `<div class="empty-state">
                <h3>No workshops booked yet</h3>
                <p style="margin-bottom:1rem;">Fill out a workshop registration form to reserve your seat.</p>
                <a href="workshops.html" class="btn btn-primary btn-sm">Browse Workshops</a>
               </div>`
            : `<div class="card-grid-2">
                ${enrolledWorkshops
                  .map(
                    (ws) => `
                  <article class="card">
                    <div class="card-body">
                      <div class="card-meta">
                        <span class="badge badge-success">Seat Reserved</span>
                        <span>${escapeHTML(ws.registeredAt || "")}</span>
                      </div>
                      <h3 class="card-title">${escapeHTML(ws.workshopTitle)}</h3>
                      <ul class="card-details-list">
                        <li><strong>Date:</strong> ${escapeHTML(ws.date)}</li>
                        <li><strong>Venue:</strong> ${escapeHTML(ws.venue)}</li>
                        <li><strong>Level:</strong> ${escapeHTML(ws.experience)}</li>
                      </ul>
                      <div class="card-actions">
                        <button type="button" class="btn btn-danger-soft btn-sm js-dash-cancel-ws" data-id="${ws.workshopId}">
                          Drop Workshop
                        </button>
                      </div>
                    </div>
                  </article>
                `
                  )
                  .join("")}
               </div>`
        }
      </section>

      <!-- Clubs Section -->
      <section class="dashboard-section">
        <div class="section-header">
          <div>
            <h2 class="section-title" style="font-size:1.5rem;">My Joined Clubs</h2>
            <p class="section-subtitle">Student communities you belong to.</p>
          </div>
          <a href="clubs.html" class="btn btn-outline-purple btn-sm">+ Discover Clubs</a>
        </div>
        ${
          joinedClubs.length === 0
            ? `<div class="empty-state">
                <h3>You haven't joined any clubs yet</h3>
                <p style="margin-bottom:1rem;">Connect with student organizations that match your interests.</p>
                <a href="clubs.html" class="btn btn-primary btn-sm">Browse Clubs</a>
               </div>`
            : `<div class="card-grid">
                ${joinedClubs
                  .map(
                    (club) => `
                  <article class="card">
                    <div class="card-body">
                      <div class="card-meta">
                        <span class="badge badge-purple">${escapeHTML(club.category)}</span>
                        <span class="badge badge-success">Member</span>
                      </div>
                      <h3 class="card-title">${escapeHTML(club.name)}</h3>
                      <ul class="card-details-list">
                        <li><strong>Meets:</strong> ${escapeHTML(club.schedule)}</li>
                        <li><strong>Location:</strong> ${escapeHTML(club.location)}</li>
                      </ul>
                      <div class="card-actions">
                        <button type="button" class="btn btn-danger-soft btn-sm js-dash-leave-club" data-id="${club.id}">
                          Leave Club
                        </button>
                      </div>
                    </div>
                  </article>
                `
                  )
                  .join("")}
               </div>`
        }
      </section>
    `;

    root.querySelectorAll(".js-dash-cancel-event").forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleEventRegistration(btn.dataset.id);
        showToast("Event registration cancelled.", "warning");
        renderDashboard();
      });
    });

    root.querySelectorAll(".js-dash-cancel-ws").forEach((btn) => {
      btn.addEventListener("click", () => {
        removeWorkshopRegistration(btn.dataset.id);
        showToast("Workshop seat released.", "warning");
        renderDashboard();
      });
    });

    root.querySelectorAll(".js-dash-leave-club").forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleClubMembership(btn.dataset.id);
        showToast("Left the club.", "warning");
        renderDashboard();
      });
    });
  };

  renderDashboard();
}
