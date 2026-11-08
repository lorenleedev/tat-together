// 주문 페이지

let orderId = null;
let myItems = [];
let viewMode = 'list';
let deadlineInterval = null;
let selectedMenuItem = null;
let selectedOptions = { temperature: null, decaf: false, oatMilk: false };
let currentCategory = 'coffee';
let lastRouletteTime = null;
let rouletteInProgress = false;

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  orderId = params.get('id');

  if (!orderId) {
    alert('잘못된 접근입니다.');
    window.location.href = '/';
    return;
  }

  loadMyItems();
  loadNickname();
  loadOrderInfo();
  listenToOrders();
  listenToRoulette();
  initMenuSelector();

  document.getElementById('addOrderBtn').addEventListener('click', handleAddOrder);

  document.getElementById('nickname').addEventListener('input', function () {
    this.classList.remove('input-error');
    document.getElementById('nicknameError').classList.remove('visible');
  });
});

// 메뉴 선택기 초기화
function initMenuSelector() {
  renderCategoryTabs();
  renderMenuItems(currentCategory);
}

// 카테고리 탭 렌더링
function renderCategoryTabs() {
  const tabsContainer = document.getElementById('categoryTabs');
  tabsContainer.innerHTML = '';

  Object.entries(MENU_DATA).forEach(([key, category]) => {
    const tab = document.createElement('button');
    tab.className = `category-tab ${key === currentCategory ? 'active' : ''}`;
    tab.textContent = category.name;
    tab.onclick = () => {
      currentCategory = key;
      document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderMenuItems(key);
    };
    tabsContainer.appendChild(tab);
  });
}

// 메뉴 아이템 렌더링
function renderMenuItems(categoryKey) {
  const container = document.getElementById('menuItems');
  const category = MENU_DATA[categoryKey];
  container.innerHTML = '';

  category.items.forEach(item => {
    const div = document.createElement('div');
    div.className = 'menu-item';
    div.innerHTML = `
      <div class="menu-item-name">${item.name}</div>
      <div class="menu-item-price">${formatPrice(item.price)}원</div>
      <div class="menu-item-options">${item.options}</div>
    `;
    div.onclick = () => selectMenuItem(item, div);
    container.appendChild(div);
  });
}

// 메뉴 아이템 선택
function selectMenuItem(item, element) {
  // 이전 선택 해제
  document.querySelectorAll('.menu-item').forEach(el => el.classList.remove('selected'));
  element.classList.add('selected');

  selectedMenuItem = item;
  selectedOptions = { temperature: null, decaf: false, oatMilk: false };

  // 온도가 하나로 고정된 메뉴는 자동 선택
  if (item.options === 'ICE') {
    selectedOptions.temperature = 'ICE';
  } else if (item.options === 'HOT') {
    selectedOptions.temperature = 'HOT';
  }

  // 선택 정보 표시
  const selectedEl = document.getElementById('selectedMenu');
  selectedEl.classList.remove('hidden');

  document.getElementById('selectedName').textContent = item.name;
  updateSelectedPrice();

  // 옵션 버튼 렌더링
  renderOptions(item);

  // 온도 선택 필요하면 버튼 비활성화
  updateAddButtonState();
}

