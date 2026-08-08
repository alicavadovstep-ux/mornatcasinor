// ==========================================
// MORNAT CASINO - MAIN JS (FIREBASE REALTIME DB)
// ==========================================

const firebaseConfig = {
  apiKey: "AIzaSyAs5VcHjAoGcGZpQ5gNF0e7_WSxcBY2K2c",
  authDomain: "mornat-casino.firebaseapp.com",
  databaseURL: "https://mornat-casino-default-rtdb.firebaseio.com",
  projectId: "mornat-casino",
  storageBucket: "mornat-casino.firebasestorage.app",
  messagingSenderId: "559043410538",
  appId: "1:559043410538:web:ff5f46ffe1e97d95da6813",
  measurementId: "G-DW9SCCGXRR"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.database();

const currentUsername = localStorage.getItem("mornat_username") || "Guest";

db.ref("banned_users").on("value", (snapshot) => {
    const banned = snapshot.val() || [];
    if (banned.map(u => u.toLowerCase()).includes(currentUsername.toLowerCase())) {
        alert("Your account has been BANNED by an admin!");
        localStorage.removeItem("mornat_logged_in");
        window.location.href = "index.html";
    }
});

const isLoggedIn = localStorage.getItem("mornat_logged_in");
if (isLoggedIn !== "true") {
    window.location.href = "index.html";
}

let adminList = ["mornatthebest"];
db.ref("admin_list").on("value", (snapshot) => {
    if (snapshot.exists()) {
        adminList = snapshot.val();
    } else {
        db.ref("admin_list").set(adminList);
    }
});

const isAdmin = adminList.includes(currentUsername.toLowerCase());
db.ref("registered_users").child(currentUsername.toLowerCase()).set(currentUsername);

const styleAnimationSheet = document.createElement("style");
styleAnimationSheet.innerHTML = `
    body, .game-card, .header, .recent-flips, .stat-box, .choice-btn, .form-input, .btn-flip, .chat-msg {
        animation: fadeInSmooth 0.4s ease-in-out;
    }
    @keyframes fadeInSmooth {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
    }
    @keyframes winPulse {
        0% { transform: scale(1); filter: drop-shadow(0 0 0px #22c55e); }
        50% { transform: scale(1.08); filter: drop-shadow(0 0 25px #22c55e); }
        100% { transform: scale(1); filter: drop-shadow(0 0 0px #22c55e); }
    }
    @keyframes loseShake {
        0% { transform: translateX(0); filter: drop-shadow(0 0 0px #ef4444); }
        20% { transform: translateX(-6px); }
        40% { transform: translateX(6px); }
        60% { transform: translateX(-4px); }
        80% { transform: translateX(4px); }
        100% { transform: translateX(0); filter: drop-shadow(0 0 25px #ef4444); }
    }
    .win-animation { animation: winPulse 0.6s ease-in-out !important; }
    .lose-animation { animation: loseShake 0.5s ease-in-out !important; }
`;
document.head.appendChild(styleAnimationSheet);

const mainBalance = document.getElementById("mainBalance");
const mainAvatar = document.getElementById("mainAvatar");
const logoutButton = document.getElementById("logoutButton");

const profileAvatarBtn = document.getElementById("profileAvatarBtn");
const profileDropdown = document.getElementById("profileDropdown");
const dropdownUsername = document.getElementById("dropdownUsername");
const dropdownRole = document.getElementById("dropdownRole");

const navCoinFlip = document.getElementById("navCoinFlip");
const navGames = document.getElementById("navGames");
const navHistory = document.getElementById("navHistory");

const coinFlipArena = document.getElementById("coinFlipArena");
const gamesArena = document.getElementById("gamesArena");
const historyArena = document.getElementById("historyArena");
const personalHistoryPageList = document.getElementById("personalHistoryPageList");

const statTotalFlips = document.getElementById("statTotalFlips");
const statTotalWon = document.getElementById("statTotalWon");
const statTotalLost = document.getElementById("statTotalLost");

const headsCard = document.getElementById("headsCard");
const tailsCard = document.getElementById("tailsCard");
const coinElement = document.getElementById("coinElement");
const betAmountInput = document.getElementById("betAmount");
const flipButton = document.getElementById("flipButton");
const gameMessage = document.getElementById("gameMessage");
const historyList = document.getElementById("historyList");

const onlineCount = document.getElementById("onlineCount");
const onlineAvatarsList = document.getElementById("onlineAvatarsList");

const openDepositModalBtn = document.getElementById("openDepositModalBtn");
const closeDepositModalBtn = document.getElementById("closeDepositModalBtn");
const depositModal = document.getElementById("depositModal");
const noAdminNotice = document.getElementById("noAdminNotice");
const depositFormBox = document.getElementById("depositFormBox");
const onlineAdminSelect = document.getElementById("onlineAdminSelect");
const robuxInput = document.getElementById("robuxInput");
const convertedCoinsText = document.getElementById("convertedCoinsText");
const submitDepositBtn = document.getElementById("submitDepositBtn");

const tabHistoryBtn = document.getElementById("tabHistoryBtn");
const tabChatBtn = document.getElementById("tabChatBtn");
const tabTicketsBtn = document.getElementById("tabTicketsBtn");

const historyTabContent = document.getElementById("historyTabContent");
const chatTabContent = document.getElementById("chatTabContent");
const ticketsTabContent = document.getElementById("ticketsTabContent");

const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const sendChatBtn = document.getElementById("sendChatBtn");

const ticketListView = document.getElementById("ticketListView");
const ticketList = document.getElementById("ticketList");
const ticketChatView = document.getElementById("ticketChatView");
const activeTicketTitle = document.getElementById("activeTicketTitle");
const btnBackToTicketList = document.getElementById("btnBackToTicketList");
const ticketChatMessages = document.getElementById("ticketChatMessages");
const ticketChatInput = document.getElementById("ticketChatInput");
const sendTicketChatBtn = document.getElementById("sendTicketChatBtn");

const btnMin = document.getElementById("btnMin");
const btnHalf = document.getElementById("btnHalf");
const btnDouble = document.getElementById("btnDouble");
const btnMax = document.getElementById("btnMax");

const DEFAULT_AVATAR_URL = "https://tr.rbxcdn.com/30day-avatar-headshot/150/150/Avatar/Png/isCircular";

navCoinFlip.addEventListener("click", () => setActiveArena(navCoinFlip, coinFlipArena));
navGames.addEventListener("click", () => setActiveArena(navGames, gamesArena));
navHistory.addEventListener("click", () => {
    setActiveArena(navHistory, historyArena);
    renderPersonalHistoryPage();
});

function setActiveArena(navBtn, arenaBox) {
    playClickSound();
    [navCoinFlip, navGames, navHistory].forEach(b => b.classList.remove("active"));
    [coinFlipArena, gamesArena, historyArena].forEach(a => a.classList.add("hidden-tab"));
    navBtn.classList.add("active");
    arenaBox.classList.remove("hidden-tab");
}

if (dropdownUsername) dropdownUsername.textContent = currentUsername;
if (dropdownRole) dropdownRole.textContent = isAdmin ? "ADMIN" : "PLAYER";

profileAvatarBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    profileDropdown.classList.toggle("hidden-tab");
});

