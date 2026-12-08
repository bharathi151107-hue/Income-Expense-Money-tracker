
// Get HTML elements

const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncomeElement = document.getElementById("totalIncome");
const totalExpenseElement = document.getElementById("totalExpense");
const balanceElement = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");

const filterType = document.getElementById("filterType");
const filterCategory = document.getElementById("filterCategory");

const themeToggle = document.getElementById("themeToggle");
const exportBtn = document.getElementById("exportBtn");


// Get today's date in local time

function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

dateInput.value = getTodayDate();


// Load transactions from Local Storage

let transactions = [];

try {
    const savedTransactions = JSON.parse(
        localStorage.getItem("transactions")
    );

    if (Array.isArray(savedTransactions)) {
        transactions = savedTransactions.filter(transaction => {
            return (
                transaction &&
                typeof transaction.description === "string" &&
                typeof transaction.category === "string" &&
                Number.isFinite(Number(transaction.amount)) &&
                Number(transaction.amount) > 0 &&
                ["income", "expense"].includes(transaction.type) &&
                typeof transaction.date === "string" &&
                typeof transaction.id === "string"
            );
        });
    }
} catch (error) {
    transactions = [];
}


// Format currency

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}


// Save transactions

function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}


// Update summary

function updateSummary() {
    const totalIncome = transactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => {
            return total + Number(transaction.amount);
        }, 0);

    const totalExpense = transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => {
            return total + Number(transaction.amount);
        }, 0);

    const balance = totalIncome - totalExpense;

    totalIncomeElement.textContent = formatCurrency(totalIncome);
    totalExpenseElement.textContent = formatCurrency(totalExpense);
    balanceElement.textContent = formatCurrency(balance);
}


// Display transactions

function displayTransactions() {
    transactionList.innerHTML = "";

    let filteredTransactions = [...transactions];

    const selectedType = filterType.value;
    const selectedCategory = filterCategory.value;

    if (selectedType !== "all") {
        filteredTransactions = filteredTransactions.filter(
            transaction => transaction.type === selectedType
        );
    }

    if (selectedCategory !== "all") {
        filteredTransactions = filteredTransactions.filter(
            transaction => transaction.category === selectedCategory
        );
    }

    if (filteredTransactions.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.className = "empty-message";
        emptyMessage.textContent =
            transactions.length === 0
                ? "No transactions yet. Add your first transaction!"
                : "No transactions match your filters.";

        transactionList.appendChild(emptyMessage);
        return;
    }

    filteredTransactions.sort((a, b) => {
        return b.date.localeCompare(a.date);
    });

    filteredTransactions.forEach(transaction => {
        const li = document.createElement("li");

        li.className = `transaction-item ${transaction.type}`;

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = transaction.description;

        const details = document.createElement("p");
        details.textContent =
            `${transaction.category} | ${transaction.date}`;

        info.appendChild(title);
        info.appendChild(details);

        const amount = document.createElement("span");
        amount.className =
            `transaction-amount ${
                transaction.type === "income"
                    ? "income-text"
                    : "expense-text"
            }`;

        const sign = transaction.type === "income" ? "+" : "-";

        amount.textContent =
            `${sign} ${formatCurrency(Number(transaction.amount))}`;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(transaction.id);
        });

        li.appendChild(info);
        li.appendChild(amount);
        li.appendChild(deleteButton);

        transactionList.appendChild(li);
    });
}


// Add transaction

transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    errorMessage.textContent = "";

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Validate empty fields

    if (!description || !amountInput.value || !type || !category || !date) {
        errorMessage.textContent = "Please fill in all fields.";
        return;
    }

    // Validate positive amount

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent = "Please enter a valid positive amount.";
        return;
    }

    // Validate date without timezone conversion

    const dateParts = date.split("-").map(Number);

    const year = dateParts[0];
    const month = dateParts[1];
    const day = dateParts[2];

    const selectedDate = new Date(year, month - 1, day);

    const isValidDate =
        dateParts.length === 3 &&
        Number.isInteger(year) &&
        Number.isInteger(month) &&
        Number.isInteger(day) &&
        selectedDate.getFullYear() === year &&
        selectedDate.getMonth() === month - 1 &&
        selectedDate.getDate() === day;

    if (!isValidDate) {
        errorMessage.textContent = "Please select a valid date.";
        return;
    }

    // Create transaction object

    const transaction = {
        id: crypto.randomUUID(),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    // Add to array

    transactions.push(transaction);

    // Save and update

    saveTransactions();
    updateSummary();
    displayTransactions();

    // Reset form

    transactionForm.reset();
    dateInput.value = getTodayDate();

    errorMessage.textContent = "";
});


// Delete transaction

function deleteTransaction(id) {
    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    saveTransactions();
    updateSummary();
    displayTransactions();
}


// Filter transactions

filterType.addEventListener("change", displayTransactions);
filterCategory.addEventListener("change", displayTransactions);


// Dark and light mode

themeToggle.addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");

    const isDarkMode =
        document.body.classList.contains("dark-mode");

    themeToggle.textContent =
        isDarkMode ? "☀️ Light Mode" : "🌙 Dark Mode";

    localStorage.setItem("darkMode", isDarkMode);
});


// Load saved theme

if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀️ Light Mode";
}


// Export transactions as CSV

exportBtn.addEventListener("click", function() {
    if (transactions.length === 0) {
        alert("No transactions available to export.");
        return;
    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(transaction => [
        transaction.description,
        transaction.amount,
        transaction.type,
        transaction.category,
        transaction.date
    ]);

    function escapeCSV(value) {
        let text = String(value);

        if (/^[=+\-@\t\r]/.test(text)) {
            text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;
    }

    const csvContent = [headers, ...rows]
        .map(row => row.map(escapeCSV).join(","))
        .join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "transactions.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
});


// Initial display

updateSummary();
displayTransactions();