// 옵션 버튼 렌더링
function renderOptions(item) {
  const container = document.getElementById('menuOptions');
  container.innerHTML = '';

  // 온도 선택 (HOT/ICE)
  if (item.options === 'HOT/ICE') {
    const tempDiv = document.createElement('div');
    tempDiv.className = 'temp-options';

    const hotBtn = document.createElement('button');
    hotBtn.className = 'temp-btn';
    hotBtn.textContent = '🔥 HOT';
    hotBtn.onclick = () => {
      selectedOptions.temperature = 'HOT';
      document.querySelectorAll('.temp-btn').forEach(b => b.classList.remove('active'));
      hotBtn.classList.add('active');
      updateAddButtonState();
    };

    const iceBtn = document.createElement('button');
    iceBtn.className = 'temp-btn';
    iceBtn.textContent = '🧊 ICE';
    iceBtn.onclick = () => {
      selectedOptions.temperature = 'ICE';
      document.querySelectorAll('.temp-btn').forEach(b => b.classList.remove('active'));
      iceBtn.classList.add('active');
      updateAddButtonState();
    };

    tempDiv.appendChild(hotBtn);
    tempDiv.appendChild(iceBtn);
    container.appendChild(tempDiv);
  } else if (item.options === 'ICE') {
    const iceOnly = document.createElement('div');
    iceOnly.className = 'temp-notice';
    iceOnly.textContent = '🧊 ICE ONLY';
    container.appendChild(iceOnly);
  } else if (item.options === 'HOT') {
    const hotOnly = document.createElement('div');
    hotOnly.className = 'temp-notice';
    hotOnly.textContent = '🔥 HOT ONLY';
    container.appendChild(hotOnly);
  }

  // 추가 옵션 컨테이너
  const extraOptions = document.createElement('div');
  extraOptions.className = 'extra-options';

  // 커피 카테고리나 시그니처면 디카페인 옵션
  if (currentCategory === 'coffee' || currentCategory === 'signature') {
    const decafBtn = document.createElement('button');
    decafBtn.className = 'option-btn';
    decafBtn.textContent = '디카페인 (+500)';
    decafBtn.onclick = () => {
      selectedOptions.decaf = !selectedOptions.decaf;
      decafBtn.classList.toggle('active', selectedOptions.decaf);
      updateSelectedPrice();
    };
    extraOptions.appendChild(decafBtn);
  }

  // 오트밀 우유 옵션
  const oatBtn = document.createElement('button');
  oatBtn.className = 'option-btn';
  oatBtn.textContent = '오트밀 우유 (+500)';
  oatBtn.onclick = () => {
    selectedOptions.oatMilk = !selectedOptions.oatMilk;
    oatBtn.classList.toggle('active', selectedOptions.oatMilk);
    updateSelectedPrice();
  };
  extraOptions.appendChild(oatBtn);

  container.appendChild(extraOptions);
}

// 추가 버튼 상태 업데이트
function updateAddButtonState() {
  const btn = document.getElementById('addOrderBtn');
  if (!selectedMenuItem) {
    btn.disabled = true;
    return;
  }
  // HOT/ICE 선택이 필요한 메뉴인데 선택 안했으면 비활성화
  if (selectedMenuItem.options === 'HOT/ICE' && !selectedOptions.temperature) {
    btn.disabled = true;
    return;
  }
  btn.disabled = false;
}

// 선택된 메뉴 가격 업데이트
function updateSelectedPrice() {
  let price = selectedMenuItem.price;
  if (selectedOptions.decaf) price += 500;
  if (selectedOptions.oatMilk) price += 500;
  document.getElementById('selectedPrice').textContent = formatPrice(price) + '원';
}

// 닉네임 로드 (localStorage 사용)
function loadNickname() {
  const nickname = localStorage.getItem('tat_nickname');
  if (nickname) {
    document.getElementById('nickname').value = nickname;
  }
}

// 내 아이템 로드 (localStorage 사용)
function loadMyItems() {
  try {
    const items = localStorage.getItem(`myItems_${orderId}`);
    if (items) {
      myItems = JSON.parse(items);
      if (!Array.isArray(myItems)) {
        myItems = [];
      }
    }
  } catch (e) {
    myItems = [];
  }
}

function saveMyItems() {
  try {
    localStorage.setItem(`myItems_${orderId}`, JSON.stringify(myItems));
  } catch (e) {
    console.error('Failed to save myItems:', e);
  }
}

// 주문 정보 로드
async function loadOrderInfo() {
  try {
    const snapshot = await database.ref(`orders/${orderId}`).once('value');
    const data = snapshot.val();

    if (!data) {
      document.querySelector('.container').classList.add('hidden');
      document.getElementById('destroyedView').classList.remove('hidden');
      return;
    }

    document.title = `텟어텟 - 주문하기`;

    const timerEl = document.getElementById('deadlineTimer');
    if (data.deadline && data.deadline > Date.now()) {
      startDeadlineTimer(data.deadline);
    } else if (data.deadline && data.deadline <= Date.now()) {
      timerEl.textContent = '마감됨';
      timerEl.classList.add('expired');
    } else {
      timerEl.textContent = '';
      timerEl.classList.add('hidden');
    }
  } catch (error) {
    console.error('주문 정보 로드 실패:', error);
  }
}

// 마감 타이머
function startDeadlineTimer(deadline) {
  updateDeadlineDisplay(deadline);
  deadlineInterval = setInterval(() => {
    updateDeadlineDisplay(deadline);
  }, 1000);
}

