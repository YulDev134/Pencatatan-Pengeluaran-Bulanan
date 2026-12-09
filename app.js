

const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ======================================
// 2. ELEMEN AUTENTIKASI
// ======================================


const getElement = (id) => document.getElementById(id);

const authPage = getElement("authPage");
const authForm = getElement("authForm");
const emailInput = getElement("email");
const passwordInput = getElement("password");
const submitBtn = getElement("submitBtn");
const message = getElement("message");
const toggleMode = getElement("toggleMode");
const toggleText = getElement("toggleText");
const toggleContainer = getElement("toggleContainer");
const subtitle = getElement("subtitle");

const dashboard = getElement("dashboard");
const userEmail = getElement("userEmail");
const logoutBtn = getElement("logoutBtn");

// ======================================
// 3. ELEMEN PENGELUARAN
// ======================================

const expenseForm = getElement("expenseForm");
const expenseDate = getElement("expenseDate");
const expenseCategory = getElement("expenseCategory");
const expenseAmount = getElement("expenseAmount");
const expenseNote = getElement("expenseNote");
const paymentMethod = getElement("paymentMethod");
const saveTransactionBtn = getElement("saveTransactionBtn");
const expenseMessage = getElement("expenseMessage");

const expenseList = getElement("expenseList");
const filterMonth = getElement("filterMonth");
const selectedExpenseDate = getElement("selectedExpenseDate");

// ======================================
// 4. ELEMEN RINGKASAN
// ======================================

const totalExpense = getElement("totalExpense");
const remainingBalance = getElement("remainingBalance");
const totalTransactions = getElement("totalTransactions");
const averageExpense = getElement("averageExpense");
const topCategory = getElement("topCategory");
const topCategoryAmount = getElement("topCategoryAmount");

// ======================================
// 5. ELEMEN ANGGARAN BULANAN
// ======================================

const monthlyBudgetForm = getElement("monthlyBudgetForm");
const budgetMonth = getElement("budgetMonth");
const budgetAmount = getElement("budgetAmount");
const saveBudgetBtn = getElement("saveBudgetBtn");
const budgetMessage = getElement("budgetMessage");

const monthlyBudgetTotal = getElement("monthlyBudgetTotal");
const monthlyBudgetUsed = getElement("monthlyBudgetUsed");
const monthlyBudgetRemaining = getElement("monthlyBudgetRemaining");

const budgetPercentage = getElement("budgetPercentage");
const budgetProgressBar = getElement("budgetProgressBar");
const budgetStatus = getElement("budgetStatus");
const monthlyBudgetList = getElement("monthlyBudgetList");

// ======================================
// MEMUAT SEMUA RIWAYAT ANGGARAN
// ======================================

async function loadAllMonthlyBudgets() {

    if (!currentUser || !monthlyBudgetList) return;

    monthlyBudgetList.innerHTML = `
        <tr>
            <td colspan="4" class="empty">
                Memuat riwayat anggaran...
            </td>
        </tr>
    `;

    try {

        const { data, error } = await supabase
            .from("monthly_budgets")
            .select("month, amount")
            .eq("user_id", currentUser.id)
            .order("month", { ascending: false });

        if (error) throw error;

        renderMonthlyBudgetTable(data || []);

    } catch (error) {

        console.error("Gagal memuat anggaran:", error);

        monthlyBudgetList.innerHTML = `
            <tr>
                <td colspan="4" class="empty">
                    Gagal memuat riwayat anggaran.
                </td>
            </tr>
        `;

        showBudgetMessage(error.message, "red");
    }
}


// ======================================
// FORMAT BULAN
// ======================================

function formatBudgetMonth(month) {

    const date = new Date(month + "T00:00:00");

    return date.toLocaleDateString("id-ID", {
        month: "long",
        year: "numeric"
    });
}


// ======================================
// MENAMPILKAN TABEL ANGGARAN
// ======================================

function renderMonthlyBudgetTable(budgets) {

    if (!monthlyBudgetList) return;

    monthlyBudgetList.innerHTML = "";

    if (budgets.length === 0) {

        monthlyBudgetList.innerHTML = `
            <tr>
                <td colspan="4" class="empty">
                    Belum ada riwayat anggaran.
                </td>
            </tr>
        `;

        return;
    }

    budgets.forEach((item, index) => {

        const row = document.createElement("tr");

        // Nomor
        const numberCell = document.createElement("td");
        numberCell.textContent = index + 1;

        // Bulan
        const monthCell = document.createElement("td");
        monthCell.textContent = formatBudgetMonth(item.month);

        // Nominal
        const amountCell = document.createElement("td");
        amountCell.textContent = formatRupiah(item.amount);
        amountCell.className = "expense-amount";

        // Aksi
        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.className = "edit-budget-btn";

        editButton.addEventListener("click", () => {

            editMonthlyBudget(item.month, item.amount);

        });

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Hapus";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {

            deleteMonthlyBudgetByMonth(item.month);

        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(numberCell);
        row.appendChild(monthCell);
        row.appendChild(amountCell);
        row.appendChild(actionCell);

        monthlyBudgetList.appendChild(row);

    });

}

