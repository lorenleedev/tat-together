// 텟어텟 메뉴 데이터
const MENU_DATA = {
  coffee: {
    name: 'Coffee',
    note: '디카페인 +500원',
    items: [
      { name: '아메리카노', price: 5000, options: 'HOT/ICE' },
      { name: '카페라떼', price: 5500, options: 'HOT/ICE' },
      { name: '바닐라빈 라떼', price: 6000, options: 'HOT/ICE' },
      { name: '돌체라떼', price: 6000, options: 'HOT/ICE' },
      { name: '콜드브루', price: 5500, options: 'ICE' },
      { name: '복숭아 티 콜드브루', price: 6000, options: 'ICE' }
    ]
  },
  signature: {
    name: 'Signature',
    note: '디카페인 +500원, ICE ONLY',
    items: [
      { name: 'T.A.T 크림 라떼', price: 6800, options: 'ICE', description: '숙성유로 만든 베이스와 크림이 올라가는 크림커피' },
      { name: '바나나 크림 라떼', price: 6800, options: 'ICE', description: '바나나의 달콤하고 부드러운 풍미와 베트남 연유가 조화로운 라떼' },
      { name: '브라운 크림 라떼 (Only Decaf)', price: 6800, options: 'ICE', description: '진한버터향과 밀키하고 부드러운 달콤함이 매력적인 크림라떼' }
    ]
  },
  tea: {
    name: 'Tea',
    note: '',
    items: [
      { name: '로얄 밀크티', price: 6500, options: 'HOT/ICE' },
      { name: '애플 진저 허니티', price: 6500, options: 'HOT/ICE' },
      { name: '루이보스 허니부쉬', price: 6500, options: 'HOT/ICE' },
      { name: '페퍼민트 리브스', price: 6500, options: 'HOT/ICE' },
      { name: '히비스커스', price: 6500, options: 'HOT/ICE' }
    ]
  },
  nonCoffee: {
    name: 'Non Coffee',
    note: '',
    items: [
      { name: '말차 라떼', price: 6300, options: 'HOT/ICE' },
      { name: '호지차 라떼', price: 6300, options: 'HOT/ICE' },
      { name: '초코 라떼', price: 6000, options: 'HOT/ICE' },
      { name: '복숭아 자두 에이드', price: 6000, options: 'ICE' },
      { name: '청귤 청포도 에이드', price: 6000, options: 'ICE' },
      { name: '히비스커스 레몬에이드', price: 6000, options: 'ICE' }
    ]
  },
  seasonal: {
    name: 'Seasonal',
    note: 'ICE ONLY',
    items: [
      { name: '수박 스무디', price: 6500, options: 'ICE' },
      { name: '매실 토마토 마리네이드', price: 6500, options: 'ICE' },
      { name: '흑당 미숫가루 라떼', price: 6500, options: 'ICE' }
    ]
  }
};

// 옵션 추가 가격
const OPTIONS = {
  decaf: { name: '디카페인', price: 500 },
  oatMilk: { name: '오트밀 우유', price: 500 }
};
