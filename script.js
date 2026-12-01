const STORAGE_KEY = "jansoochna_grievances_v1";
const COUNTS_KEY = "jansoochna_counts_v1";

const DEFAULT_GRIEVANCES = [
    {
        id: "GRV-1024",
        complaint: "Water supply disruption",
        dept: "Water Supply",
        district: "Bhopal",
        repeat: 12,
        priority: "High",
        status: "Pending"
    },
    {
        id: "GRV-1025",
        complaint: "Damaged road complaint",
        dept: "PWD",
        district: "Indore",
        repeat: 8,
        priority: "Medium",
        status: "Under Review"
    },
    {
        id: "GRV-1026",
        complaint: "Electricity interruption",
        dept: "Electricity",
        district: "Jabalpur",
        repeat: 3,
        priority: "Low",
        status: "Resolved"
    },
    {
        id: "GRV-1027",
        complaint: "Ration distribution issue",
        dept: "Food Department",
        district: "Bhopal",
        repeat: 16,
        priority: "High",
        status: "Pending"
    },
    {
        id: "GRV-1028",
        complaint: "Drainage blockage",
        dept: "Municipal Corporation",
        district: "Ujjain",
        repeat: 7,
        priority: "Medium",
        status: "Under Review"
    }
];

function getLocalDateString() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function loadGrievances() {
    const todayDate = getLocalDateString();
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (Array.isArray(saved) && saved.length > 0) {
            return saved.map(g => ({
                ...g,
                createdDate: g.createdDate || todayDate
            }));
        }
    } catch (_) {
        // Fallback to default records
    }

    return DEFAULT_GRIEVANCES.map(g => ({
        ...g,
        createdDate: todayDate
    }));
}

function loadCounts() {
    try {
        const saved = JSON.parse(localStorage.getItem(COUNTS_KEY));
        if (saved && typeof saved.total === "number" && typeof saved.pending === "number") {
            return saved;
        }
    } catch (_) {
        // Fallback to default counts
    }
    return { total: 24850, pending: 427 };
}

function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(grievances));
    localStorage.setItem(COUNTS_KEY, JSON.stringify(counts));
}

let grievances = loadGrievances();
let counts = loadCounts();

function syncStatCounters() {
    const totalEl = document.getElementById("totalCount");
    const pendingEl = document.getElementById("pendingCount");
    if (totalEl) totalEl.textContent = String(counts.total);
    if (pendingEl) pendingEl.textContent = String(counts.pending);
}

// PAGE NAVIGATION
function showPage(page, element) {
    document.querySelectorAll(".page").forEach(section => {
        section.classList.remove("active-page");
    });

    const targetPage = document.getElementById(page);
    if (targetPage) {
        targetPage.classList.add("active-page");
    }

    document.querySelectorAll(".navbar li").forEach(item => {
        item.classList.remove("active");
    });

    if (element) {
        element.classList.add("active");
    } else {
        document.querySelectorAll(".navbar li").forEach(item => {
            if (item.getAttribute("onclick")?.includes(`'${page}'`)) {
                item.classList.add("active");
            }
        });
    }

    document.getElementById("navMenu")?.classList.remove("show");

    renderTable();
    renderDailyDistrictPerformance();
    renderDistricts();
}

// MOBILE MENU
function toggleMenu() {
    document.getElementById("navMenu").classList.toggle("show");
}

// MODAL
function openModal() {
    document.getElementById("modal").style.display = "flex";
}

function closeModal() {
    document.getElementById("modal").style.display = "none";
}

// REGISTER GRIEVANCE
document.getElementById("grievanceForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const complaint = document.getElementById("complaint").value.trim();
    const dept = document.getElementById("department").value;
    const district = document.getElementById("districtInput").value;
    const priority = document.getElementById("priority").value;

    if (!complaint) return;

    const newGrievance = {
        id: "GRV-" + (1024 + grievances.length),
        complaint,
        dept,
        district,
        repeat: 1,
        priority,
        status: "Pending",
        createdDate: getLocalDateString()
    };

    grievances.unshift(newGrievance);
    counts.total += 1;
    counts.pending += 1;

    saveState();
    syncStatCounters();

    closeModal();
    this.reset();

    renderTable();
    renderDailyDistrictPerformance();
    renderDistricts();

    showPage("grievances");

    alert("Grievance registered successfully! ID: " + newGrievance.id);
});