// ======================================
// EDIT ANGGARAN BULANAN
// ======================================

function editMonthlyBudget(month, amount) {

    if (!budgetMonth || !budgetAmount) return;

    // Masukkan data lama ke formulir
    budgetMonth.value = month.substring(0, 7);

    budgetAmount.value = amount;

    // Arahkan filter dashboard ke bulan tersebut
    if (filterMonth) {
        filterMonth.value = month.substring(0, 7);
    }

    // Muat ringkasan bulan yang dipilih
    loadMonthlyBudget(month.substring(0, 7));

    // Ubah teks tombol
    if (saveBudgetBtn) {
        saveBudgetBtn.textContent = "Perbarui Anggaran";
    }

    showBudgetMessage(
        "Silakan ubah nominal anggaran, kemudian tekan Perbarui Anggaran.",
        "blue"
    );

    // Arahkan pengguna ke formulir
    monthlyBudgetForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    budgetAmount.focus();
}
// ======================================
// HAPUS ANGGARAN BULANAN
// ======================================

async function deleteMonthlyBudgetByMonth(month) {

    if (!currentUser) return;

    const monthValue = month.substring(0, 7);

    const confirmed = confirm(
        "Apakah Anda yakin ingin menghapus anggaran bulan " +
        formatBudgetMonth(month) +
        "?\n\nRiwayat pengeluaran tidak akan ikut terhapus."
    );

    if (!confirmed) return;

    try {

        const { data, error } = await supabase
            .from("monthly_budgets")
            .delete()
            .eq("user_id", currentUser.id)
            .eq("month", month)
            .select("month");

        if (error) throw error;

        if (!data || data.length === 0) {

            throw new Error(
                "Anggaran tidak ditemukan atau tidak memiliki izin untuk dihapus."
            );

        }

        // Jika anggaran yang dihapus adalah bulan aktif
        if (currentBudgetMonth === monthValue) {

            currentMonthlyBudget = 0;

            currentBudgetMonth = monthValue;

            if (budgetAmount) {
                budgetAmount.value = "";
            }

        }

        showBudgetMessage(
            "Anggaran " + formatBudgetMonth(month) +
            " berhasil dihapus.",
            "green"
        );

        // Perbarui tabel riwayat
        await loadAllMonthlyBudgets();

        // Perbarui ringkasan dashboard
        await loadMonthlyBudget(
            filterMonth?.value || getCurrentMonth()
        );

    } catch (error) {

        console.error("Gagal menghapus anggaran:", error);

        showBudgetMessage(
            "Gagal menghapus anggaran: " + error.message,
            "red"
        );

    }

}

// ======================================
// 6. STATE APLIKASI
// ======================================

let isRegister = false;
let currentUser = null;
let allTransactions = [];
let currentMonthlyBudget = 0;
let currentBudgetMonth = "";
let monthlyBudgetRequestId = 0;

// ======================================
// 7. KATEGORI PENGELUARAN
// ======================================

const expenseCategories = [
    "Makanan",
    "Transportasi",
    "Belanja",
    "Tagihan",
    "Kesehatan",
    "Hiburan",
    "Pendidikan",
    "Lainnya"
];

// ======================================
// 8. FORMAT RUPIAH DAN TANGGAL
// ======================================

function formatRupiah(number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(number) || 0);
}

function getCurrentMonth() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");

    return `${year}-${month}`;
}

function getToday() {
    const now = new Date();

    const localDate = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 10);
}

function formatDate(date) {
    if (!date) return "-";

    return new Date(date + "T00:00:00").toLocaleDateString(
        "id-ID",
        {
            day: "2-digit",
            month: "long",
            year: "numeric"
        }
    );
}

function getMonthRange(monthValue) {
    const [year, month] = monthValue.split("-").map(Number);

    const startDate =
        `${year}-${String(month).padStart(2, "0")}-01`;

    const nextMonthDate = new Date(year, month, 1);

    const nextMonth =
        `${nextMonthDate.getFullYear()}-${String(
            nextMonthDate.getMonth() + 1
        ).padStart(2, "0")}-01`;

    return { startDate, nextMonth };
}
// ======================================
// TOTAL PENGELUARAN BERDASARKAN TANGGAL
// ======================================