function updateDeadlineDisplay(deadline) {
  const timerEl = document.getElementById('deadlineTimer');
  if (!timerEl) return;

  const now = Date.now();
  const remaining = deadline - now;

  if (remaining <= 0) {
    timerEl.textContent = '마감됨';
    timerEl.classList.add('expired');
    if (deadlineInterval) clearInterval(deadlineInterval);
    return;
  }

  const deadlineDate = new Date(deadline);
  const month = deadlineDate.getMonth() + 1;
  const day = deadlineDate.getDate();
  const hours = deadlineDate.getHours();
  const minutes = String(deadlineDate.getMinutes()).padStart(2, '0');

  const remainHours = Math.floor(remaining / (1000 * 60 * 60));
  const remainMinutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
  const remainSeconds = Math.floor((remaining % (1000 * 60)) / 1000);

  let remainText = '';
  if (remainHours > 0) {
    remainText = `${remainHours}시간 ${remainMinutes}분 ${remainSeconds}초`;
  } else if (remainMinutes > 0) {
    remainText = `${remainMinutes}분 ${remainSeconds}초`;
  } else {
    remainText = `${remainSeconds}초`;
  }

  timerEl.textContent = `🔔 ${month}월 ${day}일 ${hours}시 ${minutes}분 마감 (${remainText} 남음)`;
}

// 주문 목록 리스닝
function listenToOrders() {
  database.ref(`orders/${orderId}/items`).on('value', (snapshot) => {
    const items = snapshot.val() || {};
    renderCurrentView(items);
    updateSummary(items);
  });
}

// 주문 추가
async function handleAddOrder() {
  const nicknameInput = document.getElementById('nickname');
  const nicknameError = document.getElementById('nicknameError');
  const nickname = nicknameInput.value.trim();

  if (!nickname) {
    nicknameInput.classList.add('input-error');
    nicknameError.classList.add('visible');
    nicknameInput.focus();
    return;
  }

  nicknameInput.classList.remove('input-error');
  nicknameError.classList.remove('visible');

  if (!selectedMenuItem) {
    alert('메뉴를 선택해주세요.');
    return;
  }

  let menuName = selectedMenuItem.name;
  let price = selectedMenuItem.price;

  // 온도 추가
  if (selectedOptions.temperature) {
    menuName += ` (${selectedOptions.temperature})`;
  }

  if (selectedOptions.decaf) {
    menuName += ' +디카페인';
    price += 500;
  }
  if (selectedOptions.oatMilk) {
    menuName += ' +오트밀';
    price += 500;
  }

  try {
    localStorage.setItem('tat_nickname', nickname);

    const newRef = await database.ref(`orders/${orderId}/items`).push({
      nickname,
      menu: menuName,
      price,
      createdAt: Date.now()
    });

    myItems.push(newRef.key);
    saveMyItems();

    // 선택 초기화
    selectedMenuItem = null;
    selectedOptions = { temperature: null, decaf: false, oatMilk: false };
    document.getElementById('nickname').value = '';
    document.getElementById('selectedMenu').classList.add('hidden');
    document.querySelectorAll('.menu-item').forEach(el => el.classList.remove('selected'));
    document.getElementById('addOrderBtn').disabled = true;
  } catch (error) {
    console.error('주문 추가 실패:', error);
    alert('주문 추가에 실패했습니다.');
  }
}

// 렌더링 함수들
function renderCurrentView(items) {
  if (viewMode === 'menu') {
    renderMenuView(items);
  } else if (viewMode === 'person') {
    renderPersonView(items);
  } else {
    renderOrderList(items);
  }
}

function renderOrderList(items) {
  const list = document.getElementById('orderList');
  const emptyMessage = document.getElementById('emptyMessage');
  list.innerHTML = '';

  const entries = Object.entries(items);
  if (entries.length === 0) {
    emptyMessage.classList.remove('hidden');
    return;
  }
  emptyMessage.classList.add('hidden');

  entries.sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0));

  entries.forEach(([itemId, item]) => {
    const li = document.createElement('li');
    li.className = 'order-item';

    li.innerHTML = `
      <div class="order-info">
        <span class="order-nickname">${escapeHtml(item.nickname)}</span>
        <span class="order-menu">${escapeHtml(item.menu)}</span>
      </div>
      <span class="order-price">${formatPrice(item.price)}원</span>
      <button class="btn btn-danger" onclick="deleteOrder('${itemId}')">삭제</button>
    `;
    list.appendChild(li);
  });
}