// RENDER TABLE
function renderTable() {
    const search = (document.getElementById("searchInput")?.value || "").toLowerCase();
    const filter = document.getElementById("statusFilter")?.value || "All";

    const filtered = grievances.filter(g => {
        const matchSearch =
            (g.id + g.complaint + g.dept + g.district).toLowerCase().includes(search);
        const matchStatus = filter === "All" || g.status === filter;
        return matchSearch && matchStatus;
    });

    let html = "";
    filtered.forEach(g => {
        html += `
        <tr>
            <td><b>${escapeHTML(g.id)}</b></td>
            <td>${escapeHTML(g.complaint)}</td>
            <td>${escapeHTML(g.dept)}</td>
            <td>${escapeHTML(g.district)}</td>
            <td>${g.repeat}</td>
            <td>${escapeHTML(g.priority)}</td>
            <td><span class="status ${statusClass(g.status)}">
                ${escapeHTML(g.status)}
            </span></td>
        </tr>`;
    });

    if (filtered.length === 0) {
        html = `<tr><td colspan="7">No grievances found.</td></tr>`;
    }

    const grievanceTable = document.getElementById("grievanceTable");
    if (grievanceTable) {
        grievanceTable.innerHTML = html;
    }

    const recentTable = document.getElementById("recentTable");
    if (recentTable) {
        recentTable.innerHTML = grievances.slice(0, 5).map(g => `
        <tr>
            <td>${escapeHTML(g.id)}</td>
            <td>${escapeHTML(g.complaint)}</td>
            <td>${escapeHTML(g.dept)}</td>
            <td>${escapeHTML(g.district)}</td>
            <td><span class="status ${statusClass(g.status)}">
                ${escapeHTML(g.status)}
            </span></td>
        </tr>`).join("");
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function statusClass(status) {
    if (status === "Resolved") return "resolved";
    if (status === "Pending") return "pending";
    return "review";
}

// DISTRICT-WISE DAILY PERFORMANCE
function renderDailyDistrictPerformance() {
    const dateInput = document.getElementById("performanceDate");
    const tableBody = document.getElementById("dailyDistrictTable");

    if (!dateInput || !tableBody) return;

    if (!dateInput.value) {
        dateInput.value = getLocalDateString();
    }

    const selectedDate = dateInput.value;
    const districts = [
        "Bhopal", "Indore", "Jabalpur", "Ujjain",
        "Gwalior", "Sagar", "Rewa"
    ];

    const dailyRecords = grievances.filter(g => g.createdDate === selectedDate);

    const totalReceived = dailyRecords.length;
    const totalSolved = dailyRecords.filter(g => g.status === "Resolved").length;
    const totalPending = dailyRecords.filter(
        g => g.status === "Pending" || g.status === "Under Review"
    ).length;

    const resolutionRate = totalReceived
        ? Math.round((totalSolved / totalReceived) * 100)
        : 0;

    document.getElementById("dailyReceived").textContent = String(totalReceived);
    document.getElementById("dailySolved").textContent = String(totalSolved);
    document.getElementById("dailyPending").textContent = String(totalPending);
    document.getElementById("dailyResolutionRate").textContent = resolutionRate + "%";

    const rows = districts.map(district => {
        const districtRecords = dailyRecords.filter(g => g.district === district);
        const received = districtRecords.length;
        const solved = districtRecords.filter(g => g.status === "Resolved").length;
        const pending = districtRecords.filter(
            g => g.status === "Pending" || g.status === "Under Review"
        ).length;
        const rate = received ? Math.round((solved / received) * 100) : 0;

        return `
            <tr>
                <td><b>${escapeHTML(district)}</b></td>
                <td>${received}</td>
                <td><span class="status resolved">${solved}</span></td>
                <td><span class="status pending">${pending}</span></td>
                <td><span class="rate-value">${rate}%</span></td>
            </tr>
        `;
    }).join("");

    if (totalReceived === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="no-daily-records">
                    No grievance records found for this date.
                </td>
            </tr>
        `;
    } else {
        tableBody.innerHTML = rows;
    }
}

// DISTRICT MONITORING
function renderDistricts() {
    const districts = [
        "Bhopal", "Indore", "Jabalpur", "Ujjain",
        "Gwalior", "Sagar", "Rewa"
    ];

    const districtList = document.getElementById("districtList");
    if (!districtList) return;

    districtList.innerHTML = districts.map(d => {
        const count = grievances.filter(g => g.district === d).length;
        return `
        <div class="district-row">
            <b>${escapeHTML(d)}</b>
            <span>${count} sample records</span>
        </div>`;
    }).join("");
}

// RULE-BASED ANALYSIS DEMO
function analyzeComplaint() {
    const text = document.getElementById("analysisInput").value.toLowerCase();
    const result = document.getElementById("analysisResult");

    if (!text.trim()) {
        result.innerHTML = "Please enter a complaint first.";
        return;
    }

    let cause = "General public service issue";
    let recommendation = "Forward the complaint to the concerned department for verification.";
    let department = "General Administration";

    if (text.includes("water") || text.includes("pani")) {
        cause = "Possible Water Distribution Problem";
        department = "Water Supply";
        recommendation = "Inspect water pipelines, pumps and distribution schedules.";
    } else if (text.includes("road") || text.includes("sadak")) {
        cause = "Possible Road Infrastructure Problem";
        department = "PWD";
        recommendation = "Inspect the damaged road and review maintenance records.";
    } else if (text.includes("electricity") || text.includes("bijli")) {
        cause = "Possible Electricity Supply Problem";
        department = "Electricity";
        recommendation = "Inspect the local power network and supply interruptions.";
    } else if (text.includes("ration")) {
        cause = "Possible Public Distribution Problem";
        department = "Food Department";
        recommendation = "Review ration distribution records and fair-price shop operations.";
    } else if (text.includes("drainage") || text.includes("nali")) {
        cause = "Possible Drainage Problem";
        department = "Municipal Corporation";
        recommendation = "Inspect drainage lines and schedule cleaning.";
    }

    result.innerHTML = `
        <h3>Analysis Summary</h3>
        <p><b>Detected Service:</b> ${escapeHTML(department)}</p>
        <p><b>Possible Root Cause:</b> ${escapeHTML(cause)}</p>
        <p><b>Recommended Action:</b> ${escapeHTML(recommendation)}</p>
        <p><b>Next Step:</b> Officer verification required.</p>
        <br>
        <small>This is a keyword-based demonstration, not a trained AI prediction.</small>
    `;
}

// INITIALIZE
syncStatCounters();
renderTable();
renderDailyDistrictPerformance();
renderDistricts();