function updateDailyExpense() {

    const calendar = getElement("selectedExpenseDate");
    const totalElement = getElement("todayExpense");
    const dateLabel = getElement("todayExpenseDate");

    if (!totalElement) return;

    const chosenDate = calendar?.value || getToday();

    const totalForDate = (allTransactions || [])
        .filter(item =>
            item.type === "pengeluaran" &&
            item.transaction_date === chosenDate
        )
        .reduce(
            (total, item) =>
                total + Number(item.amount || 0),
            0
        );

    totalElement.textContent = formatRupiah(totalForDate);

    if (dateLabel) {
        dateLabel.textContent =
            "Tanggal " + formatDate(chosenDate);
    }
}


// Fungsi lama tetap dipertahankan
async function loadTodayExpense() {

    updateDailyExpense();

}


// ======================================
// MEMBUAT KALENDER PENGELUARAN
// ======================================

function initializeExpenseCalendar() {

    const totalElement = getElement("todayExpense");

    if (!totalElement) return;

    let calendar = getElement("selectedExpenseDate");

    // Membuat kalender otomatis jika belum tersedia di HTML
    if (!calendar) {

        calendar = document.createElement("input");

        calendar.type = "date";
        calendar.id = "selectedExpenseDate";

        calendar.setAttribute(
            "aria-label",
            "Pilih tanggal pengeluaran"
        );

        const label = document.createElement("label");

        label.htmlFor = "selectedExpenseDate";
        label.textContent = "Pilih tanggal";

        const parent = totalElement.parentElement;

        parent.insertBefore(label, totalElement);
        parent.insertBefore(calendar, totalElement);
    }

    if (!calendar.value) {
        calendar.value = getToday();
    }

    // Agar event tidak dipasang berulang kali
    if (calendar.dataset.listenerAttached !== "true") {

        calendar.addEventListener(
            "change",
            updateDailyExpense
        );

        calendar.dataset.listenerAttached = "true";
    }

    updateDailyExpense();
}

// ======================================
// 9. FUNGSI PESAN
// ======================================

function showExpenseMessage(text, color = "black") {
    if (!expenseMessage) return;

    expenseMessage.textContent = text;
    expenseMessage.style.color = color;
}

function showBudgetMessage(text, color = "black") {
    if (!budgetMessage) return;

    budgetMessage.textContent = text;
    budgetMessage.style.color = color;
}

function showAuthMessage(text, color = "black") {
    if (!message) return;

    message.textContent = text;
    message.style.color = color;
}

// ======================================
// 10. MENGATUR KATEGORI
// ======================================

function updateCategoryOptions() {
    if (!expenseCategory) return;

    const previousValue = expenseCategory.value;

    expenseCategory.innerHTML =
        '<option value="">Pilih kategori</option>';

    expenseCategories.forEach(category => {
        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        expenseCategory.appendChild(option);
    });

    if (expenseCategories.includes(previousValue)) {
        expenseCategory.value = previousValue;
    }

    if (saveTransactionBtn) {
        saveTransactionBtn.textContent = "+ Simpan Pengeluaran";
    }

    if (expenseNote) {
        expenseNote.placeholder =
            "Contoh: Makan siang / belanja bulanan";
    }
}

// ======================================
// 11. LOGIN DAN DASHBOARD
// ======================================

function renderSession(session) {

    if (session && session.user) {

        currentUser = session.user;

        if (authPage) authPage.hidden = true;
        if (dashboard) dashboard.hidden = false;

        if (userEmail) {
            userEmail.textContent = session.user.email || "";
        }

        if (expenseDate && !expenseDate.value) {
            expenseDate.value = getToday();
        }

        if (filterMonth && !filterMonth.value) {
            filterMonth.value = getCurrentMonth();
        }

        if (budgetMonth && !budgetMonth.value) {
            budgetMonth.value = filterMonth?.value || getCurrentMonth();
        }

    } else {

        currentUser = null;
        allTransactions = [];
        currentMonthlyBudget = 0;
        currentBudgetMonth = "";
        monthlyBudgetRequestId++;

        if (authPage) authPage.hidden = false;
        if (dashboard) dashboard.hidden = true;

        if (authForm) authForm.hidden = false;
        if (toggleContainer) toggleContainer.hidden = false;

        if (subtitle) {
            subtitle.textContent = isRegister
                ? "Buat akun baru"
                : "Silakan login ke akun Anda";
        }

        resetDashboard();
    }
}

// ======================================
// 12. TOGGLE LOGIN DAN REGISTER
// ======================================