document.addEventListener("click", () => {
    if (!profileDropdown.classList.contains("hidden-tab")) {
        profileDropdown.classList.add("hidden-tab");
    }
});

const userPresenceRef = db.ref(`online_users/${currentUsername.toLowerCase()}`);
const savedAvatar = localStorage.getItem("mornat_avatar") || DEFAULT_AVATAR_URL;

userPresenceRef.set({
    username: currentUsername,
    avatar: savedAvatar,
    time: firebase.database.ServerValue.TIMESTAMP
});
userPresenceRef.onDisconnect().remove();

db.ref("online_users").on("value", (snapshot) => {
    const usersData = snapshot.val() || {};
    const userKeys = Object.keys(usersData);
    
    if (onlineCount) onlineCount.textContent = userKeys.length;
    if (onlineAvatarsList) {
        onlineAvatarsList.innerHTML = "";
        userKeys.forEach(k => {
            const u = usersData[k];
            const img = document.createElement("img");
            img.src = u.avatar || DEFAULT_AVATAR_URL;
            img.className = "online-user-avatar";
            img.title = u.username;
            onlineAvatarsList.appendChild(img);
        });
    }
});

let currentBalance = 0.00;
const userBalanceRef = db.ref(`balances/${currentUsername.toLowerCase()}`);