function renderMenuView(items) {
  const list = document.getElementById('orderList');
  const emptyMessage = document.getElementById('emptyMessage');
  list.innerHTML = '';

  const entries = Object.values(items);
  if (entries.length === 0) {
    emptyMessage.classList.remove('hidden');
    return;
  }
  emptyMessage.classList.add('hidden');

  const menuCount = {};
  entries.forEach(item => {
    menuCount[item.menu] = (menuCount[item.menu] || 0) + 1;
  });

  Object.entries(menuCount).forEach(([menu, count]) => {
    const li = document.createElement('li');
    li.className = 'order-item menu-summary-item';
    li.innerHTML = `
      <span class="menu-name">${escapeHtml(menu)}</span>
      <span class="menu-count">x${count}</span>
    `;
    list.appendChild(li);
  });
}

function renderPersonView(items) {
  const list = document.getElementById('orderList');
  const emptyMessage = document.getElementById('emptyMessage');
  list.innerHTML = '';

  const entries = Object.values(items);
  if (entries.length === 0) {
    emptyMessage.classList.remove('hidden');
    return;
  }
  emptyMessage.classList.add('hidden');

  const personOrders = {};
  entries.forEach(item => {
    if (!personOrders[item.nickname]) {
      personOrders[item.nickname] = [];
    }
    personOrders[item.nickname].push(item.menu);
  });

  Object.entries(personOrders).forEach(([nickname, menus]) => {
    const li = document.createElement('li');
    li.className = 'order-item person-summary-item';
    li.innerHTML = `
      <span class="person-nickname">${escapeHtml(nickname)}</span>
      <span class="person-menus">${menus.map(m => escapeHtml(m)).join(', ')}</span>
    `;
    list.appendChild(li);
  });
}

function setViewMode(mode) {
  viewMode = mode;
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === mode);
  });
  database.ref(`orders/${orderId}/items`).once('value').then(snapshot => {
    const items = snapshot.val() || {};
    renderCurrentView(items);
  });
}

// 합계 업데이트
function updateSummary(items) {
  const entries = Object.values(items);
  const totalPeople = entries.length;
  const totalPrice = entries.reduce((sum, item) => sum + (item.price || 0), 0);
  const discountPrice = totalPrice - (totalPeople * 1500); // 패파할인 1500원/잔
  const perPerson = totalPeople > 0 ? Math.ceil(totalPrice / totalPeople) : 0;

  document.getElementById('totalPeople').textContent = `${totalPeople}명`;
  document.getElementById('totalPrice').textContent = `${formatPrice(totalPrice)}원`;
  document.getElementById('discountPrice').textContent = `${formatPrice(discountPrice)}원`;
  document.getElementById('perPerson').textContent = `${formatPrice(perPerson)}원`;
}

// 주문 삭제
async function deleteOrder(itemId) {
  if (!confirm('이 주문을 삭제하시겠습니까?')) return;

  try {
    await database.ref(`orders/${orderId}/items/${itemId}`).remove();
    myItems = myItems.filter(id => id !== itemId);
    saveMyItems();
  } catch (error) {
    console.error('주문 삭제 실패:', error);
    alert('주문 삭제에 실패했습니다.');
  }
}

// 주문 폭파
async function destroyOrder() {
  const confirmText = prompt('정말 이 주문을 폭파하시겠습니까?\n확인하려면 "폭파"를 입력하세요.');
  if (confirmText !== '폭파') return;

  try {
    await database.ref(`orders/${orderId}`).remove();
    document.querySelector('.container').classList.add('hidden');
    document.getElementById('destroyedView').classList.remove('hidden');
  } catch (error) {
    console.error('주문 폭파 실패:', error);
    alert('주문 폭파에 실패했습니다.');
  }
}