if (toggleMode) {

    toggleMode.addEventListener("click", function(e) {

        e.preventDefault();

        isRegister = !isRegister;

        if (isRegister) {

            if (submitBtn) submitBtn.textContent = "Daftar Akun";
            if (toggleText) toggleText.textContent = "Sudah punya akun?";

            toggleMode.textContent = "Login";

            if (subtitle) subtitle.textContent = "Buat akun baru";

        } else {

            if (submitBtn) submitBtn.textContent = "Login";
            if (toggleText) toggleText.textContent = "Belum punya akun?";

            toggleMode.textContent = "Daftar";

            if (subtitle) {
                subtitle.textContent = "Silakan login ke akun Anda";
            }
        }

        if (passwordInput) passwordInput.value = "";

        showAuthMessage("");
    });
}

// ======================================
// 13. PROSES LOGIN DAN REGISTER
// ======================================

if (authForm) {

    authForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const email = emailInput?.value.trim() || "";
        const password = passwordInput?.value || "";

        if (!email || !password) {
            showAuthMessage("Masukkan email dan password.", "red");
            return;
        }

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Memproses...";
        }

        showAuthMessage("Sedang memproses...", "black");

        try {

            let result;

            if (isRegister) {

                result = await supabase.auth.signUp({
                    email,
                    password
                });

            } else {

                result = await supabase.auth.signInWithPassword({
                    email,
                    password
                });
            }

            if (result.error) {
                throw result.error;
            }

            if (result.data.session) {

                showAuthMessage("Berhasil masuk!", "green");

                renderSession(result.data.session);

                await loadTransactions();

            } else {

                showAuthMessage(
                    isRegister
                        ? "Registrasi berhasil. Silakan login jika akun sudah aktif."
                        : "Login berhasil, tetapi session belum tersedia. Periksa status akun Anda.",
                    "green"
                );
            }

        } catch (error) {

            showAuthMessage(error.message, "red");

        } finally {

            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = isRegister
                    ? "Daftar Akun"
                    : "Login";
            }
        }

    });
}

// ======================================
// 14. MEMANTAU SESSION
// ======================================

supabase.auth.onAuthStateChange((event, session) => {

    renderSession(session);

    if (event === "SIGNED_IN" && session) {

        setTimeout(() => {
            loadTransactions();
        }, 0);

    }

    if (event === "SIGNED_OUT") {

        isRegister = false;

        if (authForm) authForm.reset();

        if (submitBtn) submitBtn.textContent = "Login";
        if (toggleText) toggleText.textContent = "Belum punya akun?";
        if (toggleMode) toggleMode.textContent = "Daftar";

        showAuthMessage("Anda berhasil logout.", "green");
    }

});

// ======================================
// 15. MEMERIKSA SESSION
// ======================================

async function checkSession() {

    try {

        const { data, error } =
            await supabase.auth.getSession();

        if (error) throw error;

        if (filterMonth) {
            filterMonth.value = getCurrentMonth();
        }

        if (budgetMonth) {
            budgetMonth.value = getCurrentMonth();
        }

        renderSession(data.session);

        if (data.session) {
            await loadTransactions();
        }

    } catch (error) {

        showAuthMessage(error.message, "red");

        renderSession(null);
    }
}

// ======================================
// 16. LOGOUT
// ======================================

if (logoutBtn) {

    logoutBtn.addEventListener("click", async () => {

        logoutBtn.disabled = true;

        try {

            const { error } =
                await supabase.auth.signOut();

            if (error) throw error;

        } catch (error) {

            showAuthMessage(error.message, "red");

        } finally {

            logoutBtn.disabled = false;
        }

    });
}

// ======================================
// 17. MENYIMPAN PENGELUARAN
// ======================================

if (expenseForm) {

    expenseForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        if (!currentUser) {
            showExpenseMessage("Silakan login terlebih dahulu.", "red");
            return;
        }

        const transaction = {

            user_id: currentUser.id,

            transaction_date: expenseDate?.value || "",

            type: "pengeluaran",

            category: expenseCategory?.value || "",

            description: expenseNote?.value.trim() || "",

            amount: Number(expenseAmount?.value),

            payment_method: paymentMethod?.value || ""

        };

        if (
            !transaction.transaction_date ||
            !transaction.category ||
            !Number.isSafeInteger(transaction.amount) ||
            transaction.amount <= 0 ||
            !transaction.payment_method
        ) {

            showExpenseMessage(
                "Mohon lengkapi tanggal, kategori, nama barang, nominal, dan metode pembayaran.",
                "red"
            );

            return;
        }

        if (saveTransactionBtn) {
            saveTransactionBtn.disabled = true;
            saveTransactionBtn.textContent = "Menyimpan...";
        }

        try {

            const { error } = await supabase
                .from("transactions")
                .insert(transaction);

            if (error) throw error;

            showExpenseMessage(
                "Pengeluaran berhasil disimpan!",
                "green"
            );

            expenseForm.reset();

            if (expenseDate) {
                expenseDate.value = getToday();
            }

            updateCategoryOptions();

            await loadTransactions();

        } catch (error) {

            showExpenseMessage(error.message, "red");

        } finally {

            if (saveTransactionBtn) {
                saveTransactionBtn.disabled = false;
                saveTransactionBtn.textContent = "+ Simpan Pengeluaran";
            }
        }

    });
}

