
const API_URL = "http://localhost:5000/api/items";

// Get all items from MongoDB
async function loadItems() {
    const itemsList = document.getElementById("itemsList");

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load items");
        }

        const items = await response.json();

        const params = new URLSearchParams(window.location.search);
const selectedType = params.get("type");

const filteredItems = selectedType
    ? items.filter(item => item.type === selectedType)
    : items;

        itemsList.innerHTML = "";

        if (filteredItems.length === 0) {
            itemsList.innerHTML = "<p>No items available.</p>";
            return;
        }

        filteredItems.forEach(item => {
            const div = document.createElement("div");
            div.className = "item";

            const title = document.createElement("h3");
            title.textContent = item.title;

            const description = document.createElement("p");
            description.textContent = item.description;

            const type = document.createElement("p");
            type.textContent = "Type: " + item.type;

            const location = document.createElement("p");
            location.textContent = "Location: " + item.location;

            const status = document.createElement("p");
            status.textContent = "Status: " + item.status;

            div.append(title, description, type, location, status);
            itemsList.appendChild(div);
        });

    } catch (error) {
        itemsList.textContent = "Error loading items: " + error.message;
    }
}

// Submit new lost or found item
document.getElementById("itemForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const message = document.getElementById("message");

    const itemData = {
        title: document.getElementById("title").value,
        description: document.getElementById("description").value,
        category: document.getElementById("category").value,
        type: document.getElementById("type").value,
        location: document.getElementById("location").value,
        date: document.getElementById("date").value,
        contactName: document.getElementById("contactName").value,
        contactEmail: document.getElementById("contactEmail").value
    };

    try {
        message.textContent = "Submitting...";

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(itemData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Submission failed");
        }

        message.textContent = "Item submitted successfully!";

        document.getElementById("itemForm").reset();

        await loadItems();

    } catch (error) {
        message.textContent = "Error: " + error.message;
    }
});

// Load existing items when page opens
loadItems();
