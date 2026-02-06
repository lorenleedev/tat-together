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
      { name: '딥 블랙 카카오 라떼', price: 6000, options: 'HOT/ICE' },
      { name: '콜드브루', price: 5500, options: 'ICE' },
      { name: '복숭아 티 콜드브루', price: 6000, options: 'ICE' }
    ]
  },
  signature: {
    name: 'Signature',
    note: '디카페인 +500원, ICE ONLY',
    items: [
      { name: 'T.A.T 크림 라떼', price: 6800, options: 'ICE' },
      { name: '바나나 크림 라떼', price: 6800, options: 'ICE' },
      { name: '밤 크림 캐러멜 라떼', price: 6800, options: 'ICE' }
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
      { name: '자색고구마 라떼', price: 6300, options: 'HOT/ICE' },
      { name: '호지차 라떼', price: 6300, options: 'HOT/ICE' },
      { name: '감귤 초코라떼', price: 6000, options: 'HOT/ICE' },
      { name: '복숭아 자두 에이드', price: 6000, options: 'ICE' },
      { name: '애플 알로에 에이드', price: 6000, options: 'ICE' },
      { name: '포도 체리 에이드', price: 6000, options: 'ICE' }
    ]
  },
  seasonal: {
    name: 'Seasonal',
    note: 'ICE ONLY',
    items: [
      { name: '팥크림 쑥라떼', price: 6500, options: 'ICE' },
      { name: '말차 딸기 라떼', price: 6500, options: 'ICE' },
      { name: '크림치즈 딸기 라떼', price: 6500, options: 'ICE' }
    ]
  }
};

// 옵션 추가 가격
const OPTIONS = {
  decaf: { name: '디카페인', price: 500 },
  oatMilk: { name: '오트밀 우유', price: 500 }
};