// ======================================
// 18. MEMUAT DATA TRANSAKSI
// ======================================

async function loadTransactions() {

    if (!currentUser || !expenseList) return;

    expenseList.innerHTML = `
        <tr>
            <td colspan="7" class="empty">
                Memuat data transaksi...
            </td>
        </tr>
    `;

    try {

        const { data, error } = await supabase
            .from("transactions")
            .select("*")
            .eq("user_id", currentUser.id)
            .eq("type", "pengeluaran")
            .order("transaction_date", { ascending: false });

        if (error) throw error;

        allTransactions = data || [];

        await loadMonthlyBudget();
await loadAllMonthlyBudgets();
await loadTodayExpense();

    } catch (error) {

        expenseList.innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    Gagal mengambil data transaksi.
                </td>
            </tr>
        `;

        console.error("Gagal memuat transaksi:", error);

        showExpenseMessage(error.message, "red");
    }
}

// ======================================
// 19. MEMUAT ANGGARAN BULANAN
// ======================================

async function loadMonthlyBudget(monthValue) {

    if (!currentUser) return;

    const selectedMonth = monthValue || filterMonth?.value || getCurrentMonth();

    if (!/^\d{4}-\d{2}$/.test(selectedMonth)) {
        console.error("Format bulan tidak valid:", selectedMonth);
        return;
    }

    if (filterMonth) filterMonth.value = selectedMonth;
    if (budgetMonth) budgetMonth.value = selectedMonth;

    const requestId = ++monthlyBudgetRequestId;
    const monthDate = selectedMonth + "-01";

    // Kosongkan anggaran lama terlebih dahulu agar tidak terbawa ke bulan baru.
    currentMonthlyBudget = 0;
    currentBudgetMonth = selectedMonth;

    if (budgetAmount) {
        budgetAmount.value = "";
    }

    renderTransactions();

    try {

        const { data, error } = await supabase
            .from("monthly_budgets")
            .select("amount")
            .eq("user_id", currentUser.id)
            .eq("month", monthDate)
            .maybeSingle();

        if (error) throw error;

        // Abaikan hasil permintaan lama jika pengguna sudah memilih bulan lain.
        if (requestId !== monthlyBudgetRequestId || !currentUser) return;
        if ((filterMonth?.value || selectedMonth) !== selectedMonth) return;

        currentMonthlyBudget = data ? Number(data.amount) : 0;
        currentBudgetMonth = selectedMonth;

        if (budgetAmount) {
            budgetAmount.value = data ? String(data.amount) : "";
        }

        renderTransactions();

        showBudgetMessage(
            data
                ? "Anggaran bulan terpilih berhasil dimuat."
                : "Belum ada anggaran untuk bulan ini.",
            data ? "green" : "black"
        );

    } catch (error) {

        if (requestId !== monthlyBudgetRequestId) return;

        console.error("Gagal memuat anggaran:", error);

        currentMonthlyBudget = 0;
        currentBudgetMonth = selectedMonth;

        renderTransactions();

        showBudgetMessage(error.message, "red");
    }
}

// ======================================
// 20. MENYIMPAN ANGGARAN BULANAN
// ======================================

if (monthlyBudgetForm) {

    monthlyBudgetForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        if (!currentUser) return;

        const selectedMonth = budgetMonth?.value || "";
        const amount = Number(budgetAmount?.value);

        if (
            !selectedMonth ||
            !Number.isSafeInteger(amount) ||
            amount <= 0
        ) {

            showBudgetMessage(
                "Masukkan bulan dan jumlah anggaran dengan benar.",
                "red"
            );

            return;
        }

        if (saveBudgetBtn) {
            saveBudgetBtn.disabled = true;
            saveBudgetBtn.textContent = "Menyimpan...";
        }

        try {

            const budgetData = {

                user_id: currentUser.id,

                month: selectedMonth + "-01",

                amount: amount
            };

            const { error } = await supabase
                .from("monthly_budgets")
                .upsert(budgetData, {
                    onConflict: "user_id,month"
                });

            if (error) throw error;

            if (filterMonth) filterMonth.value = selectedMonth;
            if (budgetMonth) budgetMonth.value = selectedMonth;

        showBudgetMessage(
    "Anggaran bulanan berhasil disimpan atau diperbarui!",
    "green"
);

await loadMonthlyBudget(selectedMonth);

// Perbarui daftar seluruh anggaran
await loadAllMonthlyBudgets();

// Kembalikan teks tombol
if (saveBudgetBtn) {
    saveBudgetBtn.textContent = "Simpan Dana Bulanan";
}

        } catch (error) {

            showBudgetMessage(error.message, "red");

        } finally {

            if (saveBudgetBtn) {
                saveBudgetBtn.disabled = false;
                saveBudgetBtn.textContent = "Simpan Anggaran Bulanan";
            }
        }

    });
}
// ======================================
// 20A. TOMBOL HAPUS ANGGARAN BULANAN
// ======================================

function initializeDeleteBudgetButton() {

    if (!saveBudgetBtn) return;

    // Hindari membuat tombol lebih dari satu
    if (getElement("deleteBudgetBtn")) return;

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.id = "deleteBudgetBtn";
    deleteButton.textContent = "Hapus Anggaran";

    deleteButton.className = "delete-budget-btn";

    deleteButton.style.marginTop = "10px";
    deleteButton.style.background = "#dc2626";
    deleteButton.style.color = "#ffffff";
    deleteButton.style.border = "none";
    deleteButton.style.padding = "10px 16px";
    deleteButton.style.borderRadius = "8px";
    deleteButton.style.cursor = "pointer";

    saveBudgetBtn.insertAdjacentElement(
        "afterend",
        deleteButton
    );

    deleteButton.addEventListener(
        "click",
        deleteMonthlyBudget
    );
}


// ======================================
// HAPUS ANGGARAN BULANAN
// ======================================

async function deleteMonthlyBudget() {
    // Hubungkan tombol Hapus Anggaran secara langsung
const deleteBudgetButton = document.getElementById("deleteBudgetBtn");

if (deleteBudgetButton) {
    deleteBudgetButton.addEventListener("click", function () {
        console.log("Tombol Hapus Anggaran berhasil diklik.");
        deleteMonthlyBudget();
    });
} else {
    console.error("Tombol deleteBudgetBtn tidak ditemukan.");
}

    if (!currentUser) {
        showBudgetMessage(
            "Silakan login terlebih dahulu.",
            "red"
        );
        return;
    }

    const selectedMonth = budgetMonth?.value || "";

    if (!selectedMonth) {
        showBudgetMessage(
            "Silakan pilih bulan anggaran.",
            "red"
        );
        return;
    }

    const monthDate = selectedMonth + "-01";

    const confirmed = confirm(
        `Apakah Anda yakin ingin menghapus anggaran bulan ${selectedMonth}?`
    );

    if (!confirmed) return;

    if (deleteBudgetBtn) {
        deleteBudgetBtn.disabled = true;
        deleteBudgetBtn.textContent = "Menghapus...";
    }

    try {

        const { data, error } = await supabase
            .from("monthly_budgets")
            .delete()
            .eq("user_id", currentUser.id)
            .eq("month", monthDate)
            .select();

        if (error) {
            throw error;
        }

        if (!data || data.length === 0) {

            showBudgetMessage(
                "Anggaran tidak ditemukan atau tidak memiliki izin untuk dihapus.",
                "red"
            );

        } else {

            currentMonthlyBudget = 0;
            currentBudgetMonth = selectedMonth;

            if (budgetAmount) {
                budgetAmount.value = "";
            }

            renderTransactions();

            showBudgetMessage(
                "Anggaran berhasil dihapus. Riwayat pengeluaran tetap tersimpan.",
                "green"
            );

        }

        await loadMonthlyBudget(selectedMonth);

    } catch (error) {

        console.error("Kesalahan menghapus anggaran:", error);

        showBudgetMessage(
            "Gagal menghapus anggaran: " + error.message,
            "red"
        );

    } finally {

        if (deleteBudgetBtn) {
            deleteBudgetBtn.disabled = false;
            deleteBudgetBtn.textContent = "Hapus Anggaran";
        }

    }

}

// ======================================
// 21. TAMPILAN ANGGARAN BULANAN
// ======================================

function renderBudgetSummary(expenseTotal) {

    const selectedMonth = filterMonth?.value || getCurrentMonth();

    const budget = currentBudgetMonth === selectedMonth
        ? currentMonthlyBudget
        : 0;

    const used = Number(expenseTotal) || 0;

    if (monthlyBudgetTotal) {
        monthlyBudgetTotal.textContent = formatRupiah(budget);
    }

    if (monthlyBudgetUsed) {
        monthlyBudgetUsed.textContent = formatRupiah(used);
    }

    // Jika belum ada anggaran pada bulan terpilih
    if (budget <= 0) {

        if (monthlyBudgetRemaining) {
            monthlyBudgetRemaining.textContent = formatRupiah(0);

            monthlyBudgetRemaining.classList.remove(
                "merah", "kuning", "hijau"
            );
        }

        if (budgetPercentage) {
            budgetPercentage.textContent = "0%";
        }

        if (budgetProgressBar) {
            budgetProgressBar.style.width = "0%";
            budgetProgressBar.style.background = "#16a34a";
        }

        if (budgetStatus) {
            budgetStatus.textContent =
                "Belum ada anggaran untuk bulan ini. Silakan tentukan anggaran Anda.";

            budgetStatus.style.color = "#64748b";
        }

        return;
    }

    // Hitung sisa anggaran
    const remaining = budget - used;
    const percentage = (used / budget) * 100;

    if (monthlyBudgetRemaining) {

        monthlyBudgetRemaining.textContent = formatRupiah(remaining);

        monthlyBudgetRemaining.classList.remove(
            "merah", "kuning", "hijau"
        );

        if (remaining < 0) {
            monthlyBudgetRemaining.classList.add("merah");

        } else if (remaining <= 100000) {
            monthlyBudgetRemaining.classList.add("kuning");

        } else {
            monthlyBudgetRemaining.classList.add("hijau");
        }
    }

    if (budgetPercentage) {
        budgetPercentage.textContent =
            percentage.toFixed(1) + "%";
    }

    if (budgetProgressBar) {

        budgetProgressBar.style.width =
            Math.min(Math.max(percentage, 0), 100) + "%";

        budgetProgressBar.style.background =
            percentage >= 100 ? "#dc2626" : "#16a34a";
    }

    if (budgetStatus) {

        if (remaining < 0) {

            budgetStatus.textContent =
                "Peringatan: Pengeluaran melebihi anggaran!";

            budgetStatus.style.color = "red";

        } else {

            budgetStatus.textContent =
                "Anggaran masih tersedia sebesar " +
                formatRupiah(remaining);

            budgetStatus.style.color = "green";
        }
    }
}

// ======================================
// 22. RINGKASAN DASHBOARD
// ======================================

function renderTransactions() {

    const selectedMonth =
        filterMonth?.value || getCurrentMonth();

    const { nextMonth } = getMonthRange(selectedMonth);

    // Transaksi pada bulan yang dipilih
    const periodTransactions = allTransactions.filter(item =>

        item.transaction_date >= selectedMonth + "-01" &&
        item.transaction_date < nextMonth

    );

    // Total pengeluaran bulan terpilih
    const expenseTotal = periodTransactions.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
    );

    // Tampilkan ringkasan anggaran
    renderBudgetSummary(expenseTotal);

    // Saldo dihitung dari dana awal Rp0 dikurangi seluruh pengeluaran
    // sampai akhir bulan yang dipilih.
    const balance = allTransactions
        .filter(item => item.transaction_date < nextMonth)
        .reduce(
            (sum, item) => sum - Number(item.amount || 0),
            0
        );

    if (totalExpense) {
        totalExpense.textContent = formatRupiah(expenseTotal);
    }

    if (remainingBalance) {
        remainingBalance.textContent = formatRupiah(balance);
    }

    if (totalTransactions) {
        totalTransactions.textContent = periodTransactions.length;
    }

    // Rata-rata pengeluaran
    const average = periodTransactions.length > 0
        ? expenseTotal / periodTransactions.length
        : 0;

    if (averageExpense) {
        averageExpense.textContent = formatRupiah(average);
    }

    // Kategori pengeluaran terbesar
    const categoryTotals = {};

    periodTransactions.forEach(item => {

        const category = item.category || "Lainnya";

        categoryTotals[category] =
            (categoryTotals[category] || 0) +
            Number(item.amount || 0);

    });

    const largestCategory = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1])[0];

    if (topCategory) {
        topCategory.textContent =
            largestCategory ? largestCategory[0] : "-";
    }

    if (topCategoryAmount) {
        topCategoryAmount.textContent =
            largestCategory
                ? formatRupiah(largestCategory[1])
                : "Rp0";
    }

    // Tampilkan tabel transaksi
    renderTransactionTable(periodTransactions);
}

// ======================================
// 23. TABEL RIWAYAT PENGELUARAN
// ======================================

function renderTransactionTable(transactions) {

    if (!expenseList) return;

    expenseList.innerHTML = "";

    if (transactions.length === 0) {

        expenseList.innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    Belum ada transaksi pada periode ini.
                </td>
            </tr>
        `;

        return;
    }

    transactions.forEach((item, index) => {

        const row = document.createElement("tr");

        const values = [

            index + 1,

            formatDate(item.transaction_date),

            item.category || "-",

            item.description || "-",

            formatRupiah(item.amount),

            item.payment_method || "-"

        ];

        values.forEach((value, valueIndex) => {

            const cell = document.createElement("td");

            cell.textContent = String(value);

            if (valueIndex === 4) {
                cell.className = "expense-amount";
            }

            row.appendChild(cell);

        });

        // Tombol hapus
        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Hapus";

        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(item.id);
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        expenseList.appendChild(row);

    });
}

