// The gallery, itinerary page and concierge all read these same records.
(() => {
  'use strict';
  const phrases = (ko, en, ja, zh, tw) => ({ ko, en, ja, zh, 'zh-TW': tw });
  window.EXTAY_DONGDAEMUN_DATA.roomTypes = [
    { id:'twin', photos:['006','008'], vanity:[],
      title:['스탠다드 트윈룸','Standard Twin Room','スタンダード ツインルーム','标准双床间','標準雙床房'] },
    { id:'queen', photos:['001','011','016','002','010'], vanity:['003','020'],
      title:['스탠다드 퀸룸','Standard Queen Room','スタンダード クイーンルーム','标准大号床间','標準加大雙人床房'] },
    { id:'deluxe', photos:['017','036','046','018','019'], vanity:['037','039','040'],
      title:['디럭스 퀸룸','Deluxe Queen Room','デラックス クイーンルーム','豪华大号床间','豪華加大雙人床房'] },
    { id:'triple', photos:['triple-room','triple-sofa'], vanity:['009'],
      title:['트리플룸','Triple Room','トリプルルーム','三人间','三人房'] }
  ];

  window.EXTAY_DONGDAEMUN_TOURS.courses = [
    {
      name: phrases('동대문 야경 산책','Dongdaemun at night','東大門の夜散歩','东大门夜游','東大門夜遊'),
      meta: phrases('동대문 · 도보','Dongdaemun · Walk','東大門 · 徒歩','东大门 · 步行','東大門 · 步行'),
      cover: 'heunginjimun', mode: 'walk',
      walks: ['8–12', '5–8', '3–5'],
      stops: ['heunginjimun', 'ddp', 'doota-mall', 'cheonggyecheon'],
    },
    {
      name: phrases('성곽길 따라 대학로까지','City wall to Daehangno','城郭沿いに大学路へ','沿城墙走到大学路','沿城牆走到大學路'),
      meta: phrases('낙산 · 도보','Naksan · Walk','駱山 · 徒歩','骆山 · 步行','駱山 · 步行'),
      cover: 'naksan', mode: 'walk',
      walks: ['15–20', '8–12', '10–15'],
      stops: ['wall-museum', 'naksan', 'ihwa', 'daehangno'],
    },
    {
      name: phrases('동묘에서 광장시장까지','Dongmyo to Gwangjang Market','東廟から広蔵市場へ','从东庙到广藏市场','從東廟到廣藏市場'),
      meta: phrases('동묘 · 도보','Dongmyo · Walk','東廟 · 徒歩','东庙 · 步行','東廟 · 步行'),
      cover: 'gwangjang', mode: 'walk',
      walks: ['8–12', '12–18', '10–15'],
      stops: ['dongmyo', 'toy-market', 'shopping-complex', 'gwangjang'],
    },
    {
      name: phrases('창덕궁과 한옥 골목','Changdeokgung and hanok lanes','昌徳宮と韓屋の路地','昌德宫与韩屋小巷','昌德宮與韓屋巷弄'),
      meta: phrases('종로 · 대중교통·도보','Jongno · Transit & walk','鐘路 · 公共交通・徒歩','钟路 · 公交及步行','鐘路 · 大眾運輸及步行'),
      cover: 'changdeokgung', mode: 'transit',
      walks: ['8–12', '5–10', '8–12'],
      stops: ['changdeokgung', 'seosulla', 'ikseon', 'insadong'],
    },
  ];
})();
