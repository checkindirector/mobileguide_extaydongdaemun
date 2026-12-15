(() => {
  'use strict';

  const L = (ko, en, ja, zh, tw) => ({ ko, en, ja, zh, 'zh-TW': tw });
  const list = (...rows) => L(...['ko', 'en', 'ja', 'zh', 'zh-TW'].map(lang => rows.map(row => row[lang])));
  const image = filename => '/assets/images/' + filename;
  const mapSearch = name => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name);
  const brand = 'Extay Dongdaemun';
  const address = L('서울 종로구 종로 294, 선일빌딩 4층', '4F, Sunil Building, 294 Jong-ro, Jongno-gu, Seoul', 'ソウル特別市 鍾路区 鍾路294 ソニルビル4階', '首尔钟路区钟路294号 Sunil大厦4层', '首爾鐘路區鐘路294號 Sunil 大樓4樓');
  const station = L('동대문역 1·4호선 6번 출구 바로 앞', 'Directly outside Dongdaemun Station Exit 6 (Lines 1 and 4)', '地下鉄1・4号線 東大門駅6番出口の正面', '地铁1、4号线东大门站6号出口正对面', '地鐵1、4號線東大門站6號出口正對面');
  const maps = {
    naver: 'https://map.naver.com/p/entry/place/1927545036',
    google: 'https://www.google.com/maps?cid=4302861184030308913',
  };
  const contact = L('예약하신 플랫폼의 메시지로 익스테이 매니저에게 문의해 주세요.', 'Message the EXTAY manager through the platform you booked with.', 'ご予約サイトのメッセージからEXTAYのマネージャーにお問い合わせください。', '请通过预订平台的消息功能联系 EXTAY 经理。', '請透過訂房平台的訊息功能聯絡 EXTAY 經理。');
  const network = '[EXTAY]_WIFI';
  const wifiHelp = L('홈 화면의 와이파이 메뉴에서 비밀번호를 확인하고 복사할 수 있습니다.', 'Open Wi-Fi on the home screen to view and copy the password.', 'ホーム画面のWi-Fiメニューでパスワードを確認・コピーできます。', '打开首页的 Wi-Fi 菜单即可查看并复制密码。', '開啟首頁的 Wi-Fi 選單即可查看並複製密碼。');
  const editorial = {
    title: L('흥인지문 곁에서 머무는 하루', 'A stay by Heunginjimun Gate', '興仁之門のそばに泊まる', '在兴仁之门旁住一晚', '在興仁之門旁住一晚'),
    headline: L(
      '낮에는 시장 골목,\n밤에는 흥인지문',
      'Market lanes by day,\nHeunginjimun by night',
      '昼は市場の路地へ、\n夜は興仁之門へ',
      '白天逛市场小巷，\n夜晚看兴仁之门',
      '白天逛市場小巷，\n夜晚看興仁之門'
    ),
    intro: L(
      '동대문 시장을 둘러본 뒤 방에서 잠시 쉬어 가세요. 해가 지면 불을 밝힌 흥인지문까지 가볍게 산책하기 좋습니다.',
      'After exploring Dongdaemun Market, take a break in your room. At dusk, stroll over to see Heunginjimun Gate light up.',
      '東大門市場を歩いたら、お部屋でひと休み。日が暮れたら、ライトアップされた興仁之門まで散歩に出かけてみませんか。',
      '逛完东大门市场，回房间歇一歇。傍晚再出门散步，去看看亮起灯光的兴仁之门。',
      '逛完東大門市場，回房間歇一歇。傍晚再出門散步，去看看亮起燈光的興仁之門。'
    ),
  };
  const room = L('객실 전경', 'Room interior', '客室全景', '客房全景', '客房全景');
  const bed = L('더블 벙커 침대', 'Double bunk bed', 'ダブルの二段ベッド', '双人双层床', '雙人上下舖');
  const seating = L('객실 테이블과 좌석', 'In-room table and seating', '客室のテーブルと座席', '客房桌椅', '客房桌椅');
  const vanity = L('객실 세면 공간', 'In-room vanity', '客室の洗面スペース', '客房洗手台', '客房洗手台');
  const roomPhotos = (numbers, label) => numbers.map(number => [image('rooms/' + number + '.webp'), label]);
  const space = (name, caption) => [image('spaces/' + name + '.webp'), caption];
  const lounge = L('공용 라운지', 'Lounge', 'ラウンジ', '公共休息区', '公共休息區');
  const hall = L('객실 복도', 'Guest room corridor', '客室フロアの廊下', '客房走廊', '客房走廊');
  const exterior = L('외관', 'Exterior', '外観', '外观', '外觀');
  const galleryCategories = [
    {
      id: 'rooms', label: L('객실', 'Rooms', '客室', '客房', '客房'),
      items: [
        ...roomPhotos(['001', '017'], room),
        ...roomPhotos(['006', '012', '018'], bed),
        ...roomPhotos(['036', '046', '014'], room),
        ...roomPhotos(['002', '008', '010', '011', '015', '016', '019'], seating),
      ],
    },
    {
      id: 'bathroom', label: L('욕실', 'Bathroom', '浴室', '浴室', '浴室'),
      items: [
        space('bathroom', L('객실 전용 욕실', 'Private bathroom', '客室専用バスルーム', '独立卫浴', '獨立衛浴')),
        space('shower', L('샤워 공간', 'Shower', 'シャワー', '淋浴间', '淋浴間')),
        ...roomPhotos(['003', '009', '037', '039', '040'], vanity),
        ...roomPhotos(['020'], L('창가 화장대', 'Dressing table by the window', '窓際のドレッサー', '窗边梳妆台', '窗邊梳妝台')),
      ],
    },
    {
      id: 'lounge', label: lounge,
      items: [
        space('lounge-wide', lounge), space('lounge-table', lounge),
        space('lounge-counter', L('공용 라운지 주방', 'Lounge kitchenette', 'ラウンジのキッチン', '休息区厨房', '休息區廚房')),
        space('window-seats', L('라운지 창가 좌석', 'Lounge window seats', '窓際の席', '窗边座位', '窗邊座位')),
        [image('lounge.webp'), lounge],
      ],
    },
    {
      id: 'facilities', label: L('편의 시설', 'Facilities', '館内設備', '设施', '設施'),
      items: [
        [image('kiosk.webp'), L('체크인 키오스크', 'Check-in kiosk', 'チェックイン機', '入住自助机', '入住自助機')],
        [image('laundry.webp'), L('공용 세탁시설', 'Laundry facilities', '共用ランドリー', '洗衣设施', '洗衣設施')],
        space('hallway', hall), space('floor-signs', hall), space('guest-floor', hall),
        space('corridor-entry', hall), space('corridor-lounge', hall),
      ],
    },
    {
      id: 'exterior', label: exterior,
      items: [
        space('exterior', L('선일빌딩 외관', 'Sunil Building exterior', 'ソニルビル外観', 'Sunil大厦外观', 'Sunil大樓外觀')),
        [image('building-entrance.webp'), L('건물 입구', 'Building entrance', '建物入口', '大楼入口', '大樓入口')],
      ],
    },
  ];
  const checkin = L('체크인', 'Check-in', 'チェックイン', '入住', '入住');
  const checkout = L('체크아웃', 'Check-out', 'チェックアウト', '退房', '退房');
  const self = L('키오스크 셀프 체크인', 'Self check-in kiosk', 'キオスクでセルフチェックイン', '自助机办理入住', '自助機辦理入住');
  const entryNotice = L(
    '개인 출입번호는 체크인 당일 15:00에 전달됩니다. 예약 메시지를 확인해 주세요.',
    'Your personal entry code is sent at 15:00 on check-in day. Check your booking messages.',
    '個別の入館コードはチェックイン当日の15:00に届きます。予約メッセージをご確認ください。',
    '个人门禁密码将于入住当天15:00发送，请查看预订消息。',
    '個人門禁密碼將於入住當天15:00傳送，請查看訂房訊息。'
  );
  const checkinSummary = L('15:00부터 4층 키오스크에서 셀프 체크인하세요. 예약자 이름은 예약 내역과 동일하게 입력해 주세요.', 'From 15:00, use the fourth-floor kiosk. Enter the guest name exactly as it appears on your reservation.', '15:00以降、4階のキオスクでお手続きください。予約と同じ氏名を入力してください。', '15:00起可在4楼自助机办理入住。请输入与预订记录完全一致的姓名。', '15:00 起可在4樓自助機辦理入住。請輸入與訂房紀錄完全相同的姓名。');
  const checkoutSummary = L('11:00까지 키오스크에서 체크아웃을 선택하고 객실 카드키를 키오스크 하단에 반납하세요.', 'By 11:00, select Check-out on the kiosk and return the key card in the slot below.', '11:00までにキオスクでチェックアウトを選び、下部の返却口にカードキーをお返しください。', '请在11:00前在自助机选择退房，并将房卡归还至下方回收口。', '請在11:00前於自助機選擇退房，並將房卡投入下方回收口。');
  const luggage = L('입·퇴실 당일 무료. 104호 앞 짐 보관소를 이용해 주세요.', 'Free on arrival and departure days. Use the luggage area in front of Room 104.', '到着日・出発日のみ無料。104号室前の荷物置き場をご利用ください。', '入住及退房当天免费。请使用104号房门前的行李寄存处。', '入住及退房當天免費。請使用104號房門前的行李寄放區。');
  const laundryInstructions = L('사용 방법과 세제 위치는 예약 메시지에서 확인해 주세요.', 'Check your booking message for instructions and the location of the detergent.', '使い方と洗剤の場所は予約メッセージでご確認ください。', '请在预订消息中查看使用方法和洗衣液的位置。', '請在訂房訊息中查看使用方式和洗衣精的位置。');
  const laundrySummary = L('공용 라운지 창가에 아래쪽 세탁기와 위쪽 건조기가 있습니다. ' + laundryInstructions.ko, 'The washer is below the dryer by the lounge window. ' + laundryInstructions.en, '共用ラウンジの窓際に洗濯機（下段）と乾燥機（上段）があります。' + laundryInstructions.ja, '公共休息区窗边下层是洗衣机，上层是烘干机。' + laundryInstructions.zh, '公共休息區窗邊下層是洗衣機，上層是烘乾機。' + laundryInstructions['zh-TW']);
  const towelGuide = L('사용한 수건은 객실의 타월 수거함에 넣어 주세요. 새 수건을 받는 방법은 예약 메시지에서 확인해 주세요.', 'Put used towels in the hamper in your room. Check your booking message for how to get fresh towels.', '使用済みのタオルは客室の回収かごに入れてください。新しいタオルの受け取り方は予約メッセージでご確認ください。', '请将用过的毛巾放入客房的回收篮，在预订消息中查看新毛巾的领取方式。', '請將用過的毛巾放入客房的回收籃，並在訂房訊息中查看新毛巾的領取方式。');
  const climateSummary = L('객실 냉난방은 에어컨 리모컨으로 조절할 수 있습니다.', 'Use the air conditioner remote to control your room temperature.', '室温は客室のエアコンのリモコンで調整できます。', '请使用空调遥控器调节客房温度。', '請使用冷氣遙控器調整客房溫度。');
  const trashSummary = L('객실 쓰레기통 또는 공용 라운지 세탁기 맞은편의 분리수거함을 이용해 주세요.', 'Use the room bin or the labelled sorting bins opposite the washing machine in the shared lounge.', '客室のごみ箱、または共用ラウンジの洗濯機向かいの分別用ごみ箱をご利用ください。', '请使用客房垃圾桶或公共休息区洗衣机对面的分类垃圾桶。', '請使用客房垃圾桶，或公共休息區洗衣機對面的分類垃圾桶。');
  const helpTitle = L('도움이 필요할 때', 'Need help?', 'お困りのとき', '需要帮助时', '需要協助時');
  const roomsCount = L('11객실 · 최대 44명', '11 rooms · 44 guests max.', '全11室・最大44名', '11间客房，最多44人', '11間客房，最多44人');
  const pages = {
    checkin: {
      title: checkin, summary: checkinSummary, kioskImage: image('kiosk.webp'),
      sections: [
        { title: helpTitle, body: contact },
        { title: self, steps: list(checkinSummary, entryNotice,
          L('화면 안내에 따라 객실 카드키를 수령하세요. 분실한 카드키는 재발급되지 않으니 보관에 유의해 주세요.', 'Follow the screen to collect your key card. Keep it safe because lost cards cannot be reissued.', '画面の指示に従ってカードキーをお受け取りください。紛失時は再発行できません。', '请按屏幕指示领取房卡。房卡遗失后无法补发，请妥善保管。', '請依螢幕指示領取房卡。房卡遺失後無法補發，請妥善保管。'),
          L('얼리 체크인은 불가합니다.', 'Early check-in is unavailable.', 'アーリーチェックインはできません。', '无法提前入住。', '無法提早入住。')) },
      ],
    },
    checkout: {
      title: checkout, summary: checkoutSummary,
      sections: [{ title: L('퇴실 전 확인', 'Before you leave', '出発前の確認', '退房前', '退房前'), steps: list(
        L('사용한 수건과 침구는 객실 내 타월 수거함에, 쓰레기는 쓰레기통에 넣어 주세요.', 'Place used towels and bed linen in the room’s towel hamper and rubbish in the bin.', '使用済みのタオルとリネンは客室のタオル回収かごに、ごみはごみ箱に入れてください。', '请将用过的毛巾和床上用品放进客房的毛巾回收篮，垃圾放进垃圾桶。', '請將用過的毛巾和寢具放進客房的毛巾回收籃，垃圾放進垃圾桶。'),
        L('공용 라운지에서 사용한 물품은 제자리에 두고 객실 에어컨을 끈 뒤 창문과 문을 닫아 주세요.', 'Return shared lounge items, switch off the air conditioner and close your window and door.', 'ラウンジの備品は元に戻し、エアコンを切って窓とドアを閉めてください。', '请归还休息区物品，关闭空调并关好门窗。', '請將休息區物品歸位、關閉冷氣並關好門窗。'),
        L('레이트 체크아웃은 불가합니다.', 'Late check-out is unavailable.', 'レイトチェックアウトはできません。', '无法延迟退房。', '無法延後退房。')) }],
    },
    wifi: {
      title: 'Wi-Fi',
      summary: L(`Wi-Fi 이름은 ${network}입니다. ${wifiHelp.ko}`, `Connect to ${network}. ${wifiHelp.en}`, `${network}に接続してください。${wifiHelp.ja}`, `请连接 ${network}。${wifiHelp.zh}`, `請連線至 ${network}。${wifiHelp['zh-TW']}`),
      network,
      unavailable: L('비밀번호를 불러오지 못했습니다.', 'Could not load the password.', 'パスワードを取得できませんでした。', '无法加载密码。', '無法載入密碼。'),
      retry: L('다시 시도', 'Retry', '再試行', '重试', '重試'),
      networkLabel: L('네트워크 이름', 'Network name', 'ネットワーク名', '网络名称', '網路名稱'),
      accessLabel: L('비밀번호', 'Password', 'パスワード', '密码', '密碼'),
      routerLabel: L('공유기 위치', 'Router location', 'ルーターの場所', '路由器位置', '路由器位置'),
      routerLocation: L('공용 화장실 옆 직원 전용실(Staff Only)에 있습니다. 공유기 조작은 직원에게 맡겨 주세요.', 'The router is in the Staff Only room next to the shared restroom. Only staff may enter.', '共用トイレの隣のスタッフ専用室（Staff Only）にあります。お客様は入室できません。', '位于公共卫生间旁的员工专用室（Staff Only），仅限员工进入。', '位於公共洗手間旁的員工專用室（Staff Only），僅限員工進入。'),
      tipLabel: L('연결이 안 될 때', 'Trouble connecting?', '接続できないとき', '连接失败时', '連線失敗時'),
      tip: L('기기에서 Wi-Fi를 껐다 켠 뒤 위의 네트워크 이름을 다시 선택해 주세요.', 'Turn Wi-Fi off and back on, then select the network shown above.', '端末のWi-Fiを入れ直し、上記のネットワークをもう一度選択してください。', '请关闭设备的 Wi-Fi 后重新开启，再选择上方的网络。', '請將裝置的 Wi-Fi 關閉後再開啟，重新選擇上方的網路。'),
    },
    appliances: {
      title: L('객실·시설 이용', 'Rooms & facilities', '客室・設備案内', '客房与设施', '客房與設施'),
      summary: climateSummary,
      devices: [
        {
          name: L('냉방·난방', 'Heating & cooling', '冷暖房', '冷暖空调', '冷暖空調'),
          image: image('rooms/012.webp'),
          steps: list(
            L('리모컨이 작동하지 않으면 게스트 박스에서 건전지를 확인해 주세요.', 'If the remote does not work, check the guest box for batteries.', 'リモコンが動かない場合はゲストボックスの電池をご確認ください。', '遥控器没有反应时，可到旅客用品箱查看是否有电池。', '遙控器沒有反應時，可到旅客用品箱查看是否有電池。'),
            L('작동이 계속 안 되면 키오스크 옆 전화기를 이용하세요. 퇴실할 때는 전원을 꺼 주세요.', 'If the unit still will not work, use the phone by the kiosk. Switch the unit off at checkout.', '解決しない場合はキオスク横の電話をご利用ください。チェックアウト時に電源をお切りください。', '仍无法运行时，请使用自助机旁的电话。退房时请关机。', '仍無法運作時，請使用自助機旁的電話。退房時請關機。')
          ),
        },
        {
          name: L('공용 라운지', 'Shared lounge', '共用ラウンジ', '公共休息区', '公共休息區'),
          image: image('lounge.webp'),
          steps: list(
            L('라운지에서는 준비해 온 음식만 데워 드세요. 취사와 기름을 쓰는 조리는 불가합니다.', 'Use the microwave only to reheat prepared food. No cooking or frying.', 'ラウンジでは調理済みの食品の温めのみ可能です。調理や揚げ物は禁止です。', '仅可加热熟食，不可烹饪或油炸。', '僅可加熱熟食，禁止烹飪或油炸。'),
            L('사용한 식기는 깨끗이 씻어 제자리에 놓아 주세요.', 'Wash the dishes you use and put them back.', '食器は洗って元の場所にお戻しください。', '餐具用后请洗净放回原处。', '餐具用後請洗淨放回原處。')
          ),
        },
      ],
      bathroom: list(
        L('객실당 수건 8장을 제공합니다. 사용한 수건은 객실 내 타월 수거함에 넣어 주세요.', 'Each room has eight towels. Put used towels in your room’s towel hamper.', '各室にタオルを8枚ご用意しています。使用済みタオルは客室内の回収かごに入れてください。', '每间客房提供8条毛巾。用过的毛巾请放入房间里的回收篮。', '每間客房提供8條毛巾。用過的毛巾請放入客房內的回收籃。'),
        L('추가 수건은 예약 메시지를 확인해 주세요. 고데기와 여분의 충전 케이블은 104호 앞 게스트 박스에서 확인할 수 있어요.', 'Check your booking message for extra towels. Look in the guest box outside room 104 for a hair iron and spare charging cables.', '追加タオルは予約メッセージをご確認ください。ヘアアイロンや予備の充電ケーブルは104号室前のゲストボックスをご確認ください。', '额外毛巾请查看预订消息。可在104室前的旅客用品箱查看是否有直发夹和备用充电线。', '額外毛巾請查看訂房訊息。可在104室前的旅客用品箱查看是否有離子夾和備用充電線。')
      ),
      tv: {
        name: L('객실 TV', 'Room TV', '客室のテレビ', '客房电视', '客房電視'),
        image: image('rooms/011.webp'),
        steps: list(
          L('화면이 계속 나오지 않으면 키오스크 옆 전화기로 알려 주세요.', 'If the screen stays blank, use the phone by the kiosk for help.', '画面が映らない場合は、キオスク横の電話でお知らせください。', '若仍无画面，请使用自助机旁的电话求助。', '若仍無畫面，請使用自助機旁的電話求助。')
        ),
      },
    },
    laundry: {
      title: L('세탁·건조', 'Washer & dryer', '洗濯・乾燥', '洗衣与烘干', '洗衣與烘乾'),
      summary: laundrySummary,
      photo: image('laundry.webp'),
      sections: [{ steps: list(
        L('세탁통에 물이 고이거나 기기가 멈추면 사용을 중단하고 키오스크 옆 전화기로 알려 주세요.', 'If water pools in the drum or the machine stalls, stop using it and call from the phone by the kiosk.', '槽に水がたまったり動作が止まったりした場合は使用を中止し、キオスク横の電話でお知らせください。', '如果滚筒积水或机器停转，请停止使用并用自助机旁的电话求助。', '如果滾筒積水或機器停止運轉，請停止使用並以自助機旁的電話求助。')
      ) }],
    },
    trash: {
      title: L('쓰레기 분리배출', 'Waste & recycling', 'ごみの分別', '垃圾分类', '垃圾分類'), summary: trashSummary,
      sections: [{ title: L('배출 장소와 시간', 'Where and when', '場所と時間', '投放地点和时间', '投放地點與時間'), steps: list(
        L('일반 쓰레기와 재활용은 공용 라운지 세탁기 맞은편에서 표시대로 분리해 주세요.', 'Separate general rubbish and recycling using the labelled bins opposite the washing machine.', '洗濯機向かいの表示に従い、一般ごみと資源ごみを分別してください。', '请按洗衣机对面的标识分开投放普通垃圾和回收物。', '請依洗衣機對面的標示分開投放一般垃圾和回收物。'),
        L('장기 투숙 시 청소 직원이 있는 11:00~15:00에 세탁기 맞은편 테이블 위에 종류별로 나눠 놓아 주세요.', 'For longer stays, leave sorted waste on the table opposite the washer between 11:00 and 15:00, when housekeeping is on site.', '長期滞在の場合は、清掃スタッフのいる11:00～15:00に洗濯機の向かいのテーブルに分別して置いてください。', '长期入住请在清洁人员在岗的11:00至15:00，将垃圾分类放在洗衣机对面的桌上。', '長期住宿請於清潔人員在場的11:00至15:00，將垃圾分類放在洗衣機對面的桌上。'),
        L('별도 음식물통은 없습니다. 종량제 봉투가 필요하면 예약 플랫폼으로 요청해 주세요.', 'There is no separate food waste bin. Request an official rubbish bag through your booking platform if needed.', '生ごみ専用容器はありません。指定ごみ袋が必要な場合はご予約先のメッセージからご連絡ください。', '没有专用厨余桶。如需要专用垃圾袋，请通过预订平台联系。', '沒有專用廚餘桶。如需專用垃圾袋，請透過訂房平台聯繫。')) }],
    },
    rules: {
      title: L('숙소 이용 규칙', 'House rules', '宿泊ルール', '住宿规则', '住宿規則'),
      summary: L('모두가 편안히 머물 수 있도록 아래 규칙을 지켜 주세요.', 'Help everyone enjoy a comfortable stay by following these rules.', '皆さまが快適に過ごせるよう、以下のルールをお守りください。', '请遵守以下规则，让所有住客舒适休息。', '請遵守以下規則，讓所有住客舒適休息。'),
      sections: [{ steps: list(
        L('실내 금연. 반려동물, 예약 인원 외 방문객 및 파티는 허용되지 않습니다.', 'No indoor smoking, pets, unregistered visitors or parties.', '館内禁煙。ペット、未登録の来訪者、パーティーは禁止です。', '室内禁烟，禁止宠物、未登记访客及聚会。', '室內禁菸，禁止寵物、未登記訪客及派對。'),
        L('22:00 이후에는 소음을 줄여 주세요.', 'Keep noise down after 22:00.', '22:00以降はお静かにお過ごしください。', '22:00后请保持安静。', '22:00 後請保持安靜。'),
        L('취사와 기름을 이용한 조리는 불가합니다. 냄새가 강한 음식도 삼가 주세요.', 'No cooking or frying. Please avoid strong-smelling food.', '自炊や油を使う調理は禁止です。においの強い食品はお控えください。', '禁止烹饪及油炸，请勿食用气味浓烈的食物。', '禁止烹飪及油炸，請勿食用氣味濃烈的食物。'),
        L('상업 촬영은 사전 승인이 필요합니다. 기물 파손 시 숙소에 알려 주세요.', 'Commercial filming needs advance approval. Please report any damage to the hostel.', '商業撮影には事前承認が必要です。備品を破損した場合は宿へご連絡ください。', '商业拍摄需提前获得许可。如有物品损坏，请通知住宿方。', '商業拍攝需事先取得許可。如有物品損壞，請通知住宿方。')) }],
    },
  };

  // Read guest-facing details from the same records as the pages, online and offline.
  function stayAnswer(question, language) {
    const q = question.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const t = value => value[language] || value.ko;
    if (!/wifi|와이파이|무선인터넷|无线网络|無線網路/.test(q) &&
        /출입(번호|비밀|코드|비번)|현관(문)?(비밀|비번|번호)|입실(코드|비번)|entrycode|accesscode|doorcode|doorpin|入館コード|入室コード|暗証番号|门禁密码|門禁密碼|入户密码|入門密碼/.test(q)) {
      return t(entryNotice);
    }
    if (/(세탁기|건조기|워시타워).*(고장|오류|멈|안돌|안돼|안되|물이고)|(?:washer|dryer|laundrymachine).*(brok|stuck|stopp|notwork|wontstart|error)|(?:洗濯機|乾燥機|洗衣机|洗衣機|烘干机|烘乾機).*(止ま|故障|動かな|停|坏|壞)/.test(q)) {
      return t(pages.laundry.sections[0].steps)[0];
    }
    if (/종량제|쓰레기봉투|음식물쓰레기|foodwaste|(?:trash|rubbish|garbage)bag|ごみ袋|ゴミ袋|生ごみ|垃圾袋|厨余|廚餘/.test(q)) {
      return t(pages.trash.sections[0].steps)[2];
    }
    if (/분리배출|분리수거|쓰레기배출|쓰레기버|wastedisposal|recycling|garbagedisposal|ごみの分別|ゴミの分別|垃圾分类|垃圾分類/.test(q)) {
      return t(pages.trash.sections[0].steps).join(' ');
    }
    if (/숙소전체정원|전체객실수|객실수$|객실이?(총)?몇개|방이?(총)?몇개|숙소최대인원|숙소전체최대|총몇명까지|totalrooms|howmanyrooms|numberofrooms|客室数|客室は何室|多少间客房|多少間客房|总房间数|總房間數/.test(q)) {
      return t(roomsCount);
    }
    if (!/공항|airport|空港|机场|機場/.test(q) && /엘리베이터|엘레베이터|승강기|짐이?많|큰캐리어|숙소찾아|택시하차|숙소입구|건물입구|elevator|heavyluggage|bigluggage|taxidropoff|buildingentrance|エレベーター|大きな荷物|电梯|電梯|大件行李/.test(q)) {
      return pages.transport.walk.map(step => t(step.body)).join(' ');
    }
    return '';
  }

  window.EXTAY_DONGDAEMUN_DATA = {
    stayAnswer,
    brand, address, station, maps, contact, pages, roomsCount, editorial, towelGuide,
    heroSubtitle: 'A TRAVEL TO EXPERIENCE ENJOY',
    homeGallery: [[image('rooms/017.webp'), room], [image('rooms/012.webp'), bed], [image('rooms/003.webp'), vanity]],
    galleryCategories,
    about: {
      kicker: 'STAY STORY', title: 'Extay Dongdaemun',
      body: L('흥인지문과 동대문역 사이, 선일빌딩 4층에 자리한 아늑한 호스텔입니다. 객실에는 상·하단이 각각 더블 사이즈인 벙커 침대와 전용 욕실이 있습니다. 일부 객실에서는 창밖으로 흥인지문을 볼 수 있습니다.', 'A cozy hostel on the fourth floor of Sunil Building, next to Heunginjimun Gate and Dongdaemun Station. Rooms have a double mattress on each bunk and a private bathroom. Some rooms look out toward the gate.', '東大門駅と興仁之門のそば、ソニルビル4階のホステルです。客室には上下段ともダブルサイズの二段ベッドと専用バスルームがあり、一部の客室からは興仁之門を望めます。', '旅舍位于东大门站和兴仁之门旁 Sunil 大厦4楼。客房配有上下层均为双人尺寸的双层床及独立浴室。部分客房可看到兴仁之门。', '旅館位於東大門站及興仁之門旁的 Sunil 大樓4樓。客房設有上下層皆為雙人尺寸的上下舖與獨立衛浴。部分客房可眺望興仁之門。'),
      facts: [roomsCount, L('객실마다 전용 욕실', 'Private bathroom in every room', '全室専用バスルーム', '每间客房有独立浴室', '每間客房皆有獨立衛浴'), station],
    },
    navigation: {
      label: L('빠른 메뉴', 'Quick links', 'クイックメニュー', '快捷菜单', '快捷選單'),
      tabs: list(
        L('홈', 'Home', 'ホーム', '首页', '首頁'),
        L('공간', 'Rooms', '客室', '客房', '客房'),
        L('투숙 가이드', 'Stay guide', '宿泊ガイド', '入住指南', '住宿指南'),
        L('로컬 추천', 'Local picks', '周辺おすすめ', '周边推荐', '周邊推薦'),
        L('예약하기', 'Book', '予約', '预订', '訂房')
      ),
      storage: L('104호 앞', 'By room 104', '104号室前', '104室门前', '104室門前'),
      guideIntro: L('숙소에 오는 길부터 퇴실까지 필요한 안내를 모았습니다.', 'Plan your arrival, stay and check-out.', 'アクセスからチェックアウトまでのご案内です。', '查看从抵达到退房的实用信息。', '查看從抵達到退房的實用資訊。'),
    },
    assistance: {
      title: L('체크인이 안 되시나요?', 'Trouble checking in?', 'チェックインでお困りですか？', '入住时遇到问题？', '入住時遇到問題？'),
      issues: [
        [L('예약자 이름이 조회되지 않아요', 'My reservation cannot be found', '予約が見つからない', '查不到预订', '查不到訂房資料'),
          L('예약 확인서의 숙소명과 입실일을 확인하세요. 15시부터 예약자 이름을 띄어쓰기까지 예약 내역과 똑같이 입력해 주세요.', 'Check the property and arrival date on your confirmation. From 15:00, enter the guest name exactly as booked, including spaces.', '宿泊施設名と宿泊日をご確認ください。15時以降、予約確認書の氏名をスペースも含めてそのまま入力してください。', '请核对住宿名称和入住日期。15:00起，请按订单原样输入预订人姓名，保留空格。', '請核對住宿名稱和入住日期。15:00起，請依訂單輸入訂房人姓名，保留空格。')],
        [L('카드키가 나오지 않아요', 'No key card came out', 'カードキーが出てこない', '未取到房卡', '未取到房卡'),
          L('화면에 남은 절차가 있는지 확인하세요. 체크인이 끝났는데도 카드키가 나오지 않으면 호스트에게 카드키를 받지 못했다고 알려 주세요.', 'Check the screen for unfinished steps. If check-in is complete, message the host that your key card was not issued.', '画面に未完了の手順がないかご確認ください。手続きが完了してもカードキーが出ない場合はホストにお知らせください。', '请查看屏幕是否还有未完成的步骤。若已办理入住仍未取到房卡，请联系房东。', '請查看螢幕是否還有未完成的步驟。若已辦理入住仍未取到房卡，請聯絡房東。')],
        [L('키오스크가 작동하지 않아요', 'The kiosk is not responding', '端末が反応しない', '自助机无响应', '自助機無回應'),
          L('4층 키오스크 앞에 있다고 호스트에게 알려 주세요. 화면이 꺼져 있는지, 어떤 오류 문구가 보이는지 함께 적어 주세요.', 'Tell the host you are at the fourth-floor kiosk. Describe the blank screen or include the error message you see.', '4階の端末前にいることをホストに伝え、画面が消えているか、表示されているエラーの内容をお知らせください。', '请告诉房东您在4楼自助机前，并说明屏幕是否黑屏或出现了什么错误提示。', '請告訴房東您在4樓自助機前，並說明螢幕是否黑屏或出現了什麼錯誤提示。')],
      ],
      contactTitle: L('예약 플랫폼으로 문의하는 방법', 'How to message the host', '予約サイトでの連絡方法', '如何通过预订平台联系房东', '如何透過訂房平台聯絡房東'),
      steps: list(
        L('예약한 앱이나 웹사이트에서 내 예약을 여세요.', 'Open your bookings in the app or website you used to book.', '予約したアプリやサイトで予約一覧を開きます。', '在预订时使用的应用或网站上打开订单列表。', '在訂房時使用的應用程式或網站開啟訂單列表。'),
        L('익스테이 동대문 예약을 선택하고 메시지 또는 숙소 문의를 누르세요.', 'Select your Extay Dongdaemun reservation and choose the message or contact option.', 'エクステイ東大門の予約を選び、メッセージまたは宿泊施設への問い合わせを開きます。', '选择 Extay 东大门的订单，点击发消息或联系住宿方。', '選擇 Extay 東大門的訂單，點選傳送訊息或聯絡住宿方。'),
        L('예약자 이름, 입실일과 도움이 필요한 내용을 보내 주세요.', 'Send the guest name, arrival date and a description of the problem.', '予約者名、チェックイン日、お困りの内容を送信してください。', '发送预订人姓名、入住日期和需要帮助的事项。', '傳送訂房人姓名、入住日期和需要協助的事項。')
      ),
    },
    taxi: {
      title: L('택시 기사님께 보여 주세요', 'Show this to your taxi driver', 'タクシーの運転手に見せてください', '请出示给出租车司机', '請出示給計程車司機'),
      copy: L('한글 주소 복사', 'Copy Korean address', '韓国語の住所をコピー', '复制韩文地址', '複製韓文地址'),
      expand: L('크게 보기', 'Enlarge', '拡大表示', '放大查看', '放大查看'),
      close: L('닫기','Close','閉じる','关闭','關閉'),
      copyHelp: L('주소를 길게 눌러 복사하세요.', 'Press and hold the address to copy it.', '住所を長押ししてコピーしてください。', '请长按地址复制。', '請長按地址複製。'),
    },
    faqTitle: L('자주 묻는 질문', 'Frequently asked questions', 'よくある質問', '常见问题', '常見問題'),
    faqs: [
      [L('체크인 전에 짐을 맡길 수 있나요?', 'Can I leave bags before check-in?', 'チェックイン前に荷物を預けられますか？', '入住前可以寄存行李吗？', '入住前可以寄放行李嗎？'),
        L('네. 입실 당일 104호 앞 짐 보관소를 무료로 이용하세요.', 'Yes. Storage in front of Room 104 is free on your arrival day.', 'はい。到着当日は104号室前の荷物置き場を無料で利用できます。', '可以。入住当天可免费使用104号房门前的行李寄存区。', '可以。入住當天可免費使用104號房門前的行李寄放區。'), 'checkin', 'stay-bags'],
      [L('체크아웃 후에도 짐을 맡길 수 있나요?', 'Can I leave bags after check-out?', 'チェックアウト後も荷物を預けられますか？', '退房后可以寄存行李吗？', '退房後可以寄放行李嗎？'),
        L('네. 퇴실 당일에 한해 104호 앞에 무료로 보관할 수 있습니다.', 'Yes. Storage in front of Room 104 is free on your departure day only.', 'はい。出発当日に限り104号室前に無料で預けられます。', '可以，仅限退房当天免费寄存在104号房门前。', '可以，僅限退房當天免費寄放在104號房門前。'), 'checkin', 'stay-bags'],
      [L('얼리 체크인이나 레이트 체크아웃이 가능한가요?', 'Can I check in early or check out late?', '早めのチェックインや遅めのチェックアウトはできますか？', '可以提前入住或延迟退房吗？', '可以提前入住或延遲退房嗎？'),
        L('얼리 체크인과 레이트 체크아웃은 불가합니다. 체크인은 15:00부터, 체크아웃은 11:00까지입니다.', 'Early check-in and late check-out are unavailable. Check in from 15:00 and check out by 11:00.', 'どちらもできません。チェックインは15時から、チェックアウトは11時までです。', '均不提供。15:00起入住，11:00前退房。', '均不提供。15:00起入住，11:00前退房。'), 'checkin'],
      [L('Wi-Fi 비밀번호는 어디서 확인하나요?', 'Where can I find the Wi-Fi password?', 'Wi-Fiのパスワードはどこで確認できますか？', '在哪里查看 Wi-Fi 密码？', '在哪裡查看 Wi-Fi 密碼？'), wifiHelp, 'wifi'],
      [L('수건은 어떻게 교체하나요?', 'How do I get fresh towels?', 'タオルを交換するには？', '如何更换毛巾？', '如何更換毛巾？'),
        towelGuide],
      [L('세탁기는 어떻게 이용하나요?', 'How do I use the washing machine?', '洗濯機の使い方は？', '如何使用洗衣机？', '如何使用洗衣機？'), laundrySummary, 'laundry'],
      [L('주차가 가능한가요?', 'Where can I park?', '駐車場はありますか？', '可以停车吗？', '可以停車嗎？'),
        L('건물 내 주차는 불가합니다. 인근 유료 주차장을 이용해 주세요.', 'Please use a nearby paid car park. There is no on-site guest parking.', '館内に宿泊者用駐車場はありません。近隣の有料駐車場をご利用ください。', '楼内无住客停车位，请使用附近的收费停车场。', '大樓內無住客停車位，請使用附近的收費停車場。'), 'transport', 'arrivalParking'],
      [L('호스트에게 어떻게 연락하나요?', 'How do I contact the host?', 'ホストへの連絡方法は？', '如何联系房东？', '如何聯絡房東？'), contact, 'checkin', 'stay-help'],
    ],
    essentials: [
      { label: checkin, value: '15:00', display: L('15:00부터','From 15:00','15:00から','15:00 起','15:00 起'), icon: 'login', section: 'stay-in' },
      { label: checkout, value: '11:00', display: L('11:00까지','By 11:00','11:00まで','11:00 前','11:00 前'), icon: 'logout', section: 'stay-out' },
      { label: L('셀프 체크인','Self check-in','セルフチェックイン','自助入住','自助入住'), display: L('4층 키오스크','4F kiosk','4階の端末','4楼自助机','4樓自助機'), icon: 'key', section: 'stay-in' },
      { label: L('짐 보관','Luggage storage','荷物預かり','行李寄存','行李寄放'), display: L('104호 앞 · 무료','Free by Room 104','104号室前・無料','104室前 · 免费','104室前 · 免費'), icon: 'luggage', section: 'stay-bags' },
    ],
    luggage: { label: L('짐 보관', 'Luggage storage', '荷物預かり', '行李寄存', '行李寄放'), value: luggage },
    parking: {
      kicker: 'PARKING', title: L('주차 정보', 'Parking', '駐車場情報', '停车信息', '停車資訊'),
      onSite: L('건물 내 주차 불가', 'No on-site parking', '建物内に駐車場なし', '大厦不提供停车位', '大樓無停車位'),
      intro: L('인근 유료 주차장을 이용해 주세요.', 'Use a nearby paid car park.', '近隣の有料駐車場をご利用ください。', '请使用附近的收费停车场。', '請使用附近的收費停車場。'),
      places: [{ name: L('동대문 관광호텔 민영주차장', 'Dongdaemun Tourist Hotel car park', '東大門観光ホテル民営駐車場', '东大门观光酒店民营停车场', '東大門觀光飯店民營停車場'),
        address: L('서울 종로구 창신동 444-1', '444-1 Changsin-dong, Jongno-gu, Seoul', 'ソウル 鍾路区 昌信洞444-1', '首尔钟路区昌信洞444-1', '首爾鐘路區昌信洞444-1'),
        note: L('1시간 4,000원 · 1일 최대 20,000원. 실제 요금은 현장 안내를 확인해 주세요.', '₩4,000 per hour, up to ₩20,000 per day. Check the posted rates on arrival.', '1時間4,000ウォン、1日最大20,000ウォン。現地の料金表示もご確認ください。', '每小时4,000韩元，每日上限20,000韩元。请以现场标价为准。', '每小時4,000韓元，每日上限20,000韓元。請以現場標價為準。') }],
    },
    ota: {
      hint: L('예약 플랫폼', 'Booking platforms', '予約サイト', '预订平台', '訂房平台'),
      links: [
        ['airbnb', 'Airbnb', 'https://www.airbnb.co.kr/rooms/1358497273685763867', 'airbnb-official.svg'],
        ['booking', 'Booking.com', 'https://www.booking.com/hotel/kr/igseutei-dongdaemunyeogjeom.ko.html', 'booking-com.svg'],
        ['agoda', 'Agoda', 'https://www.agoda.com/ko-kr/NewSite/ko-kr/hotel/index/66160149', 'agoda-official.png'],
        ['trip', 'Trip.com', 'https://kr.trip.com/hotels/cityname-hotel-detail-126523268/hotelname/', 'trip-com.svg'],
      ].map(([id, label, url, file]) => ({ id, label, url, logo: image('platforms/' + file) })),
    },
    ui: {
      copy: L('복사', 'Copy', 'コピー', '复制', '複製'),
      copied: L('복사했어요', 'Copied', 'コピーしました', '已复制', '已複製'),
      noAnswer: L('예약 메시지를 확인해 주세요.', 'Please check your booking message.', '予約メッセージをご確認ください。', '请查看预订消息。', '請查看訂房訊息。'),
      print: L('가이드북 인쇄·저장', 'Print or save guidebook', 'ガイドブックを印刷・保存', '打印或保存指南', '列印或儲存指南'),
    },
  };
  window.EXTAY_DONGDAEMUN_DATA_TEXT = { L, mapSearch, self };
})();