// ======================================
// 24. MENGHAPUS TRANSAKSI
// ======================================

async function deleteTransaction(id) {

    if (!currentUser) return;

    const confirmed = confirm(
        "Apakah Anda yakin ingin menghapus transaksi ini?"
    );

    if (!confirmed) return;

    try {

        const { error } = await supabase
            .from("transactions")
            .delete()
            .eq("id", id)
            .eq("user_id", currentUser.id);

        if (error) throw error;

        showExpenseMessage(
            "Pengeluaran berhasil dihapus.",
            "green"
        );

        await loadTransactions();

    } catch (error) {

        showExpenseMessage(error.message, "red");
    }
}

// ======================================
// 25. FILTER BULAN
// ======================================

if (filterMonth) {

    filterMonth.addEventListener("change", async () => {

        if (!filterMonth.value) return;

        if (budgetMonth) {
            budgetMonth.value = filterMonth.value;
        }

        await loadMonthlyBudget(filterMonth.value);

    });
}

if (budgetMonth) {

    budgetMonth.addEventListener("change", async () => {

        if (!budgetMonth.value) return;

        if (filterMonth) {
            filterMonth.value = budgetMonth.value;
        }

        await loadMonthlyBudget(budgetMonth.value);

    });
}

// ======================================
// 26. RESET DASHBOARD
// ======================================

