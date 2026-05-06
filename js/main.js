// 메인 페이지 - 주문 생성

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('createOrderForm');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const deadline = document.getElementById('deadline').value;

    try {
      // 고유 ID 생성
      const orderId = generateOrderId();

      // Firebase에 저장
      const orderData = {
        storeName: '텟어텟',
        createdAt: Date.now()
      };

      if (deadline) {
        orderData.deadline = new Date(deadline).getTime();
      }

      await database.ref(`orders/${orderId}`).set(orderData);

      // 주문 페이지로 이동
      window.location.href = `order.html?id=${orderId}`;
    } catch (error) {
      console.error('주문 생성 실패:', error);
      alert('주문 생성에 실패했습니다. 다시 시도해주세요.');
    }
  });
});

// 6자리 랜덤 ID 생성
function generateOrderId() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// 마감 시간 빠른 선택
function setDeadlineMinutes(minutes) {
  const deadlineInput = document.getElementById('deadline');
  const now = new Date();
  now.setMinutes(now.getMinutes() + minutes);

  // datetime-local 포맷으로 변환
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');

  deadlineInput.value = `${year}-${month}-${day}T${hours}:${mins}`;

  // 버튼 active 상태 업데이트
  document.querySelectorAll('.deadline-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  event.target.classList.add('active');

  updateDeadlinePreview();
}

// 마감 시간 미리보기
function updateDeadlinePreview() {
  const deadlineInput = document.getElementById('deadline');
  const preview = document.getElementById('deadlinePreview');

  if (!deadlineInput.value) {
    preview.textContent = '';
    return;
  }

  const deadline = new Date(deadlineInput.value);
  const month = deadline.getMonth() + 1;
  const day = deadline.getDate();
  const hours = deadline.getHours();
  const mins = String(deadline.getMinutes()).padStart(2, '0');

  preview.textContent = `📅 ${month}월 ${day}일 ${hours}시 ${mins}분 마감`;
}

document.addEventListener('DOMContentLoaded', () => {
  const deadlineInput = document.getElementById('deadline');
  if (deadlineInput) {
    deadlineInput.addEventListener('change', () => {
      document.querySelectorAll('.deadline-btn').forEach(btn => {
        btn.classList.remove('active');
      });
      updateDeadlinePreview();
    });
  }
});

// 최근 주문 3개 로드
async function loadRecentOrders() {
  const container = document.getElementById('recentOrders');
  if (!container) return;

  try {
    const snapshot = await database.ref('orders').orderByChild('createdAt').limitToLast(3).once('value');
    const orders = snapshot.val();

    if (!orders) return;

    const entries = Object.entries(orders)
      .filter(([, order]) => order.createdAt)
      .sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0));

    if (entries.length === 0) return;

    entries.forEach(([orderId, order]) => {
      const items = order.items ? Object.values(order.items) : [];
      const participants = [...new Set(items.map(item => item.nickname))];
      const totalPrice = items.reduce((sum, item) => sum + (item.price || 0), 0);
      const date = new Date(order.createdAt);
      const dateStr = formatDateShort(date);

      const isActive = !order.deadline || order.deadline > Date.now();

      const card = document.createElement('a');
      card.href = `order.html?id=${orderId}`;
      card.className = `recent-order-card${isActive ? ' active' : ''}`;

      card.innerHTML = `
        <div class="recent-order-top">
          <span class="recent-order-date">${dateStr}</span>
          ${isActive ? '<span class="recent-order-badge">🟢 주문 가능</span>' : '<span class="recent-order-badge closed">마감</span>'}
        </div>
        <div class="recent-order-participants">${participants.map(p => escapeHtml(p)).join(', ') || '참여자 없음'}</div>
        <div class="recent-order-bottom">
          <span class="recent-order-people">${participants.length}명</span>
          <span class="recent-order-price">${formatPrice(totalPrice)}원</span>
        </div>
      `;

      container.appendChild(card);
    });
  } catch (error) {
    console.error('최근 주문 로드 실패:', error);
  }
}

function formatDateShort(date) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${month}/${day} ${hours}:${minutes}`;
}

function formatPrice(price) {
  return price.toLocaleString('ko-KR');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', loadRecentOrders);

window.setDeadlineMinutes = setDeadlineMinutes;