userBalanceRef.on("value", (snapshot) => {
    const val = snapshot.val();
    currentBalance = val !== null ? parseFloat(val) : 0.00;
    mainBalance.textContent = currentBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
});

function updateBalanceInDB(newBal) {
    userBalanceRef.set(newBal);
}

if (savedAvatar) {
    mainAvatar.src = savedAvatar;
} else {
    mainAvatar.src = DEFAULT_AVATAR_URL;
}

function updateTicketsTabVisibility() {
    if (!tabTicketsBtn) return;
    db.ref("tickets").on("value", (snapshot) => {
        const allTickets = snapshot.val() || {};
        const ticketArray = Object.values(allTickets);
        const hasUserTicket = ticketArray.some(t => t.owner.toLowerCase() === currentUsername.toLowerCase());

        if (isAdmin || hasUserTicket) {
            tabTicketsBtn.style.display = "inline-block";
        } else {
            tabTicketsBtn.style.display = "none";
            if (tabTicketsBtn.classList.contains("active")) {
                tabHistoryBtn.click();
            }
        }
    });
}

tabHistoryBtn.addEventListener("click", () => { playClickSound(); setActiveTab(tabHistoryBtn, historyTabContent); });
tabChatBtn.addEventListener("click", () => { playClickSound(); setActiveTab(tabChatBtn, chatTabContent); });
if (tabTicketsBtn) {
    tabTicketsBtn.addEventListener("click", () => {
        playClickSound();
        setActiveTab(tabTicketsBtn, ticketsTabContent);
        renderTicketsList();
    });
}

function setActiveTab(btn, content) {
    [tabHistoryBtn, tabChatBtn, tabTicketsBtn].forEach(b => { if (b) b.classList.remove("active"); });
    [historyTabContent, chatTabContent, ticketsTabContent].forEach(c => { if (c) c.classList.add("hidden-tab"); });
    if (btn) btn.classList.add("active");
    if (content) content.classList.remove("hidden-tab");
}

openDepositModalBtn.addEventListener("click", () => {
    playClickSound();
    depositModal.classList.remove("hidden-tab");
    checkOnlineAdminsForDeposit();
});

closeDepositModalBtn.addEventListener("click", () => {
    playClickSound();
    depositModal.classList.add("hidden-tab");
});

function checkOnlineAdminsForDeposit() {
    db.ref("online_users").once("value", (snapshot) => {
        const usersData = snapshot.val() || {};
        const activeUsers = Object.values(usersData).map(u => u.username);
        const activeAdmins = activeUsers.filter(u => adminList.includes(u.toLowerCase()));

        if (activeAdmins.length === 0) {
            noAdminNotice.classList.remove("hidden-tab");
            depositFormBox.classList.add("hidden-tab");
        } else {
            noAdminNotice.classList.add("hidden-tab");
            depositFormBox.classList.remove("hidden-tab");

            onlineAdminSelect.innerHTML = "";
            activeAdmins.forEach(adm => {
                const opt = document.createElement("option");
                opt.value = adm;
                opt.textContent = `👑 Admin: ${adm}`;
                onlineAdminSelect.appendChild(opt);
            });
        }
    });
}

