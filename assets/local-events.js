// Public events selected for EXTAY Dongdaemun. Dates and opening times are local to Seoul.
// Keep featured events first. Add a new record only after checking the linked organizer's notice.
(() => {
  'use strict';
  const labels = (ko, en, ja, zh, tw) => ({ko, en, ja, zh, 'zh-TW':tw});
  const events = [
    {
      id:'ddp', start:'2026-12-17', end:'2026-12-31',
      title:labels('서울라이트 DDP 2026 겨울','Seoul Light DDP Winter 2026','ソウルライトDDP 2026 冬','首尔之光 DDP 2026 冬季','首爾之光 DDP 2026 冬季'),
      category:labels('미디어아트','Media art','メディアアート','光影秀','光影秀'),
      venue:labels('DDP 어울림광장','DDP Oullim Square','DDP オウリム広場','DDP 和谐广场','DDP 和諧廣場'),
      note:labels('30분 간격 상영','Shows every 30 min','30分ごとに上映','每30分钟一场','每30分鐘一場'),
      url:'https://festival.seoul.go.kr/festival/main/festivalView.do?festacode=452',
      placeId:'ddp',
      hours(date, day) {
        const extended = day === 5 || day === 6 || date === '2026-12-24';
        return ['18:00', extended ? '23:00' : '22:00'];
      }
    },
    {
      id:'lantern', start:'2026-12-11', end:'2027-01-31',
      title:labels('서울빛초롱축제','Seoul Lantern Festival','ソウルランタンフェスティバル','首尔灯笼节','首爾燈籠節'),
      category:labels('빛 축제','Light festival','光の祭典','灯光节','燈光節'),
      venue:labels('청계천','Cheonggyecheon Stream','清渓川','清溪川','清溪川'),
      note:labels('청계광장부터 삼일교까지','Cheonggye Plaza to Samil Bridge','清渓広場から三一橋まで','清溪广场至三一桥','清溪廣場至三一橋'),
      url:'https://festival.seoul.go.kr/festival/main/festivalView.do?festacode=983',
      destination:'청계광장, 서울특별시 중구 태평로1가',
      hours:() => ['18:00','23:00']
    },
    {
      id:'museum', start:'2026-11-17', end:'2027-03-28',
      title:labels('도시의 경계, 중랑천','Jungnang Stream, the City’s Edge','都市の境界、中浪川','城市的边界，中浪川','城市的邊界，中浪川'),
      category:labels('기획전','Exhibition','企画展','特展','特展'),
      venue:labels('청계천박물관','Cheonggyecheon Museum','清渓川博物館','清溪川博物馆','清溪川博物館'),
      note:labels('17:30 입장 마감','Last entry 17:30','最終入場 17:30','17:30 停止入场','17:30 停止入場'),
      url:'https://museum.seoul.go.kr/cgcm/board/NR_boardView.do?bbsCd=1002&q_exhSttus=next&seq=20261102161113083',
      destination:'청계천박물관, 서울특별시 성동구 청계천로 530',
      // https://museum.seoul.go.kr/cgcm/information/viewGuide.jsp
      hours(date, day) {
        return day === 1 || date === '2027-01-01' ? null : ['09:00','18:00','17:30'];
      }
    }
  ];

  // Shift to Korean standard time before reading UTC fields, independent of the guest's device zone.
  function schedule(now = Date.now()) {
    const seoul = new Date(now + 9 * 3600000);
    const today = seoul.toISOString().slice(0,10);
    const clock = seoul.toISOString().slice(11,16);
    const cards = [];
    for (const event of events) {
      if (today < event.start || today > event.end) continue;
      const next = new Date(seoul);
      for (let offset = 0; ; offset++, next.setUTCDate(next.getUTCDate()+1)) {
        const date = next.toISOString().slice(0,10);
        if (date > event.end) break;
        const hours = event.hours(date, next.getUTCDay());
        if (!hours) continue;
        const [open, close, lastEntry = close] = hours;
        if (!offset && clock >= lastEntry) continue;
        cards.push({...event, date, offset, open, close});
        break;
      }
    }
    return cards;
  }
  window.extayEvents = {schedule};
})();