// 유틸리티
function formatPrice(price) {
  return price.toLocaleString('ko-KR');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 결제자 룰렛 - 실시간 공유
function listenToRoulette() {
  database.ref(`orders/${orderId}/roulette`).once('value', (initialSnapshot) => {
    const initialData = initialSnapshot.val();
    if (initialData && initialData.startedAt) {
      lastRouletteTime = initialData.startedAt;
      // 이전 결과를 애니메이션 없이 표시
      showRouletteResult(initialData.winner);
    } else {
      lastRouletteTime = 0;
    }

    // 실시간 리스닝 시작
    database.ref(`orders/${orderId}/roulette`).on('value', (snapshot) => {
      const data = snapshot.val();
      if (!data || !data.startedAt) return;

      if (data.startedAt > lastRouletteTime) {
        lastRouletteTime = data.startedAt;
        playRouletteAnimation(data.participants, data.winner);
      }
    });
  });
}

// 이전 결과 표시 (페이지 로드 시)
function showRouletteResult(winner) {
  const resultEl = document.getElementById('rouletteResult');
  const winnerEl = document.getElementById('winnerName');
  resultEl.classList.remove('hidden');
  winnerEl.textContent = `🎉 ${winner} 🎉`;
}

// 룰렛 애니메이션 (모든 클라이언트에서 동기 실행)
function playRouletteAnimation(participants, winner) {
  rouletteInProgress = true;

  const btn = document.querySelector('.btn-roulette');
  const resultEl = document.getElementById('rouletteResult');
  const winnerEl = document.getElementById('winnerName');

  btn.disabled = true;
  resultEl.classList.remove('hidden');
  winnerEl.classList.add('roulette-spinning');

  let count = 0;
  const totalSpins = 20 + Math.floor(Math.random() * 10);
  const spinInterval = setInterval(() => {
    const randomName = participants[Math.floor(Math.random() * participants.length)];
    winnerEl.textContent = randomName;
    count++;

    if (count >= totalSpins) {
      clearInterval(spinInterval);
      winnerEl.textContent = `🎉 ${winner} 🎉`;
      winnerEl.classList.remove('roulette-spinning');
      btn.disabled = false;
      rouletteInProgress = false;
      launchConfetti();
    }
  }, 100);
}

// 결제자 뽑기 버튼 클릭 → Firebase에 저장 → 모든 클라이언트에서 애니메이션
async function startRoulette() {
  if (rouletteInProgress) return;

  const snapshot = await database.ref(`orders/${orderId}/items`).once('value');
  const items = snapshot.val();

  if (!items || Object.keys(items).length === 0) {
    alert('주문이 없습니다!');
    return;
  }

  const participants = [...new Set(Object.values(items).map(item => item.nickname))];

  if (participants.length < 2) {
    alert('참여자가 2명 이상이어야 합니다!');
    return;
  }

  const winner = participants[Math.floor(Math.random() * participants.length)];

  await database.ref(`orders/${orderId}/roulette`).set({
    participants,
    winner,
    startedAt: Date.now()
  });
}

// Confetti 효과 - 화면 전체에서 폭발
function launchConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const confetti = [];
  const colors = ['#ff6b35', '#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#43e97b', '#ffd700'];

  // 화면 전체에서 폭발하는 confetti
  for (let i = 0; i < 200; i++) {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const angle = Math.random() * Math.PI * 2;
    const velocity = Math.random() * 15 + 5;

    confetti.push({
      x: centerX + (Math.random() - 0.5) * 100,
      y: centerY + (Math.random() - 0.5) * 100,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 5,
      r: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      gravity: 0.3,
      opacity: 1
    });
  }

  let animationFrame;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    confetti.forEach((c) => {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rotation * Math.PI / 180);
      ctx.globalAlpha = c.opacity;

      // 사각형 confetti
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.r / 2, -c.r / 2, c.r, c.r * 0.6);

      ctx.restore();

      // 물리 업데이트
      c.x += c.vx;
      c.y += c.vy;
      c.vy += c.gravity;
      c.vx *= 0.99;
      c.rotation += c.rotationSpeed;

      // 서서히 사라짐
      if (c.y > canvas.height * 0.7) {
        c.opacity -= 0.02;
      }
    });

    animationFrame = requestAnimationFrame(draw);
  }

  draw();

  // 3초 후 정리
  setTimeout(() => {
    cancelAnimationFrame(animationFrame);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, 3000);
}

// 전역 함수
window.setViewMode = setViewMode;
window.deleteOrder = deleteOrder;
window.destroyOrder = destroyOrder;
window.startRoulette = startRoulette;