robuxInput.addEventListener("input", () => {
    const robuxVal = parseFloat(robuxInput.value) || 0;
    const coinsVal = (robuxVal / 2).toFixed(2);
    convertedCoinsText.textContent = `${coinsVal} Coins 🪙`;
});

submitDepositBtn.addEventListener("click", () => {
    playClickSound();
    const selectedAdmin = onlineAdminSelect.value;
    const robuxVal = parseFloat(robuxInput.value);

    if (isNaN(robuxVal) || robuxVal < 100) {
        alert("Minimum deposit amount is 100 Robux!");
        return;
    }

    const coinsVal = (robuxVal / 2).toFixed(2);
    const ticketId = "TICK-" + Math.floor(1000 + Math.random() * 9000);
    const timeStr = new Date().toTimeString().split(' ')[0].substring(0, 5);

    const newTicket = {
        id: ticketId,
        owner: currentUsername,
        assignedAdmin: selectedAdmin,
        status: "OPEN",
        robux: robuxVal,
        coins: parseFloat(coinsVal),
        messages: [{
            sender: "System",
            text: `🎟️ Ticket ${ticketId} Created!\nPlayer: ${currentUsername}\nAssigned Admin: ${selectedAdmin}\nAmount: ${robuxVal} Robux (${coinsVal} Coins)`,
            isSystem: true,
            time: timeStr
        }]
    };

    db.ref(`tickets/${ticketId}`).set(newTicket);
    depositModal.classList.add("hidden-tab");
    updateTicketsTabVisibility();
    if (tabTicketsBtn) tabTicketsBtn.click();
    openSingleTicket(ticketId);
});

let currentActiveTicketId = null;

function renderTicketsList() {
    ticketListView.classList.remove("hidden-tab");
    ticketChatView.classList.add("hidden-tab");

    db.ref("tickets").on("value", (snapshot) => {
        const allTickets = snapshot.val() || {};
        ticketList.innerHTML = "";

        const visibleTickets = Object.values(allTickets).filter(t => {
            return isAdmin || t.owner.toLowerCase() === currentUsername.toLowerCase();
        });

        if (visibleTickets.length === 0) {
            ticketList.innerHTML = `<p style="text-align:center; font-size:12px; color:#64748b; margin-top:20px;">No active tickets.</p>`;
            return;
        }

        visibleTickets.forEach(t => {
            const div = document.createElement("div");
            div.className = "ticket-item";
            div.onclick = () => { playClickSound(); openSingleTicket(t.id); };
            div.innerHTML = `
                <div class="ticket-item-header">
                    <span class="ticket-item-id">#${t.id}</span>
                    <span class="ticket-item-user">${t.owner}</span>
                </div>
                <div class="ticket-item-sub">
                    Admin: ${t.assignedAdmin} • ${t.robux} Robux (${t.coins} Coins)
                </div>
            `;
            ticketList.appendChild(div);
        });
    });
}

btnBackToTicketList.addEventListener("click", () => {
    playClickSound();
    renderTicketsList();
});

function openSingleTicket(ticketId) {
    db.ref(`tickets/${ticketId}`).on("value", (snapshot) => {
        const ticket = snapshot.val();
        if (!ticket) {
            renderTicketsList();
            return;
        }

        if (!isAdmin && ticket.owner.toLowerCase() !== currentUsername.toLowerCase()) {
            alert("You do not have permission to access this ticket!");
            return;
        }

        currentActiveTicketId = ticketId;
        ticketListView.classList.add("hidden-tab");
        ticketChatView.classList.remove("hidden-tab");
        activeTicketTitle.textContent = `#${ticket.id} (${ticket.owner})`;
        renderTicketMessages(ticket);
    });
}

