
const API = "http://localhost:5000/api";

let items = [
    { _id: "1", name: "Black Laptop", type: "lost", category: "Electronics", location: "Library", date: "2026-11-25", description: "Black laptop with a sticker.", image: "", status: "active" },
    { _id: "2", name: "Blue Water Bottle", type: "found", category: "Others", location: "Cafeteria", date: "2026-11-24", description: "Blue bottle found near tables.", image: "", status: "active" },
    { _id: "3", name: "Mathematics Book", type: "lost", category: "Books", location: "Block A", date: "2026-11-23", description: "First year mathematics textbook.", image: "", status: "active" },
    { _id: "4", name: "Student ID Card", type: "found", category: "Documents", location: "Main Entrance", date: "2026-11-22", description: "Student ID card found.", image: "", status: "active" },
    { _id: "5", name: "Wireless Earbuds", type: "lost", category: "Electronics", location: "Computer Lab", date: "2026-11-21", description: "White wireless earbuds.", image: "", status: "active" },
    { _id: "6", name: "Black Wallet", type: "found", category: "Accessories", location: "Sports Ground", date: "2026-11-20", description: "Black wallet found near the ground.", image: "", status: "active" },
    { _id: "7", name: "College Notebook", type: "lost", category: "Books", location: "Block B", date: "2026-11-19", description: "Notebook with class notes.", image: "", status: "active" },
    { _id: "8", name: "Silver Watch", type: "found", category: "Accessories", location: "Library", date: "2026-11-18", description: "Silver wristwatch.", image: "", status: "active" },
    { _id: "9", name: "USB Drive", type: "lost", category: "Electronics", location: "Computer Lab", date: "2026-11-17", description: "Small USB flash drive.", image: "", status: "active" },
    { _id: "10", name: "House Keys", type: "found", category: "Others", location: "Parking Area", date: "2026-11-16", description: "Set of keys found.", image: "", status: "active" }
];

let claims = [];
let currentUser = null;
let useBackend = false;

