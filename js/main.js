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

window.setDeadlineMinutes = setDeadlineMinutes;