function renderTicketMessages(ticket) {
    ticketChatMessages.innerHTML = "";
    const msgs = ticket.messages || [];
    msgs.forEach(msg => {
        const div = document.createElement("div");
        div.className = `chat-msg ${msg.isSystem ? 'system-msg' : ''}`;

        if (msg.isSystem) {
            div.innerHTML = `<strong>[SYSTEM]:</strong> ${msg.text}`;
        } else {
            const isAdminSender = msg.isAdmin || adminList.includes(msg.sender.toLowerCase());
            div.innerHTML = `
                <div class="chat-author ${isAdminSender ? 'admin-author' : ''}">
                    <strong>${msg.sender}</strong>
                    ${isAdminSender ? '<span class="admin-badge">ADMIN</span>' : ''}
                    <span class="chat-time">${msg.time}</span>
                </div>
                <div class="chat-text">${msg.text}</div>
            `;
        }
        ticketChatMessages.appendChild(div);
    });
    ticketChatMessages.scrollTop = ticketChatMessages.scrollHeight;
}

sendTicketChatBtn.addEventListener("click", handleSendTicketMessage);
ticketChatInput.addEventListener("keypress", (e) => { if (e.key === "Enter") handleSendTicketMessage(); });

function handleSendTicketMessage() {
    playClickSound();
    const text = ticketChatInput.value.trim();
    if (!text || !currentActiveTicketId) return;

    db.ref(`tickets/${currentActiveTicketId}`).once("value", (snapshot) => {
        const ticket = snapshot.val();
        if (!ticket) return;

        const timeStr = new Date().toTimeString().split(' ')[0].substring(0, 5);
        let msgs = ticket.messages || [];

        if (text.startsWith("/")) {
            if (!isAdmin) {
                msgs.push({ sender: "System", text: "❌ Only Admins can use commands!", isSystem: true, time: timeStr });
                db.ref(`tickets/${currentActiveTicketId}/messages`).set(msgs);
                ticketChatInput.value = "";
                return;
            }

            const parts = text.split(" ");
            const command = parts[0].toLowerCase();

            if (command === "/sc" && parts[1] && parts[1].toLowerCase() === "dp") {
                const targetUser = ticket.owner;
                const depositCoins = ticket.coins;

                db.ref(`balances/${targetUser.toLowerCase()}`).once("value", (balSnap) => {
                    let targetBal = balSnap.val() !== null ? parseFloat(balSnap.val()) : 0.00;
                    targetBal += depositCoins;
                    db.ref(`balances/${targetUser.toLowerCase()}`).set(targetBal);
                });

                db.ref(`deposit_history/${targetUser.toLowerCase()}`).push({
                    type: "DEPOSIT",
                    coins: depositCoins,
                    robux: ticket.robux,
                    time: timeStr
                });

                db.ref(`tickets/${currentActiveTicketId}`).remove();
                alert(`Deposit successful! +${depositCoins} Coins added to ${targetUser}'s account.`);
                renderTicketsList();
                ticketChatInput.value = "";
                return;
            } else if (command === "/close" && parts[1] && parts[1].toLowerCase() === "ticket") {
                db.ref(`tickets/${currentActiveTicketId}`).remove();
                alert("Ticket closed by admin.");
                renderTicketsList();
                ticketChatInput.value = "";
                return;
            } else {
                msgs.push({ sender: "System", text: "❌ Unknown command!", isSystem: true, time: timeStr });
            }
        } else {
            msgs.push({
                sender: currentUsername,
                text: text,
                isAdmin: isAdmin,
                isSystem: false,
                time: timeStr
            });
        }

        db.ref(`tickets/${currentActiveTicketId}/messages`).set(msgs);
        ticketChatInput.value = "";
    });
}

db.ref("recent_flips").limitToLast(20).on("value", (snapshot) => {
    const data = snapshot.val() || {};
    const flipsArray = Object.values(data).reverse();
    renderHistory(flipsArray);
});

