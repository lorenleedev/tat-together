// 주문 히스토리 페이지

document.addEventListener('DOMContentLoaded', () => {
  loadHistory();
});

async function loadHistory() {
  const listEl = document.getElementById('historyList');
  const emptyEl = document.getElementById('emptyHistory');
  const loadingEl = document.getElementById('loadingHistory');

  try {
    const snapshot = await database.ref('orders').once('value');
    const orders = snapshot.val();

    loadingEl.classList.add('hidden');

    if (!orders) {
      emptyEl.classList.remove('hidden');
      return;
    }

    const entries = Object.entries(orders)
      .filter(([, order]) => order.createdAt)
      .sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0));

    if (entries.length === 0) {
      emptyEl.classList.remove('hidden');
      return;
    }

    entries.forEach(([orderId, order]) => {
      const card = createOrderCard(orderId, order);
      listEl.appendChild(card);
    });
  } catch (error) {
    console.error('히스토리 로드 실패:', error);
    loadingEl.textContent = '불러오기에 실패했습니다.';
  }
}

function createOrderCard(orderId, order) {
  const card = document.createElement('div');
  card.className = 'history-card';

  const items = order.items ? Object.values(order.items) : [];
  const participants = [...new Set(items.map(item => item.nickname))];
  const totalPrice = items.reduce((sum, item) => sum + (item.price || 0), 0);

  // 날짜
  const date = new Date(order.createdAt);
  const dateStr = formatDate(date);

  // 메뉴별 집계
  const menuCount = {};
  items.forEach(item => {
    menuCount[item.menu] = (menuCount[item.menu] || 0) + 1;
  });

  // 룰렛 당첨자
  const winner = order.roulette ? order.roulette.winner : null;

  // 마감 상태
  let statusText = '';
  if (order.deadline) {
    statusText = order.deadline <= Date.now() ? '마감됨' : '진행중';
  }

  card.innerHTML = `
    <div class="history-card-header">
      <span class="history-date">${dateStr}</span>
      ${statusText ? `<span class="history-status ${statusText === '진행중' ? 'active' : ''}">${statusText}</span>` : ''}
    </div>
    <div class="history-participants">
      ${participants.map(p => `<span class="participant-tag">${escapeHtml(p)}</span>`).join('')}
    </div>
    <div class="history-menus">
      ${Object.entries(menuCount).map(([menu, count]) =>
        `<div class="history-menu-row">
          <span>${escapeHtml(menu)}</span>
          <span class="menu-qty">x${count}</span>
        </div>`
      ).join('')}
    </div>
    <div class="history-card-footer">
      <div class="history-summary">
        <span>${items.length}잔</span>
        <span class="history-total">${formatPrice(totalPrice)}원</span>
      </div>
      ${winner ? `<div class="history-winner">결제자: ${escapeHtml(winner)}</div>` : ''}
    </div>
    <a href="order.html?id=${orderId}" class="history-link">주문 보기 →</a>
  `;

  return card;
}

function formatDate(date) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  const weekday = weekdays[date.getDay()];
  return `${month}월 ${day}일 (${weekday}) ${hours}:${minutes}`;
}

function formatPrice(price) {
  return price.toLocaleString('ko-KR');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
