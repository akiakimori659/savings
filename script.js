let balance = Number(localStorage.getItem('balance')) || 0;
let historyLog = JSON.parse(localStorage.getItem('historyLog')) || [];
let withdrawalCount = Number(localStorage.getItem('withdrawalCount')) || 0;
let lastResetMonth = localStorage.getItem('lastResetMonth'); // 最後にリセットした「月」を保存
// --- データの読み込み（既存のコードに追加） ---
let targetAmount = Number(localStorage.getItem('targetAmount')) || 10000; // デフォルト目標1万円

// 保存関数を更新
function saveData() {
    localStorage.setItem('balance', balance);
    localStorage.setItem('historyLog', JSON.stringify(historyLog));
    localStorage.setItem('withdrawalCount', withdrawalCount);
    localStorage.setItem('lastResetMonth', currentMonth);
    localStorage.setItem('targetAmount', targetAmount); // 追加
}
// --- 月次リセット機能の追加 ---
const now = new Date();
const currentMonth = `${now.getFullYear()}-${now.getMonth() + 1}`; // "2023-10" のような形式

if (lastResetMonth !== currentMonth) {
    // 月が変わっていたら回数をリセット
    withdrawalCount = 0;
    localStorage.setItem('withdrawalCount', 0);
    localStorage.setItem('lastResetMonth', currentMonth);
    console.log("新月になったため、引き出し回数をリセットしました。");
}
// 既存の saveData 等はそのまま、addLog を拡張
function addLog(type, amount, memo = "") {
    const now = new Date();
    const dateStr = `${now.getMonth()+1}/${now.getDate()} ${now.getHours()}:${now.getMinutes()}`;
    
    // 5000円超えの場合はタイプ名に「(高額)」を付与して目立たせる
    const displayType = (type === '引き出し' && amount > 5000) ? '高額引き出し' : type;

    historyLog.unshift({ type: displayType, amount, date: dateStr, memo });
    if (historyLog.length > 30) historyLog.pop();
}

// 目標リセット関数
function resetTarget() {
    targetAmount = 10000; // 初期値（例:1万円）に戻す
    saveData();
}
try {
    const savedLog = localStorage.getItem('historyLog');
    historyLog = savedLog ? JSON.parse(savedLog) : [];
} catch (e) {
    console.error("履歴データの読み込みに失敗しました");
    historyLog = [];
}

const ADMIN_ID = "2014akiaki659"; 
const ADMIN_PASS = "morimori0414";
// 共通：ログインチェック
function checkAuth() {
    if (!sessionStorage.getItem('isLoggedIn') && 
        !window.location.pathname.includes('login.html') && 
        !window.location.pathname.includes('register.html')) {
        window.location.href = 'login.html';
    }
}
// index.html専用：グラフ描画
function initChart() {
    const canvas = document.getElementById('balanceChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const ctx = canvas.getContext('2d');
    
    // 残高の推移を計算
    let tempBalance = 0;
    const sortedLogs = [...historyLog].reverse();
    const balanceFlow = sortedLogs.map(log => {
        tempBalance += (log.type === '預金' ? log.amount : -log.amount);
        return tempBalance;
    });
    const labels = sortedLogs.map(log => log.date);

    if (window.myChart) window.myChart.destroy();

    window.myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels.length > 0 ? labels : ["開始"],
            datasets: [{ 
                data: balanceFlow.length > 0 ? balanceFlow : [0],
                borderColor: '#0071e3',
                backgroundColor: 'rgba(0, 113, 227, 0.05)',
                fill: true,
                tension: 0.3
            }]
        },
        options: { 
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        }
    });
}