function renderHistory(flips) {
    historyList.innerHTML = "";
    if (!flips || flips.length === 0) {
        historyList.innerHTML = `<p style="text-align:center; font-size:12px; color:#64748b; margin-top:20px;">No recent flips.</p>`;
        return;
    }

    flips.slice(0, 10).forEach(item => {
        const div = document.createElement("div");
        div.className = "history-item";
        div.innerHTML = `
            <div class="history-left">
                <img src="${item.avatar || DEFAULT_AVATAR_URL}" class="history-avatar" alt="Avatar" title="${item.user}">
                <div class="history-meta"><strong>${item.choice}</strong><small>${item.time}</small></div>
            </div>
            <div class="history-right">
                <div class="amount ${item.win ? 'win' : 'loss'}">${item.win ? '+' : ''}${item.profit}🪙</div>
                <div class="bet-val">Bet: ${item.bet}</div>
            </div>
        `;
        historyList.appendChild(div);
    });

    if (statTotalFlips) statTotalFlips.textContent = flips.length;
    let totalWonSum = flips.filter(f => f.win).reduce((sum, f) => sum + f.profit, 0);
    if (statTotalWon) statTotalWon.textContent = `${totalWonSum.toLocaleString()} 🪙`;
    let totalLostSum = flips.filter(f => !f.win).reduce((sum, f) => sum + Math.abs(f.profit), 0);
    if (statTotalLost) statTotalLost.textContent = `${totalLostSum.toLocaleString()} 🪙`;
}

function renderPersonalHistoryPage() {
    personalHistoryPageList.innerHTML = "";
    db.ref(`deposit_history/${currentUsername.toLowerCase()}`).on("value", (snapshot) => {
        const data = snapshot.val() || {};
        const userDeposits = Object.values(data).reverse();

        if (userDeposits.length === 0) {
            personalHistoryPageList.innerHTML = `<p style="text-align:center; font-size:14px; color:#64748b; margin-top:40px;">No deposit history found.</p>`;
            return;
        }

        userDeposits.forEach(item => {
            const div = document.createElement("div");
            div.className = "history-item";
            div.innerHTML = `
                <div class="history-left">
                    <div class="history-badge deposit"><i class="fa-solid fa-arrow-down-long"></i></div>
                    <div class="history-meta"><strong>DEPOSIT SUCCESSFUL</strong><small>${item.time}</small></div>
                </div>
                <div class="history-right">
                    <div class="amount deposit">+${item.coins} 🪙</div>
                    <div class="bet-val">${item.robux} Robux</div>
                </div>
            `;
            personalHistoryPageList.appendChild(div);
        });
    });
}

updateTicketsTabVisibility();

db.ref("global_chat").limitToLast(50).on("value", (snapshot) => {
    const data = snapshot.val() || {};
    chatMessages.innerHTML = "";

    Object.values(data).forEach(msg => {
        const div = document.createElement("div");
        div.className = `chat-msg ${msg.isSystem ? 'system-msg' : ''}`;

        if (msg.isSystem) {
            div.innerHTML = `<strong>[SYSTEM]:</strong> ${msg.text}`;
        } else {
            const isAdminSender = msg.isAdmin || adminList.includes(msg.sender.toLowerCase());
            div.innerHTML = `
                <div class="chat-author ${isAdminSender ? 'admin-author' : ''}">
                    <strong>${msg.sender}</strong>
                    ${isAdminSender ? '<span class="admin-badge">ADMIN</span>' : ''}
                    <span class="chat-time">${msg.time}</span>
                </div>
                <div class="chat-text">${msg.text}</div>
            `;
        }
        chatMessages.appendChild(div);
    });
    chatMessages.scrollTop = chatMessages.scrollHeight;
});

