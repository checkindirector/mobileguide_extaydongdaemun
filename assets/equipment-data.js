// Matched to the property photos. Source models illustrate the visible controls,
// not a confirmed SKU. Keep unverified equipment free of branded diagrams.
(() => {
  'use strict';
  const data = window.EXTAY_DONGDAEMUN_DATA;
  const L = (ko, en, ja, zh, tw) => ({ko, en, ja, zh, 'zh-TW': tw});
  // Match the markings on the original panels with a translated key beside the image.
  const start = L('시작/+30초', 'Start / +30 sec', 'スタート／＋30秒', '启动／加30秒', '啟動／加30秒');
  const cancel = L('취소/절전', 'Cancel / Eco', '取消／節電', '取消／节能', '取消／節能');
  const mode = L('운전 선택', 'Mode', '運転切替', '模式选择', '模式選擇');
  const temperature = L('온도 조절', 'Set temperature', '温度調節', '调节温度', '調整溫度');
  const washer = L('세탁', 'Wash', '洗濯', '洗衣', '洗衣');
  const dryer = L('건조', 'Dry', '乾燥', '烘干', '烘乾');
  const toggle = L('▶Ⅱ', 'Start / Pause', '開始／一時停止', '启动／暂停', '啟動／暫停');
  const panelKeys = {
    'guides/mode-remote.jpg': [mode, temperature, L('바람 세기','Fan speed','風量','风速','風速')],
    'guides/mode-display.gif': [
      L('냉방','Cooling','冷房','制冷','冷氣'), L('난방','Heating','暖房','制热','暖氣'),
      L('희망','Set temperature','設定温度','设定温度','設定溫度'),
      L('실내 온도','Room temperature','室温','室温','室溫')
    ],
    'guides/samsung-panel.png': [
      [13,start], [7,cancel], [6,L('다이얼','Dial','ダイヤル','旋钮','旋鈕')],
      [12,L('선택','Select','選択','选择','選擇')],
      [1,L('표시창','Display','表示部','显示屏','顯示螢幕')],
      [2,L('쾌속해동 Plus','Quick defrost','急速解凍','快速解冻','快速解凍')],
      [3,L('데우기','Reheat','あたため','再加热','再加熱')],
      [4,L('탈취','Deodorize','脱臭','除味','除臭')],
      [5,L('보온','Keep warm','保温','保温','保溫')],
      [8,L('자동조리','Auto cook','自動調理','自动烹饪','自動烹調')],
      [9,L('레인지','Microwave','レンジ','微波','微波')],
      [10,L('잠금','Lock','ロック','锁定','鎖定')],
      [11,L('시계','Clock','時計','时钟','時鐘')]
    ].map(([number,word]) => ({...word,number})),
    'guides/samsung-start.png': [start,cancel],
    'guides/tower-panel.webp': [dryer,washer],
    'guides/tromm-controls.webp': [dryer,washer,toggle,L('표준','Normal cycle','標準コース','标准程序','標準行程')],
    'guides/dryer-filter.gif': [
      {...L('외부 필터','Outer filter','外側フィルター','外层滤网','外層濾網'), number:1},
      {...L('내부 필터','Inner filter','内側フィルター','内层滤网','內層濾網'), number:2}
    ]
  };
  const slide = (file, label, copy, source) => ({
    image: '/assets/images/' + file, label, copy, source, keys: panelKeys[file] || []
  });
  const microwaveManual = 'https://downloadcenter.samsung.com/content/UM/202304/20230421152807341/IB_MW3500K_MS23K3535AK_KO_230403.pdf';
  const washerPanel = 'https://www.lge.co.kr/product/all-in-one-laundry/w20whnm';
  const towerGuide = 'https://www.lge.co.kr/support/solutions-20154331996018';
  const whisen = 'https://www.lge.co.kr/support/solutions-20152649092216';

  data.equipmentGroups = {
    climate: ['climate'], tv: ['tv'], facilities: ['facilities'],
    lounge: ['microwave', 'water', 'fridge'], laundry: ['wash', 'dry']
  };
  data.equipmentNames = {
    microwave: L("전자레인지", "Microwave", "電子レンジ", "微波炉", "微波爐"),
    water: L("정수기", "Water dispenser", "浄水器", "饮水机", "飲水機"),
    fridge: L("냉장고", "Fridge", "冷蔵庫", "冰箱", "冰箱"),
    wash: L("세탁기", "Washer", "洗濯機", "洗衣机", "洗衣機"),
    dry: L("건조기", "Dryer", "乾燥機", "烘干机", "烘乾機")
  };
  data.equipment = {
    climate: [
      slide('guides/whisen-ceiling.webp',
        L("객실 천장의 LG 휘센", "LG WHISEN ceiling unit", "天井のLG WHISEN", "客房天花板上的 LG WHISEN", "客房天花板上的 LG WHISEN"),
        L("객실 천장의 에어컨을 향해 리모컨 전원 버튼을 누르세요.", "Point the remote at the ceiling unit and press Power.", "天井のエアコンに向けてリモコンの電源を押します。", "将遥控器对准天花板上的空调，按电源键。", "將遙控器對準天花板上的空調，按電源鍵。")),
      slide('guides/mode-remote.jpg',
        L("운전 모드 선택", "Select a mode", "運転モードを選ぶ", "选择模式", "選擇模式"),
        L("운전 선택 버튼으로 냉방이나 난방을 고른 뒤 화살표로 온도를 조절하세요.", "Press Mode repeatedly until Cool or Heat appears. Use the up and down arrows to set the temperature.", "運転切替ボタンで冷房か暖房を選び、矢印で温度を調節します。", "按模式选择键切换至制冷或制热，用上下箭头调节温度。", "按模式選擇鍵切換冷氣或暖氣，再用上下箭頭調整溫度。"), whisen),
      slide('guides/mode-display.gif',
        L("냉방·난방 표시 확인", "Check the mode on the display", "運転モードの表示", "确认冷暖模式", "確認冷暖模式"),
        L("추운 날에는 중앙 제어로 냉방이 제한될 수 있습니다. 선풍기는 101호 앞에서 확인해 주세요.", "Dry removes humidity. Fan only circulates air. Cooling may be restricted in cold weather. Look for a fan outside Room 101.", "寒い日は集中管理で冷房が使えない場合があります。扇風機は101号室前でご確認ください。", "天气寒冷时，中央控制系统可能会限制制冷。可到101室门前查看是否有风扇。", "天冷時中央控制系統可能限制冷氣。可到101室門前查看是否有電風扇。"), whisen)
    ],
    tv: [
      slide('guides/tv-wall.webp',
        L("객실 TV 켜기", "Turn on the TV", "テレビをつける", "开启电视", "開啟電視"),
        L("벽걸이 TV를 향해 리모컨의 전원 버튼을 한 번 누르세요.", "Point the remote at the wall-mounted TV and press Power once.", "壁掛けテレビに向けてリモコンの電源ボタンを一度押します。", "将遥控器对准壁挂电视，按一下电源键。", "將遙控器對準壁掛電視，按一下電源鍵。")),
      slide('rooms/011.webp',
        L("리모컨이 작동하지 않을 때", "If the remote does not respond", "リモコンが反応しないとき", "遥控器无反应时", "遙控器沒有反應時"),
        L("TV 아래쪽을 가리는 물건을 치우고 리모컨 건전지의 ＋, − 방향을 확인하세요.", "Clear the area below the TV and check the + and − markings on the remote batteries.", "テレビ下部の障害物を取り除き、リモコンの電池の＋と−を確認します。", "移开电视下方的遮挡物，检查遥控器电池的正负极。", "移開電視下方的遮擋物，檢查遙控器電池的正負極。")),
      slide('rooms/015.webp',
        L("테이블 옆 벽걸이 TV", "TV by the table", "テーブル横のテレビ", "餐桌旁的壁挂电视", "餐桌旁的壁掛電視"),
        L("밤 10시 이후에는 옆 객실을 위해 TV 음량을 낮춰 주세요.", "Please keep the TV volume low after 10 pm for guests next door.", "22時以降はお隣の客室に配慮し、音量を下げてください。", "晚上10点后请调低电视音量，以免打扰邻房。", "晚上10點後請調低電視音量，以免打擾鄰房。"))
    ],
    facilities: [
      slide('spaces/bathroom.webp',
        L("객실 내 욕실", "Private bathroom", "客室内の浴室", "客房独立浴室", "客房獨立衛浴"),
        L("객실마다 샤워 칸막이와 온풍기를 갖춘 욕실이 하나씩 있습니다.", "Each room has a private bathroom with a shower partition and a warm air heater.", "全室にシャワーの仕切りと温風機を備えた専用浴室があります。", "每间客房设有独立浴室，配有淋浴隔断和暖风机。", "每間客房設有獨立衛浴，配備淋浴隔間和暖風機。")),
      slide('spaces/shower.webp',
        L("샤워 공간", "Shower area", "シャワー", "淋浴区", "淋浴區"),
        L("변기 옆 분사기는 욕실 청소용입니다. 비데로 사용하지 마세요.", "The sprayer by the toilet is for cleaning the bathroom. Do not use it as a bidet.", "トイレ横のスプレーは掃除用です。ビデとして使わないでください。", "马桶旁的喷枪仅用于清洁浴室，请勿用作冲洗器。", "馬桶旁的噴槍僅供清潔浴室，請勿作為免治沖洗器。")),
      slide('guides/hair-dryer.webp',
        L("헤어드라이어", "Hair dryer", "ドライヤー", "吹风机", "吹風機"),
        L("모든 객실에 드라이어가 있습니다. 22시 이후에는 사용을 자제해 주세요.", "Every room has a hair dryer. Please avoid using it after 10 pm.", "全室にドライヤーがあります。22時以降のご使用はお控えください。", "每间客房均配有吹风机。22点后请尽量不要使用。", "每間客房均備有吹風機。22點後請盡量避免使用。")),
      slide('rooms/014.webp',
        L("세면대와 창가 화장대", "Basin and window-side vanity", "洗面台と窓際の化粧台", "洗手台和窗边梳妆台", "洗手台和窗邊梳妝台"),
        L("세면대 옆에 드라이어가 보이지 않으면 창가 화장대 옆을 확인해 주세요.", "If the hair dryer is not by the sink, look beside the vanity near the window.", "洗面台にドライヤーがない場合は、窓際の化粧台の横をご確認ください。", "若洗手台旁没有吹风机，请查看窗边梳妆台的侧面。", "若洗手台旁沒有吹風機，請查看窗邊梳妝台的側面。"))
    ],
    microwave: [
      slide('guides/microwave-unit.webp',
        L("싱크대 오른쪽, 정수기 왼쪽", "Right of the sink, left of the dispenser", "シンクの右、浄水器の左", "水槽右侧、饮水机左侧", "水槽右側、飲水機左側"),
        L("공용 라운지 싱크대 오른쪽에 전자레인지가 있습니다. 전자레인지용 그릇을 사용하고 금속과 포일은 빼세요.", "Use a microwave-safe dish. Remove metal, foil and sealed lids.", "共用ラウンジのシンクの右にあります。電子レンジ対応の容器を使い、金属やアルミ箔は外します。", "微波炉在公共休息区水槽右侧。使用微波炉适用的容器，取下金属和铝箔。", "微波爐在公共休息區水槽右側。使用可微波的容器，取下金屬和鋁箔。")),
      slide('guides/samsung-panel.png',
        L("오른쪽 아래 ⑬ 시작 · ⑦ 취소", "Lower keys · ⑬ Start, ⑦ Cancel", "下段の⑬スタート・⑦取消", "下排 ⑬ 启动、⑦ 取消", "下排 ⑬ 啟動、⑦ 取消"),
        L("음식을 회전접시 가운데 놓고 문을 닫으세요. 다이얼 아래 오른쪽이 시작, 왼쪽이 취소입니다.", "Center the dish on the turntable and close the door. Under the dial, Start is on the right and Cancel on the left.", "回転皿の中央に置き、扉を閉めます。ダイヤル下の右が開始、左が取消です。", "把食物放在转盘中央并关门。旋钮下方右侧是启动，左侧是取消。", "把食物放在轉盤中央並關門。旋鈕下方右側是啟動，左側是取消。"), microwaveManual + '#page=14'),
      slide('guides/samsung-start.png',
        L("시작/+30초 버튼으로 데우기", "Heat with Start/+30 sec", "「スタート／＋30秒」で温める", "按「启动／加30秒」加热", "按「啟動／加30秒」加熱"),
        L("시작/+30초를 누르면 30초씩 더해집니다. 중간에 멈추려면 취소/절전을 한 번 누르세요.", "Press Start once for 30 seconds or twice for one minute. Press Cancel once to pause or twice to cancel. After heating a drink, wait at least 30 seconds before taking it out.", "「スタート」を押すごとに30秒延長されます。「取消」を1回押すと一時停止します。", "每按一次「启动」增加30秒。按一次「取消」可暂停。", "每按一次「啟動」增加30秒。按一次「取消」即可暫停。"), microwaveManual + '#page=19')
    ],
    water: [
      slide('guides/counter.webp',
        L("싱크대 오른쪽의 공용 정수기", "To the right of the lounge sink", "シンクの右の浄水器", "水槽右侧的饮水机", "水槽右側的飲水機"),
        L("공용 라운지 전자레인지 오른쪽에 정수기가 있습니다.", "The water dispenser is to the right of the microwave in the lounge.", "共用ラウンジの電子レンジの右側に浄水器があります。", "饮水机在公共休息区微波炉右侧。", "飲水機在公共休息區微波爐右側。")),
      slide('guides/dispenser.webp',
        L("출수구와 온도 표시", "Spout and temperature display", "注ぎ口と温度表示", "出水口和温度显示", "出水口和溫度顯示"),
        L("컵을 출수구 바로 아래에 놓고 표시창의 온도를 먼저 확인하세요. 온수를 받을 때는 화상에 주의하세요.", "Check the temperature before filling your cup. Place it directly under the spout and wait until the water stops flowing before moving it. Watch out for hot water.", "注ぎ口の下にカップを置き、表示温度を確認します。熱湯によるやけどにご注意ください。", "将杯子放在出水口下方，先确认显示温度。取热水时请小心烫伤。", "將杯子放在出水口下方，先確認顯示溫度。取熱水時請小心燙傷。"))
    ],
    fridge: [
      slide('spaces/lounge-counter.webp',
        L("공용 라운지 전경", "Shared lounge", "共用ラウンジ全景", "公共休息区全景", "公共休息區全景"),
        L("공용 라운지 냉장고에는 냉동실도 있습니다.", "The shared fridge in the lounge has a freezer.", "共用ラウンジの冷蔵庫には冷凍室もあります。", "公共休息区的冰箱设有冷冻室。", "公共休息區的冰箱設有冷凍室。")),
      slide('lounge.webp',
        L("라운지 식탁과 주방", "Dining table and kitchen", "テーブルとキッチン", "餐桌和厨房", "餐桌與廚房"),
        L("음식은 밀폐 용기에 담고 퇴실할 때 꼭 챙겨 주세요.", "Seal food in a container and take it with you at checkout.", "食品は密閉容器に入れ、チェックアウト時にお持ち帰りください。", "食物请密封保存，退房时请带走。", "食物請密封保存，退房時請帶走。"))
    ],
    wash: [
      slide('guides/tromm.webp',
        L("LG 트롬 워시타워 · 아래 칸", "LG TROMM · Lower drum", "LG TROMM・下段", "LG TROMM · 下层", "LG TROMM · 下層"),
        L("공용 라운지 창가의 세탁 타워입니다. 세제 위치와 이용 방법은 예약 메시지를 먼저 확인해 주세요.", "Find the laundry tower by the lounge window. Check your booking message for instructions and detergent location.", "ラウンジの窓際にあります。洗剤の場所や利用方法は予約メッセージをご確認ください。", "洗衣设备在公共休息区窗边。请先查看预订消息中的使用说明和洗涤剂位置。", "洗衣設備在公共休息區窗邊。請先查看訂房訊息中的使用說明和洗劑位置。")),
      slide('guides/washer-door.jpg',
        L("아래 칸에 세탁물 넣기", "Load the lower drum", "下の洗濯槽に入れる", "把衣物放入下层滚筒", "將衣物放入下層滾筒"),
        L("주머니를 비우고 세탁물을 안쪽에 넣으세요. 옷이 문틈에 끼지 않도록 확인하고 문을 닫아 주세요.", "Empty pockets. Push the laundry fully inside and check that nothing is caught in the door before closing it.", "ポケットを空にし、衣類を奥まで入れます。ドアに衣類が挟まっていないか確認して閉めます。", "清空衣袋，把衣物放到滚筒内侧。确认衣物没有夹在门缝后再关门。", "清空口袋，把衣物放到滾筒內側。確認衣物沒有夾在門縫後再關門。"), towerGuide),
      slide('guides/tromm-controls.webp',
        L("아래 줄 · 세탁 전원과 시작", "Bottom row · Washer power and start", "下の列・洗濯電源とスタート", "下排 · 洗衣电源和启动", "下排 · 洗衣電源和啟動"),
        L("가운데 조작부 아래 줄에서 세탁 전원을 켜세요. 옷감에 맞는 코스를 고르고 같은 줄 오른쪽의 ▶Ⅱ를 누르세요.", "On the bottom row, press Power on the left. Choose a cycle that suits your clothes. Press Start (▶Ⅱ) on the right of the same row.", "中央パネルの下の列で洗濯機の電源を入れます。衣類に合うコースを選び、同じ列の右の▶Ⅱを押します。", "在中间面板下排打开洗衣机电源，按面料选择程序，按同一排右侧的▶Ⅱ。", "在中間面板下排開啟洗衣機電源，依衣料選擇程序，按同一排右側的▶Ⅱ。"), washerPanel)
    ],
    dry: [
      slide('laundry.webp',
        L("아래는 세탁기, 위는 건조기", "Washer below, dryer above", "下が洗濯機、上が乾燥機", "下层洗衣，上层烘干", "下層洗衣，上層烘乾"),
        L("공용 라운지 창가의 세탁 타워입니다. 세제 위치와 이용 방법은 예약 메시지를 먼저 확인해 주세요.", "Find the laundry tower by the lounge window. Check your booking message for instructions and detergent location.", "ラウンジの窓際にあります。洗剤の場所や利用方法は予約メッセージをご確認ください。", "洗衣设备在公共休息区窗边。请先查看预订消息中的使用说明和洗涤剂位置。", "洗衣設備在公共休息區窗邊。請先查看訂房訊息中的使用說明和洗劑位置。")),
      slide('guides/tower-panel.webp',
        L("중앙 조작부 · 위쪽이 건조", "Center panel · Upper row for drying", "中央パネル・上の列が乾燥", "中间面板上排为烘干", "中間面板上排為烘乾"),
        L("건조기 사용이 가능한 옷만 위 칸에 넣어 주세요.", "Only put tumble-dryable items in the upper drum.", "乾燥機に対応する衣類だけを上段に入れます。", "仅将可烘干的衣物放入上层滚筒。", "僅將可烘乾的衣物放入上層滾筒。")),
      slide('guides/dryer-filter.gif',
        L("건조기 필터 위치", "Dryer filter position", "乾燥フィルターの位置", "烘干机滤网位置", "烘乾機濾網位置"),
        L("문 안쪽 필터가 제자리에 있는지 확인하고 문을 닫으세요.", "Check the lint filter just inside the door. An “IF” warning can mean the dryer cannot detect the filter. Both parts must be in place. If unsure, stop and use the phone by the kiosk.", "扉の内側のフィルターが正しく付いていることを確認し、扉を閉めます。", "确认门内侧的滤网安装到位，再关门。", "確認門內側的濾網安裝到位，再關門。"), towerGuide),
      slide('guides/tromm-controls.webp',
        L("위 줄 · 건조 전원과 시작", "Top row · Dryer power and start", "上の列・乾燥電源とスタート", "上排 · 烘干电源和启动", "上排 · 烘乾電源和啟動"),
        L("위 줄에서 건조 전원을 켜고 코스를 고른 다음 같은 줄 오른쪽의 ▶Ⅱ를 누르세요.", "Use the top row. Press Power on the left, choose a suitable cycle and press Start (▶Ⅱ) on the right.", "上の列で乾燥機の電源を入れてコースを選び、同じ列の右の▶Ⅱを押します。", "在上排打开烘干机电源，选择程序，按同一排右侧的▶Ⅱ。", "在上排開啟烘乾機電源，選擇程序，按同一排右側的▶Ⅱ。"), washerPanel)
    ]
  };

  // Guest diagrams are English summaries. The manufacturer artwork stays untouched.
  data.englishManual = {
    file: '/assets/extay-dongdaemun-appliances-en.pdf',
    pages: {climate:1, microwave:2, wash:3, dry:4, tv:5, facilities:6, water:7, fridge:8}
  };
  const illustrations = {
    climate: {"mode-remote.jpg":"ac-buttons","mode-display.gif":"ac-display"},
    microwave: {"samsung-panel.png":"mw-panel","samsung-start.png":"mw-time"},
    wash: {"washer-door.jpg":"washer-load","tromm-controls.webp":"wash"},
    dry: {"tromm-controls.webp":"dry","dryer-filter.gif":"filter"},
  };
  for (const [device, files] of Object.entries(illustrations)) {
    for (const slide of data.equipment[device]) {
      const drawing = files[slide.image.split('/').pop()];
      if (drawing) slide.englishDiagram = '/assets/images/guides/en/' + drawing + '.png';
    }
  }

  data.equipmentAnswer = function(question, language) {
    const q = question.toLowerCase().replace(/\s/g, '');
    const read = row => row.copy[language] || row.copy.ko;
    const g = data.equipment;
    const steps = name => g[name].map(read).join(' ');
    if (/(에어컨|냉방|난방|세탁|건조|전자레인지|전자렌지|정수기|헤어|드라이|냉장|티비|tv|dryer|washer|fridge|aircon|microwave|dispenser|冷蔵|冷氣|冷气|電子|微波|洗衣|洗濯|乾燥|烘干|烘乾|电视|電視|テレビ|空调|空調|エアコン)/.test(q) && /모델명|모델번호|modelnumber|modelname|型番|型号|型號/.test(q)) {
      return L('정확한 모델명은 기기 본체의 라벨에서 확인해 주세요. 안내 도해는 조작 방법을 보여 주는 예시입니다.',
        'Check the product label for the exact model. The diagrams are operating examples.',
        '機種名は本体のラベルをご確認ください。操作図は一例です。',
        '准确型号请查看机身标签。操作示意图仅供参考。','準確型號請查看機身標籤。操作示意圖僅供參考。')[language];
    }
    if (/세탁기.*(멈|물이고|고장)|고장|오류|예약취소|비번|비밀번호/.test(q)) return '';
    if (/전자레인지|전자렌지|microwave|電子レンジ|微波[炉爐]/.test(q)) return steps('microwave');
    if (/정수기|waterdispenser|waterpurifier|浄水器|饮水机|飲水機/.test(q)) return steps('water');
    if (/냉장|냉동|fridge|freezer|refrigerator|冷蔵庫|冷凍庫|冰箱/.test(q)) return steps('fridge');
    if (/헤어드라이|hairdryer|ドライヤー|吹风机|吹風機/.test(q)) return g.facilities.slice(2).map(read).join(' ');
    if (/건조기|세탁기|세탁방법|laundry|washer|dryer|洗濯|乾燥機|洗衣|烘[干乾]/.test(q)) {
      if (/건조기|dryer|乾燥機|烘[干乾]/.test(q)) return steps('dry');
      return steps('wash');
    }
    if (/tv|티비|텔레비전|テレビ|电视|電視/.test(q)) return [...g.tv.map(read),...data.pages.appliances.tv.steps[language]].join(' ');
    if (/에어컨|냉방|난방|aircondition|heating|cooling|エアコン|空调|空調/.test(q) && !/건전지|배터리|고장|안돼|작동안|더워/.test(q)) return steps('climate');
    return '';
  };
})();