const getToken = () => localStorage.getItem("campusToken");

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const page = document.getElementById(pageId);
    if (!page) return;

    page.classList.add("active");

    if (pageId === "dashboard") renderDashboard();
    if (pageId === "admin") renderAdmin();

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateNavigation() {
    const nav = document.getElementById("navButtons");

    if (currentUser) {
        nav.innerHTML = `
            <span>${escapeHTML(currentUser.name)}</span>
            <button class="btn-outline" onclick="logout()">Logout</button>
        `;
    } else {
        nav.innerHTML = `
            <button class="btn-outline" onclick="showPage('login')">Login</button>
            <button class="btn-primary" onclick="showPage('register')">Sign Up</button>
        `;
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function itemCard(item) {
    const emoji = {
        Electronics: "📱",
        Books: "📚",
        Accessories: "🎒",
        Documents: "📄",
        Others: "🔑"
    };

    const image = item.image
        ? `<img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" onerror="this.parentElement.textContent='📦'">`
        : (emoji[item.category] || "📦");

    return `
        <article class="item-card">
            <div class="item-image">${image}</div>
            <div class="item-info">
                <span class="item-badge ${item.type === "found" ? "found" : ""}">
                    ${item.type.toUpperCase()}
                </span>
                <h3>${escapeHTML(item.name)}</h3>
                <p>📍 ${escapeHTML(item.location)}</p>
                <p>📂 ${escapeHTML(item.category)}</p>
                <p>📅 ${escapeHTML(item.date)}</p>
                <p>${escapeHTML(item.description)}</p>
                <button class="btn-primary claim-btn"
                    onclick="submitClaim('${escapeHTML(item._id)}')">
                    Claim / View
                </button>
            </div>
        </article>
    `;
}

function renderItems(type) {
    const search = document.getElementById(type + "Search").value.toLowerCase();
    const category = document.getElementById(type + "Category").value;

    const filtered = items.filter(item =>
        item.type === type &&
        item.status === "active" &&
        (item.name.toLowerCase().includes(search) ||
         item.description.toLowerCase().includes(search)) &&
        (!category || item.category === category)
    );

    document.getElementById(type + "Items").innerHTML =
        filtered.length
            ? filtered.map(itemCard).join("")
            : '<p class="empty">No items found.</p>';
}

function renderHome() {
    document.getElementById("homeItems").innerHTML =
        items.slice(0, 6).map(itemCard).join("");

    document.getElementById("totalItems").textContent = items.length;
    document.getElementById("lostCount").textContent =
        items.filter(i => i.type === "lost").length;
    document.getElementById("foundCount").textContent =
        items.filter(i => i.type === "found").length;
    document.getElementById("recoveredCount").textContent =
        items.filter(i => i.status === "recovered").length;

    renderItems("lost");
    renderItems("found");
}

async function apiRequest(path, options = {}) {
    const headers = { ...options.headers };

    if (options.body && !(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    if (getToken()) {
        headers.Authorization = `Bearer ${getToken()}`;
    }

    const response = await fetch(API + path, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}

async function loadBackendItems() {
    try {
        const data = await apiRequest("/items");
        items = data.items;
        useBackend = true;
        renderHome();
    } catch (error) {
        console.warn("Backend unavailable. Showing sample data:", error.message);
    }
}

document.getElementById("reportForm").addEventListener("submit", async event => {
    event.preventDefault();

    if (!currentUser) {
        alert("Please login before reporting an item.");
        showPage("login");
        return;
    }

    const item = {
        type: document.getElementById("reportType").value,
        name: document.getElementById("itemName").value.trim(),
        category: document.getElementById("itemCategory").value,
        description: document.getElementById("itemDescription").value.trim(),
        location: document.getElementById("itemLocation").value.trim(),
        date: document.getElementById("itemDate").value,
        image: document.getElementById("itemImage").value.trim()
    };

    try {
        if (useBackend) {
            await apiRequest("/items", {
                method: "POST",
                body: JSON.stringify(item)
            });
            await loadBackendItems();
        } else {
            item._id = String(Date.now());
            item.status = "active";
            item.user = currentUser.id;
            items.unshift(item);
            renderHome();
        }

        document.getElementById("reportMessage").textContent =
            "Report submitted successfully!";

        event.target.reset();
    } catch (error) {
        document.getElementById("reportMessage").textContent = error.message;
    }
});

document.getElementById("registerForm").addEventListener("submit", async event => {
    event.preventDefault();

    const user = {
        name: document.getElementById("registerName").value.trim(),
        email: document.getElementById("registerEmail").value.trim(),
        password: document.getElementById("registerPassword").value
    };

    try {
        const data = await apiRequest("/auth/register", {
            method: "POST",
            body: JSON.stringify(user)
        });

        localStorage.setItem("campusToken", data.token);
        currentUser = data.user;
        updateNavigation();
        document.getElementById("registerMessage").textContent = "Registration successful!";
        showPage("dashboard");
    } catch (error) {
        document.getElementById("registerMessage").textContent = error.message;
    }
});

document.getElementById("loginForm").addEventListener("submit", async event => {
    event.preventDefault();

    const user = {
        email: document.getElementById("loginEmail").value.trim(),
        password: document.getElementById("loginPassword").value
    };

    try {
        const data = await apiRequest("/auth/login", {
            method: "POST",
            body: JSON.stringify(user)
        });

        localStorage.setItem("campusToken", data.token);
        currentUser = data.user;
        updateNavigation();
        document.getElementById("loginMessage").textContent = "Login successful!";
        await loadBackendItems();
        showPage("dashboard");
    } catch (error) {
        document.getElementById("loginMessage").textContent = error.message;
    }
});

async function submitClaim(itemId) {
    if (!currentUser) {
        alert("Please login first to submit a claim.");
        showPage("login");
        return;
    }

    const item = items.find(i => i._id === itemId);
    if (!item) return;

    if (item.type === "lost") {
        alert("This is a lost-item report. A found item is needed to submit an ownership claim.");
        return;
    }

    const message = prompt("Describe a detail that helps verify you own this item:");
    if (!message || !message.trim()) return;

    try {
        if (useBackend) {
            await apiRequest("/claims", {
                method: "POST",
                body: JSON.stringify({ itemId, message: message.trim() })
            });
        } else {
            claims.push({
                _id: String(Date.now()),
                itemId,
                userId: currentUser.id,
                message: message.trim(),
                status: "pending"
            });
        }

        alert("Claim submitted successfully.");
        renderDashboard();
    } catch (error) {
        alert(error.message);
    }
}

async function renderDashboard() {
    if (!currentUser) {
        showPage("login");
        return;
    }

    document.getElementById("welcomeUser").textContent =
        "Welcome, " + currentUser.name;
    document.getElementById("userEmail").textContent = currentUser.email;

    try {
        if (useBackend) {
            const data = await apiRequest("/items/mine");
            const myItems = data.items;
            document.getElementById("myItems").innerHTML =
                myItems.length ? myItems.map(itemCard).join("") :
                '<p class="empty">No reports yet.</p>';

            const claimData = await apiRequest("/claims/mine");
            claims = claimData.claims;
        } else {
            const myItems = items.filter(i => i.user === currentUser.id);
            document.getElementById("myItems").innerHTML =
                myItems.length ? myItems.map(itemCard).join("") :
                '<p class="empty">No reports yet.</p>';
        }

        const myClaims = useBackend ? claims : claims.filter(c => c.userId === currentUser.id);

        document.getElementById("myClaims").innerHTML =
            myClaims.length
                ? myClaims.map(c => `
                    <div class="claim-card">
                        <strong>Claim Status: ${escapeHTML(c.status)}</strong>
                        <p>${escapeHTML(c.message)}</p>
                    </div>
                `).join("")
                : '<p class="empty">No claims submitted.</p>';
    } catch (error) {
        document.getElementById("myItems").innerHTML =
            `<p class="empty">${escapeHTML(error.message)}</p>`;
    }
}

async function renderAdmin() {
    if (!currentUser || currentUser.role !== "admin") {
        alert("Admin access required.");
        showPage("home");
        return;
    }

    try {
        const data = await apiRequest("/claims");
        claims = data.claims;
        document.getElementById("adminItems").textContent = items.length;
        document.getElementById("adminClaims").textContent = claims.length;
        document.getElementById("adminUsers").textContent = data.userCount ?? "-";

        document.getElementById("adminClaimsList").innerHTML =
            claims.length ? claims.map(c => `
                <div class="claim-card">
                    <strong>${escapeHTML(c.user?.name || "Student")}</strong>
                    <p>${escapeHTML(c.message)}</p>
                    <p>Status: ${escapeHTML(c.status)}</p>
                    ${c.status === "pending" ? `
                        <button class="btn-primary"
                            onclick="updateClaim('${escapeHTML(c._id)}','approved')">Approve</button>
                        <button class="btn-outline"
                            onclick="updateClaim('${escapeHTML(c._id)}','rejected')">Reject</button>
                    ` : ""}
                </div>
            `).join("") : '<p class="empty">No claims available.</p>';
    } catch (error) {
        alert(error.message);
    }
}

async function updateClaim(id, status) {
    try {
        await apiRequest("/claims/" + id, {
            method: "PATCH",
            body: JSON.stringify({ status })
        });
        renderAdmin();
    } catch (error) {
        alert(error.message);
    }
}

async function logout() {
    localStorage.removeItem("campusToken");
    currentUser = null;
    useBackend = false;
    updateNavigation();
    showPage("home");
}

async function restoreSession() {
    if (!getToken()) return;

    try {
        const data = await apiRequest("/auth/me");
        currentUser = data.user;
        useBackend = true;
        updateNavigation();
        await loadBackendItems();
    } catch (error) {
        localStorage.removeItem("campusToken");
    }
}

renderHome();
updateNavigation();
restoreSession();