function handleSendMessage() {
    playClickSound();
    const text = chatInput.value.trim();
    if (!text) return;

    const timeStr = new Date().toTimeString().split(' ')[0].substring(0, 5);

    if (text.startsWith("/")) {
        const parts = text.split(" ");
        const command = parts[0].toLowerCase();

        if (command === "/show" && parts[1] && parts[1].toLowerCase() === "balance") {
            const targetUser = parts[2];
            if (targetUser) {
                db.ref(`balances/${targetUser.toLowerCase()}`).once("value", (snap) => {
                    const targetBal = snap.val() !== null ? parseFloat(snap.val()) : 0.00;
                    db.ref("global_chat").push({
                        sender: "System",
                        text: `📊 Balance Info: Player ${targetUser} has ${targetBal.toLocaleString()} 🪙 coins.`,
                        isSystem: true,
                        time: timeStr
                    });
                });
            }
        } else {
            if (!isAdmin) {
                db.ref("global_chat").push({ sender: "System", text: "❌ Only Admins can use admin commands!", isSystem: true, time: timeStr });
                chatInput.value = "";
                return;
            }

            if (command === "/ban") {
                const targetUser = parts[1];
                if (targetUser) {
                    db.ref("banned_users").once("value", (snap) => {
                        let currentBanned = snap.val() || [];
                        if (!currentBanned.includes(targetUser.toLowerCase())) {
                            currentBanned.push(targetUser.toLowerCase());
                            db.ref("banned_users").set(currentBanned);
                        }
                    });
                    db.ref("global_chat").push({ sender: "System", text: `🚫 [ADMIN] ${targetUser} has been banned!`, isSystem: true, time: timeStr });
                }
            } else if (command === "/unban") {
                const targetUser = parts[1];
                if (targetUser) {
                    db.ref("banned_users").once("value", (snap) => {
                        let currentBanned = snap.val() || [];
                        currentBanned = currentBanned.filter(u => u !== targetUser.toLowerCase());
                        db.ref("banned_users").set(currentBanned);
                    });
                    db.ref("global_chat").push({ sender: "System", text: `✅ [ADMIN] ${targetUser} has been unbanned!`, isSystem: true, time: timeStr });
                }
            } else if (command === "/add" && parts[1] && parts[1].toLowerCase() === "c") {
                const amount = parseFloat(parts[2]);
                const targetUser = parts[3];

                if (targetUser && !isNaN(amount)) {
                    db.ref(`balances/${targetUser.toLowerCase()}`).once("value", (snap) => {
                        let targetBal = snap.val() !== null ? parseFloat(snap.val()) : 0.00;
                        targetBal += amount;
                        db.ref(`balances/${targetUser.toLowerCase()}`).set(targetBal);
                    });
                    db.ref("global_chat").push({ sender: "System", text: `💰 [ADMIN] Added +${amount} Coins to ${targetUser}!`, isSystem: true, time: timeStr });
                }
            } else if (command === "/clear") {
                db.ref("global_chat").remove();
            }
        }
    } else {
        db.ref("global_chat").push({
            sender: currentUsername,
            text: text,
            isAdmin: isAdmin,
            isSystem: false,
            time: timeStr
        });
    }

    chatInput.value = "";
}

sendChatBtn.addEventListener("click", handleSendMessage);
chatInput.addEventListener("keypress", (e) => { if (e.key === "Enter") handleSendMessage(); });

const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
function getAudioContext() {
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
}

function playClickSound() {
    try {
        const ctx = getAudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(400, ctx.currentTime);
        gain.gain.setValueAtTime(0.02, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.05);
    } catch (e) {}
}

function playFlipSound() {
    try {
        const ctx = getAudioContext();
        let count = 0;
        const interval = setInterval(() => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine'; osc.frequency.setValueAtTime(700 + Math.random() * 500, ctx.currentTime);
            gain.gain.setValueAtTime(0.04, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(); osc.stop(ctx.currentTime + 0.05);
            count++; if (count > 12) clearInterval(interval);
        }, 80);
    } catch (e) {}
}

