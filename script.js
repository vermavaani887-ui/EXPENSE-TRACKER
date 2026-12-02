
const form = document.getElementById("transactionForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const transactionList = document.getElementById("transactions");
const error = document.getElementById("error");

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

let editId = null;

// Set today's date by default
dateInput.value = new Date().toISOString().split("T")[0];

// Save data
function saveData() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Format currency
function formatMoney(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Update summary cards
function updateSummary() {
    const income = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const expense = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const balance = income - expense;

    document.getElementById("income").textContent =
        formatMoney(income);

    document.getElementById("expense").textContent =
        formatMoney(expense);

    document.getElementById("balance").textContent =
        formatMoney(balance);
}

// Display transactions
function displayTransactions() {
    transactionList.innerHTML = "";

    const search = document.getElementById("search")
        .value.toLowerCase();

    const filter = document.getElementById("filterCategory").value;

    const filtered = transactions.filter(t => {
        const matchesSearch =
            t.title.toLowerCase().includes(search);

        const matchesCategory =
            filter === "all" || t.category === filter;

        return matchesSearch && matchesCategory;
    });

    if (filtered.length === 0) {
        transactionList.innerHTML =
            '<div class="empty">No transactions found. Add your first transaction! 💜</div>';
    }

    filtered.slice().reverse().forEach(t => {
        const item = document.createElement("div");
        item.className = "transaction";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const heading = document.createElement("h3");
        heading.textContent = t.title;

        const details = document.createElement("p");
        details.textContent =
            `${t.category} • ${t.date} • ${t.type}`;

        info.append(heading, details);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const price = document.createElement("h3");
        price.className =
            t.type === "income" ? "positive" : "negative";

        price.textContent =
            (t.type === "income" ? "+ " : "- ") +
            formatMoney(t.amount);

        const actions = document.createElement("div");
        actions.className = "actions";

        const editBtn = document.createElement("button");
        editBtn.textContent = "✏️";
        editBtn.title = "Edit";
        editBtn.addEventListener("click", () => editTransaction(t.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "🗑️";
        deleteBtn.title = "Delete";
        deleteBtn.addEventListener("click", () => deleteTransaction(t.id));

        actions.append(editBtn, deleteBtn);
        right.append(price, actions);

        item.append(info, right);
        transactionList.appendChild(item);
    });

    updateSummary();
}

// Add or update transaction
form.addEventListener("submit", function(e) {
    e.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);

    if (!title || !Number.isFinite(amount) || amount <= 0) {
        error.textContent = "Please enter a valid title and amount!";
        return;
    }

    if (!dateInput.value) {
        error.textContent = "Please select a date!";
        return;
    }

    const transaction = {
        id: editId || Date.now(),
        title: title,
        amount: amount,
        type: typeInput.value,
        category: categoryInput.value,
        date: dateInput.value
    };

    if (editId !== null) {
        transactions = transactions.map(t =>
            t.id === editId ? transaction : t
        );
    } else {
        transactions.push(transaction);
    }

    saveData();
    form.reset();

    editId = null;
    dateInput.value = new Date().toISOString().split("T")[0];

    document.getElementById("submitBtn").textContent =
        "Add Transaction";

    document.getElementById("cancelEdit").hidden = true;

    error.textContent = "";
    displayTransactions();
});

// Edit transaction
function editTransaction(id) {
    const t = transactions.find(item => item.id === id);

    if (!t) return;

    editId = id;

    titleInput.value = t.title;
    amountInput.value = t.amount;
    typeInput.value = t.type;
    categoryInput.value = t.category;
    dateInput.value = t.date;

    document.getElementById("submitBtn").textContent =
        "Update Transaction";

    document.getElementById("cancelEdit").hidden = false;

    document.querySelector(".form-card").scrollIntoView({
        behavior: "smooth"
    });
}

// Cancel editing
document.getElementById("cancelEdit").addEventListener("click", () => {
    editId = null;
    form.reset();

    dateInput.value = new Date().toISOString().split("T")[0];

    document.getElementById("submitBtn").textContent =
        "Add Transaction";

    document.getElementById("cancelEdit").hidden = true;
    error.textContent = "";
});

// Delete transaction
function deleteTransaction(id) {
    if (!confirm("Do you want to delete this transaction?")) {
        return;
    }

    transactions = transactions.filter(t => t.id !== id);

    if (editId === id) {
        editId = null;
        form.reset();
        dateInput.value = new Date().toISOString().split("T")[0];
        document.getElementById("submitBtn").textContent =
            "Add Transaction";
        document.getElementById("cancelEdit").hidden = true;
    }

    saveData();
    displayTransactions();
}

// Category filter
document.getElementById("filterCategory")
    .addEventListener("change", displayTransactions);

// Search
document.getElementById("search")
    .addEventListener("input", displayTransactions);

// Dark mode
const themeBtn = document.getElementById("themeBtn");

if (localStorage.getItem("expenseTheme") === "dark") {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀️";
}

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const dark = document.body.classList.contains("dark");

    themeBtn.textContent = dark ? "☀️" : "🌙";

    localStorage.setItem(
        "expenseTheme",
        dark ? "dark" : "light"
    );
});

// Load saved transactions
displayTransactions();
