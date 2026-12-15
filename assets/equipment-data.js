// The property supplied room photos but no model numbers. These are examples,
// never a product identification. Source links point to each LG help article.
(() => {
  'use strict';
  const data = window.EXTAY_DONGDAEMUN_DATA;
  const L = (ko, en, ja, zh, tw) => ({ko, en, ja, zh, 'zh-TW': tw});
  const photo = (path, label, copy) => ({image: '/assets/images/' + path + '.webp', label, copy});
  const diagram = (file, article, label, copy) => ({
    image: '/assets/images/guides/' + file,
    source: 'https://www.lge.co.kr/support/solutions-' + article, label, copy
  });
  data.equipment = {
    climate: [
      diagram('mode-remote.jpg', '20152649092216',
        L('운전 모드 선택','Select a mode','運転モードを選ぶ','选择模式','選擇模式'),
        L('천장형 에어컨을 향해 전원을 켜고 운전선택 또는 모드 버튼을 찾으세요.',
          'Point the remote at the ceiling unit, turn it on and find the mode button.',
          '天井のエアコンに向けて電源を入れ、運転切替ボタンを探します。',
          '将遥控器对准天花板上的空调，开机后找到模式键。','將遙控器對準天花板的空調，開機後找到模式鍵。')),
      diagram('mode-display.gif', '20152649092216',
        L('냉방과 난방','Cooling and heating','冷房と暖房','制冷和制热','冷氣與暖氣'),
        L('버튼을 눌러 냉방이나 난방을 선택한 뒤 화살표로 온도를 조절하세요.',
          'Switch to cooling (냉방) or heating (난방). Use the arrows to set the temperature.',
          '冷房（냉방）または暖房（난방）を選び、矢印で温度を調節します。',
          '选择制冷（냉방）或制热（난방），用箭头调节温度。','選擇冷氣（냉방）或暖氣（난방），用箭頭調整溫度。')),
      photo('rooms/006',
        L('객실에서 확인하기','In your room','客室での確認','客房空调','客房空調'),
        L('추운 날에는 중앙 제어로 냉방이 제한될 수 있습니다. 선풍기는 101호 앞에서 확인해 주세요.',
          'Central controls may limit cooling in cold weather. Look for a fan outside room 101.',
          '寒い日は集中管理で冷房が使えない場合があります。扇風機は101号室前でご確認ください。',
          '天气寒冷时，中央控制系统可能会限制制冷。可到101室门前查看是否有风扇。',
          '天冷時中央控制系統可能限制冷氣。可到101室門前查看是否有電風扇。'))
    ],
    tv: [
      photo('rooms/011',
        L('객실 TV 켜기','Turn on the TV','テレビをつける','开启电视','開啟電視'),
        L('벽걸이 TV를 향해 리모컨의 전원 버튼을 한 번 누르세요.',
          'Point the remote at the wall-mounted TV and press Power once.',
          '壁掛けテレビに向けてリモコンの電源ボタンを一度押します。',
          '将遥控器对准壁挂电视，按一下电源键。','將遙控器對準壁掛電視，按一下電源鍵。')),
      diagram('tv-receiver.jpg','20153029473451',
        L('수신부 확인','Check the receiver','受信部を確認','检查接收器','檢查接收器'),
        L('TV 아래쪽 수신부 앞을 가리는 물건이 있으면 옮긴 뒤 다시 눌러 보세요.',
          'Clear anything in front of the receiver near the bottom of the screen and try again.',
          'テレビ下部の受信部の前にあるものを移動し、もう一度押してください。',
          '移开电视下方接收器前的物品，再试一次。','移開電視下方接收器前的物品，再試一次。')),
      diagram('remote-batteries.jpg','20153029473451',
        L('리모컨 건전지','Remote batteries','リモコンの電池','遥控器电池','遙控器電池'),
        L('리모컨이 반응하지 않으면 뒷면의 건전지가 +, − 표시에 맞게 들어 있는지 확인하세요.',
          'If the remote does not respond, check that the batteries match the + and − markings.',
          '反応しない場合は、電池の向きが＋と−の表示に合っているか確認します。',
          '如遥控器没有反应，请按正负极标记检查电池方向。','若遙控器沒有反應，請依正負極標示檢查電池方向。'))
    ],
    facilities: [
      photo('spaces/bathroom',
        L('객실 내 욕실','Private bathroom','客室内の浴室','客房独立浴室','客房獨立衛浴'),
        L('객실마다 샤워 칸막이와 온풍기를 갖춘 욕실이 하나씩 있습니다.',
          'Each room has a private bathroom with a shower partition and a warm air heater.',
          '全室にシャワーの仕切りと温風機を備えた専用浴室があります。',
          '每间客房设有独立浴室，配有淋浴隔断和暖风机。','每間客房設有獨立衛浴，配備淋浴隔間和暖風機。')),
      photo('spaces/shower',
        L('샤워 공간','Shower area','シャワー','淋浴区','淋浴區'),
        L('변기 옆 분사기는 욕실 청소용입니다. 비데로 사용하지 마세요.',
          'The sprayer by the toilet is for cleaning the bathroom. Do not use it as a bidet.',
          'トイレ横のスプレーは掃除用です。ビデとして使わないでください。',
          '马桶旁的喷枪仅用于清洁浴室，请勿用作冲洗器。','馬桶旁的噴槍僅供清潔浴室，請勿作為免治沖洗器。')),
      photo('rooms/003',
        L('헤어드라이어','Hair dryer','ドライヤー','吹风机','吹風機'),
        L('모든 객실에 드라이어가 있습니다. 22시 이후에는 사용을 자제해 주세요.',
          'Every room has a hair dryer. Please avoid using it after 10 pm.',
          '全室にドライヤーがあります。22時以降のご使用はお控えください。',
          '每间客房均配有吹风机。22点后请尽量不要使用。','每間客房均備有吹風機。22點後請盡量避免使用。'))
    ],
    lounge: [
      photo('lounge',
        L('공용 라운지 안쪽','Inside the lounge','ラウンジの奥','休息区内侧','休息區內側'),
        L('싱크대 오른쪽에 전자레인지와 정수기가 나란히 있습니다. 라운지에는 간단한 식기와 냉장고도 있습니다.',
          'The microwave and water dispenser are to the right of the sink. The lounge also has tableware and a fridge.',
          'シンクの右側に電子レンジと浄水器があります。食器や冷蔵庫もご利用いただけます。',
          '水槽右侧是微波炉和饮水机。休息区还备有餐具和冰箱。','水槽右側是微波爐和飲水機。休息區另備有餐具和冰箱。')),
      diagram('microwave.jpg','20154401449571',
        L('전자레인지','Microwave','電子レンジ','微波炉','微波爐'),
        L('전자레인지용 그릇에 음식을 담고 금속과 포일은 빼세요. 시간을 짧게 설정해 데운 뒤 튄 음식은 닦아 주세요.',
          'Use a microwave-safe dish without metal or foil. Reheat in short intervals and wipe up any splashes.',
          '電子レンジ対応の容器を使い、金属やアルミ箔は外してください。短時間ずつ温め、汚れを拭き取ります。',
          '使用微波炉适用的容器，取下金属和铝箔。分段短时加热，用后擦净。','請使用可微波的容器，取下金屬和鋁箔。分段短時間加熱，用後擦乾淨。')),
      diagram('water.jpg','1442879972130',
        L('정수기','Water dispenser','浄水器','饮水机','飲水機'),
        L('컵을 출수구 아래에 놓고 물 온도를 확인한 뒤 물을 받으세요. 빨간색 온수 표시에 주의하세요.',
          'Place your cup under the spout and check the temperature before dispensing. Red indicates hot water.',
          '注ぎ口の下にカップを置き、温度を確認してから注ぎます。赤色の温水表示にご注意ください。',
          '把杯子放在出水口下，确认水温后再接水。红色表示热水。','將杯子放在出水口下，確認水溫後再取水。紅色表示熱水。')),
      diagram('fridge.jpg','20150307372810',
        L('냉장고와 냉동실','Fridge and freezer','冷蔵庫と冷凍庫','冰箱和冷冻室','冰箱與冷凍室'),
        L('공용 냉장고에는 냉동실도 있습니다. 음식은 밀폐 용기에 담고 퇴실할 때 꼭 챙겨 주세요.',
          'The shared fridge has a freezer. Seal your food in a container and take it with you at checkout.',
          '共用冷蔵庫には冷凍室もあります。食品は密閉容器に入れ、チェックアウト時にお持ち帰りください。',
          '公用冰箱配有冷冻室。食物请密封保存，退房时记得带走。','共用冰箱設有冷凍室。食物請密封保存，退房時記得帶走。'))
    ],
    laundry: [
      photo('laundry',
        L('아래는 세탁기, 위는 건조기','Washer below, dryer above','下が洗濯機、上が乾燥機','下层洗衣，上层烘干','下層洗衣，上層烘乾'),
        L('공용 라운지 창가의 세탁 타워입니다. 세제 위치와 이용 방법은 예약 메시지를 먼저 확인해 주세요.',
          'Find the laundry tower by the lounge window. Check your booking message for instructions and detergent location.',
          'ラウンジの窓際にあります。洗剤の場所や利用方法は予約メッセージをご確認ください。',
          '洗衣设备在公共休息区窗边。请先查看预订消息中的使用说明和洗涤剂位置。','洗衣設備在公共休息區窗邊。請先查看訂房訊息中的使用說明和洗劑位置。')),
      diagram('washer-door.jpg','20154331996018',
        L('아래 칸에 세탁물 넣기','Load the lower drum','下の洗濯槽に入れる','把衣物放入下层滚筒','將衣物放入下層滾筒'),
        L('주머니를 비우고 세탁물을 안쪽에 넣으세요. 옷이 문틈에 끼지 않도록 확인하고 문을 닫아 주세요.',
          'Empty pockets. Push the laundry fully inside and check that nothing is caught in the door before closing it.',
          'ポケットを空にし、衣類を奥まで入れます。ドアに衣類が挟まっていないか確認して閉めます。',
          '清空衣袋，把衣物放到滚筒内侧。确认衣物没有夹在门缝后再关门。','清空口袋，把衣物放到滾筒內側。確認衣物沒有夾在門縫後再關門。')),
      diagram('washer-panel.jpg','20154331996018',
        L('세탁 코스 시작','Start a wash cycle','洗濯を開始','开始洗衣','開始洗衣'),
        L('가운데 패널에서 세탁 전원을 켜고 옷감에 맞는 코스를 선택하세요. 세탁 쪽 시작 버튼을 약 1초간 누르세요.',
          'On the center panel, press the washer power button (세탁), choose a cycle for your fabrics and hold the wash Start button for about one second.',
          '中央パネルの洗濯（세탁）電源を入れ、衣類に合うコースを選びます。洗濯側のスタートを約1秒長押しします。',
          '打开中间面板上的洗衣（세탁）电源，按面料选择程序，长按洗衣侧的启动键约1秒。','開啟中央面板的洗衣（세탁）電源，依衣料選擇行程，按住洗衣側的啟動鍵約1秒。')),
      diagram('dryer-filter.gif','20154331996018',
        L('위 칸으로 옮겨 건조하기','Transfer clothes to the dryer','上段に移して乾燥','移到上层烘干','移至上層烘乾'),
        L('건조 가능한 옷만 위 칸에 옮겨 주세요. 필터가 제자리에 있는지 확인하고 건조 전원, 코스, 시작 순으로 조작하세요.',
          'Move only tumble-dryable items to the upper drum. Check that the filter is in place. Press dryer power (건조), select a cycle and press Start.',
          '乾燥機対応の衣類だけを上段に移します。フィルターを確認し、乾燥（건조）の電源、コース、スタートの順に操作します。',
          '只将可烘干的衣物移至上层。确认滤网已装好，打开烘干（건조）电源，选择程序并启动。','僅將可烘乾的衣物移至上層。確認濾網已裝好，打開烘乾（건조）電源，選擇行程並啟動。'))
    ]
  };

  // The same directions are available offline and in the server fallback.
  data.equipmentAnswer = function(question, language) {
    const q = question.toLowerCase().replace(/\s/g, '');
    const read = row => row.copy[language] || row.copy.ko;
    const g = data.equipment;
    if (/세탁기.*(멈|물이고|고장)|고장|오류|예약취소|비번|비밀번호/.test(q)) return '';
    if (/전자레인지|전자렌지|microwave|電子レンジ|微波[炉爐]/.test(q)) return [g.lounge[0],g.lounge[1]].map(read).join(' ');
    if (/정수기|waterdispenser|waterpurifier|浄水器|饮水机|飲水機/.test(q)) return [g.lounge[0],g.lounge[2]].map(read).join(' ');
    if (/냉장|냉동|fridge|freezer|refrigerator|冷蔵庫|冷凍庫|冰箱/.test(q)) return [g.lounge[0],g.lounge[3]].map(read).join(' ');
    if (/헤어드라이|hairdryer|ドライヤー|吹风机|吹風機/.test(q)) return read(g.facilities[2]);
    if (/건조기|세탁기|세탁방법|laundry|washer|dryer|洗濯|乾燥機|洗衣|烘[干乾]/.test(q)) {
      if (/건조기|dryer|乾燥機|烘[干乾]/.test(q)) return [g.laundry[0],g.laundry[3]].map(read).join(' ');
      return [g.laundry[0],g.laundry[2]].map(read).join(' ');
    }
    if (/tv|티비|텔레비전|テレビ|电视|電視/.test(q)) return [...g.tv.map(read),...data.pages.appliances.tv.steps[language]].join(' ');
    if (/에어컨|냉방|난방|aircondition|heating|cooling|エアコン|空调|空調/.test(q) && !/건전지|배터리|고장|안돼|작동안|더워/.test(q)) return g.climate.map(read).join(' ');
    return '';
  };
})();