function playWinSound() {
    try {
        const ctx = getAudioContext();
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, index) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle'; osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.08);
            gain.gain.setValueAtTime(0.08, ctx.currentTime + index * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.08 + 0.2);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(ctx.currentTime + index * 0.08); osc.stop(ctx.currentTime + index * 0.08 + 0.2);
        });
    } catch (e) {}
}

function playLossSound() {
    try {
        const ctx = getAudioContext();
        const notes = [280, 220, 160];
        notes.forEach((freq, index) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sawtooth'; osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.1);
            gain.gain.setValueAtTime(0.06, ctx.currentTime + index * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.1 + 0.2);
            osc.connect(gain); gain.connect(ctx.destination);
            osc.start(ctx.currentTime + index * 0.1); osc.stop(ctx.currentTime + index * 0.1 + 0.2);
        });
    } catch (e) {}
}

let selectedChoice = "HEADS";
headsCard.addEventListener("click", () => { playClickSound(); selectedChoice = "HEADS"; headsCard.classList.add("active"); tailsCard.classList.remove("active"); });
tailsCard.addEventListener("click", () => { playClickSound(); selectedChoice = "TAILS"; tailsCard.classList.add("active"); headsCard.classList.remove("active"); });

[btnMin, btnHalf, btnDouble, btnMax].forEach(btn => { if(btn) btn.addEventListener("click", () => playClickSound()); });
btnMin.addEventListener("click", () => betAmountInput.value = 1);
btnHalf.addEventListener("click", () => betAmountInput.value = Math.max(1, Math.floor(parseInt(betAmountInput.value || 0) / 2)));
btnDouble.addEventListener("click", () => betAmountInput.value = parseInt(betAmountInput.value || 0) * 2);
btnMax.addEventListener("click", () => betAmountInput.value = Math.floor(currentBalance));

let isFlipping = false;
let currentRotation = 0;

flipButton.addEventListener("click", () => {
    playClickSound();
    const betAmount = parseFloat(betAmountInput.value);

    if (isNaN(betAmount) || betAmount <= 0) {
        gameMessage.style.color = "#ef4444";
        gameMessage.textContent = "Please enter a valid bet amount!";
        return;
    }

    if (betAmount > currentBalance) {
        gameMessage.style.color = "#ef4444";
        gameMessage.textContent = "Insufficient balance!";
        return;
    }

    if (isFlipping) return;

    isFlipping = true;
    flipButton.disabled = true;
    gameMessage.style.color = "#2563eb";
    gameMessage.textContent = "Flipping coin...";
    playFlipSound();

    const isPlayerWinning = Math.random() < 0.50;
    const outcome = isPlayerWinning ? selectedChoice : (selectedChoice === "HEADS" ? "TAILS" : "HEADS");

    const extraTurns = (Math.floor(Math.random() * 4) + 5) * 360;
    const targetDeg = outcome === "HEADS" ? 0 : 180;
    currentRotation += extraTurns + targetDeg;
    coinElement.style.transform = `rotateY(${currentRotation}deg)`;

    setTimeout(() => {
        const isWin = selectedChoice === outcome;
        if (isWin) {
            currentBalance += betAmount;
            gameMessage.style.color = "#22c55e";
            gameMessage.textContent = `YOU WON! (${outcome})`;
            playWinSound();
        } else {
            currentBalance -= betAmount;
            gameMessage.style.color = "#ef4444";
            gameMessage.textContent = `YOU LOST! (${outcome})`;
            playLossSound();
        }

        updateBalanceInDB(currentBalance);
        const timeStr = new Date().toTimeString().split(' ')[0];

        db.ref("recent_flips").push({
            user: currentUsername,
            avatar: savedAvatar,
            choice: outcome,
            win: isWin,
            profit: isWin ? betAmount : -betAmount,
            bet: betAmount,
            time: timeStr
        });

        isFlipping = false;
        flipButton.disabled = false;
    }, 1000);
});

logoutButton.addEventListener("click", () => {
    playClickSound();
    localStorage.removeItem("mornat_logged_in");
    window.location.href = "index.html";
});