function resetDashboard() {

    if (totalExpense) {
        totalExpense.textContent = "Rp0";
    }

    if (remainingBalance) {
        remainingBalance.textContent = "Rp0";
    }

    if (totalTransactions) {
        totalTransactions.textContent = "0";
    }

    if (averageExpense) {
        averageExpense.textContent = "Rp0";
    }

    if (topCategory) {
        topCategory.textContent = "-";
    }

    if (topCategoryAmount) {
        topCategoryAmount.textContent = "Rp0";
    }

    if (expenseList) {
        expenseList.innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    Belum ada transaksi.
                </td>
            </tr>
        `;
    }

    if (expenseForm) {
        expenseForm.reset();
    }

    if (expenseDate) {
        expenseDate.value = getToday();
    }

    updateCategoryOptions();

    currentMonthlyBudget = 0;
    currentBudgetMonth = "";
    monthlyBudgetRequestId++;

    if (monthlyBudgetForm) {
        monthlyBudgetForm.reset();
    }

    if (monthlyBudgetTotal) {
        monthlyBudgetTotal.textContent = "Rp0";
    }

    if (monthlyBudgetUsed) {
        monthlyBudgetUsed.textContent = "Rp0";
    }

    if (monthlyBudgetRemaining) {
        monthlyBudgetRemaining.textContent = "Rp0";
        monthlyBudgetRemaining.classList.remove(
            "merah", "kuning", "hijau"
        );
    }

    if (budgetPercentage) {
        budgetPercentage.textContent = "0%";
    }

    if (budgetProgressBar) {
        budgetProgressBar.style.width = "0%";
        budgetProgressBar.style.background = "#16a34a";
    }

    if (budgetStatus) {
        budgetStatus.textContent =
            "Silakan tentukan anggaran bulanan Anda.";

        budgetStatus.style.color = "#64748b";
    }

    showBudgetMessage("");
    showExpenseMessage("");

}

// ======================================
// 27. JALANKAN APLIKASI
// ======================================

if (filterMonth) {
    filterMonth.value = getCurrentMonth();
}

if (budgetMonth) {
    budgetMonth.value = getCurrentMonth();
}

if (expenseDate) {
    expenseDate.value = getToday();
}

updateCategoryOptions();



// Membuat kalender pengeluaran harian
initializeExpenseCalendar();
initializeDeleteBudgetButton();
// Memeriksa sesi login
checkSession();


// ======================================
// 28. SERVICE WORKER PWA
// ======================================

if ("serviceWorker" in navigator) {

    window.addEventListener("load", async () => {

        try {

            const registration =
                await navigator.serviceWorker.register("./sw.js");

            console.log(
                "PWA berhasil didaftarkan:",
                registration.scope
            );

        } catch (error) {

            console.error(
                "PWA gagal didaftarkan:",
                error
            );
        }

    });
}
