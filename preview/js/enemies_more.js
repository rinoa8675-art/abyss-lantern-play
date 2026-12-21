'use strict';
/* 추가 적 67종 — 막마다 일반·정예·보스를 더하고 D.ACTS에 섞어 넣습니다.
   그림 종류(k)는 js/foes_art2.js의 FOE_K 확장에 있습니다. */
(function () {
  const { EN, cyc, pick } = D._h;
  const ACT = D.ACTS;
  const push = (i, key, list) => { for (const x of list) ACT[i][key].push(x); };
  // 체력 절반 이하일 때 다른 행동 목록으로 바뀌는 AI
  const phase = (a, b) => (e, t, r) => (e.hp * 2 <= e.maxHp ? b : a)(e, t, r);
  // 처음 한 번만 하는 행동 뒤에 반복
  const opener = (first, rest) => (e, t, r) => (t === 0 ? first : rest(e, t - 1, r));

  /* ───────── 1막: 잿빛 숲 ───────── */
  EN('ashbat', '재 박쥐', [12, 15], { k: 'bat', a: '#7a6f6a', b: '#231c1c', e: '#ff7a3c' }, { bite: { n: '흡혈 물기', atk: 4, heal: 3 }, screech: { n: '날카로운 울음', atk: 2, debuff: { weak: 1 } } }, pick({ bite: 6, screech: 4 }));
  EN('crow', '잿까마귀', [16, 19], { k: 'crow', a: '#4a4652', b: '#121016', e: '#ffcf5b' }, { peck: { n: '쪼기', atk: 3, hits: 2 }, eye: { n: '눈 쪼기', atk: 5, debuff: { vuln: 1 } }, ruffle: { n: '깃털 세우기', block: 6 } }, cyc(['peck', 'eye', 'ruffle']));
  EN('toad', '늪 두꺼비', [34, 38], { k: 'toad', a: '#7f9a4a', b: '#26301a', e: '#ffd23c' }, { slime: { n: '독 점액', atk: 4, add: ['x_slime', 2, 'discard'] }, tongue: { n: '혀 채찍', atk: 10 }, swell: { n: '배 부풀리기', block: 9, buff: { str: 1 } } }, cyc(['slime', 'tongue', 'swell', 'tongue']));
  EN('bramble', '가시 덩굴', [26, 30], { k: 'vine', a: '#5a7a3a', b: '#1a2a12', e: '#ff5a7a' }, { lash: { n: '덩굴 채찍', atk: 6 }, snare: { n: '얽어매기', atk: 3, debuff: { frail: 1, weak: 1 } }, drink: { n: '뿌리 흡수', heal: 6, block: 4 } }, cyc(['snare', 'lash', 'drink', 'lash']), { start: e => { e.st.thorns = 1; } });
  EN('snail', '잿껍질 달팽이', [28, 32], { k: 'snail', a: '#c89a6a', b: '#3a2416', e: '#9affd0' }, { trail: { n: '끈적한 길', atk: 5, debuff: { weak: 1 } }, ram: { n: '껍질 박치기', atk: 10 }, hide: { n: '껍질 속으로', block: 12, buff: { curl: 6 } } }, cyc(['trail', 'ram', 'hide']), { start: e => { e.st.curl = 8; } });
  EN('boar', '재 멧돼지', [38, 42], { k: 'boar', a: '#7a5a46', b: '#24170f', e: '#ff6a2b' }, { snort: { n: '콧김', buff: { str: 2 }, block: 5 }, charge: { n: '돌진', atk: 13 }, gore: { n: '엄니 들이받기', atk: 5, hits: 2 } }, cyc(['snort', 'charge', 'gore', 'charge']));
  EN('scare', '그을린 허수아비', [32, 36], { k: 'scarecrow', a: '#b8955a', b: '#3a2a16', e: '#ff8a2b' }, { reap: { n: '녹슨 낫', atk: 9 }, call: { n: '까마귀 부르기', fn: e => E.summon('crow', 1), block: 6 }, stuff: { n: '짚 채우기', block: 10, heal: 4 } }, cyc(['reap', 'call', 'reap', 'stuff']));
  EN('candle', '촛농 망령', [20, 24], { k: 'candle', a: '#e8d8b8', b: '#5a3a2a', e: '#ffb43c' }, { drip: { n: '뜨거운 촛농', atk: 4, debuff: { burn: 3 } }, flare: { n: '불꽃 키우기', buff: { str: 1 }, block: 5 } }, pick({ drip: 7, flare: 3 }));
  EN('fox', '재여우', [22, 26], { k: 'fox', a: '#d87a3a', b: '#3a160a', e: '#fff2a0' }, { tails: { n: '꼬리불', atk: 3, hits: 2, debuff: { burn: 2 } }, trick: { n: '홀리기', debuff: { weak: 1, vuln: 1 } }, nip: { n: '물기', atk: 7 } }, pick({ tails: 5, trick: 2, nip: 3 }));
  EN('stump', '썩은 그루터기', [40, 44], { k: 'treant', a: '#6a5a42', b: '#1e1810', e: '#b8ff6a', s: .9 }, { root: { n: '뿌리 찌르기', atk: 8 }, ring: { n: '나이테 굳히기', block: 9 }, spore: { n: '곰팡이 뿜기', atk: 3, debuff: { weak: 1 } } }, cyc(['root', 'ring', 'spore', 'root']), { start: e => { e.st.plate = 2; } });
  EN('bigmoss', '큰 이끼 덩이', [44, 48], { k: 'slime', a: '#5aa84a', b: '#1a3a16', e: '#e8ff8a', s: 1.2 }, { slam: { n: '덮치기', atk: 10 }, goo: { n: '진득한 점액', atk: 4, add: ['x_slime', 1, 'discard'] } }, cyc(['goo', 'slam']), { start: e => { e.st.split = 1; }, onHalf: e => { E.splitEnemy(e, 'moss'); } });
  EN('emberslime', '잿불 방울', [18, 22], { k: 'slime', a: '#ff8a3c', b: '#4a1a08', e: '#fff2a0', s: .9 }, { spit: { n: '불씨 뱉기', atk: 3, add: ['x_cinder', 1, 'discard'] }, bite: { n: '뜨거운 몸통', atk: 6 } }, pick({ spit: 5, bite: 5 }));
  EN('twigspider', '나뭇가지 거미', [20, 24], { k: 'spider', a: '#6a5a46', b: '#1a140e', e: '#c8ff7a', s: .8 }, { web: { n: '거미줄 치기', atk: 3, add: ['x_wound', 1, 'discard'] }, bite: { n: '독니', atk: 7 } }, cyc(['web', 'bite', 'bite']));
  EN('cub', '재 늑대 새끼', [14, 17], { k: 'beast', a: '#a8a2a0', b: '#3a3436', e: '#ffb45b', s: .8 }, { nip: { n: '깨물기', atk: 5 }, yip: { n: '깽깽이', buff: { str: 1 } } }, pick({ nip: 7, yip: 3 }));
  EN('puffball', '포자 주머니', [30, 34], { k: 'shroom', a: '#c8a06a', b: '#3a2a14', e: '#ffe27a', s: .95 }, { burst: { n: '포자 터뜨리기', debuff: { weak: 1, frail: 1 }, atk: 3 }, bonk: { n: '박치기', atk: 8 }, mend: { n: '균사 잇기', block: 6, buff: { regen: 2 } } }, cyc(['mend', 'burst', 'bonk', 'bonk']));
  EN('sapling', '불탄 묘목', [10, 13], { k: 'vine', a: '#7a8a4a', b: '#2a2a12', e: '#ffcf5b', s: .7 }, { poke: { n: '가지 찌르기', atk: 4 }, sap: { n: '수액', heal: 4, block: 3 } }, pick({ poke: 7, sap: 3 }));
  EN('ashowl', '잿빛 올빼미', [24, 27], { k: 'crow', a: '#8a7a62', b: '#2a2218', e: '#ffe27a', s: 1.05 }, { glare: { n: '노려보기', debuff: { vuln: 2 } }, dive: { n: '급강하', atk: 9 }, talon: { n: '발톱', atk: 4, hits: 2 } }, cyc(['glare', 'dive', 'talon']));
  // 1막 정예
  EN('elder', '거목 파수꾼', [100, 106], { k: 'treant', a: '#5a4a32', b: '#18120a', e: '#8aff6a', s: 1.3 }, { swing: { n: '가지 휘두르기', atk: 7, hits: 2 }, quake: { n: '대지 울림', atk: 15, debuff: { frail: 1 } }, sap: { n: '수액 흐름', block: 12, buff: { regen: 2 } } }, cyc(['sap', 'swing', 'quake', 'swing', 'quake']), { elite: 1, start: e => { e.st.plate = 3; } });
  EN('boarlord', '멧돼지 군주', [96, 100], { k: 'boar', a: '#5a3a2a', b: '#180c06', e: '#ff3b1a', s: 1.3 }, { trample: { n: '짓밟기', atk: 16 }, tusk: { n: '엄니 연타', atk: 8, hits: 2 }, roar: { n: '포효', buff: { str: 2 }, block: 10 } }, cyc(['roar', 'tusk', 'trample', 'tusk', 'trample']), { elite: 1, start: e => { e.st.enrage = 1; } });
  EN('scareking', '허수아비 왕', [84, 88], { k: 'scarecrow', a: '#8a6a3a', b: '#241608', e: '#ff4a1a', s: 1.25 }, { harvest: { n: '수확의 낫', atk: 5, hits: 3 }, murder: { n: '까마귀 떼', fn: e => E.summon('crow', 2), block: 10 }, caw: { n: '까마귀 부르기', fn: e => E.summon('crow', 1), block: 8 }, burn: { n: '들불', atk: 7, debuff: { burn: 3 } } }, opener('murder', cyc(['harvest', 'burn', 'caw', 'harvest', 'burn'])), { elite: 1 });
  EN('vampbat', '흡혈 박쥐 군주', [62, 66], { k: 'bat', a: '#6a2a3a', b: '#1a060c', e: '#ff3b5b', s: 1.3 }, { drain: { n: '피 빨기', atk: 9, heal: 9 }, swarm: { n: '날개 폭풍', atk: 3, hits: 4 }, cry: { n: '초음파', debuff: { weak: 2, vuln: 1 } } }, cyc(['cry', 'drain', 'swarm', 'drain']), { elite: 1 });
  // 1막 보스
  EN('oldtree', '재의 고목', 175, { k: 'treant', a: '#4a3a2a', b: '#120c06', e: '#ffb43c', s: 1.6 }, {
    root: { n: '뿌리 감옥', atk: 7, add: ['x_wound', 2, 'discard'] }, wrath: { n: '고목의 분노', atk: 21 }, sprout: { n: '묘목 틔우기', fn: e => E.summon('sapling', 2), block: 12 }, bark: { n: '나이테 갑주', buff: { plate: 3 }, block: 10 }, ember: { n: '잿불 낙엽', atk: 4, hits: 3, debuff: { burn: 2 } },
  }, cyc(['root', 'ember', 'sprout', 'wrath', 'bark', 'ember', 'wrath']), { boss: 1 });

  /* ───────── 2막: 가라앉은 성채 ───────── */
  EN('skelsail', '해골 선원', [40, 44], { k: 'skel', a: '#d8ccb0', b: '#2a3a3a', e: '#7affe1' }, { hook: { n: '녹슨 갈고리', atk: 11 }, mend: { n: '뼈 맞추기', heal: 8, block: 6 }, chop: { n: '칼질', atk: 6, hits: 2 } }, cyc(['hook', 'chop', 'mend']));
  EN('eel', '갑옷 장어', [52, 56], { k: 'eel', a: '#3a6a7a', b: '#0a1a20', e: '#c8ff3a' }, { shock: { n: '전기 물기', atk: 12, add: ['x_wound', 1, 'discard'] }, coil: { n: '휘감기', atk: 5, debuff: { frail: 2 } }, scale: { n: '비늘 세우기', block: 10 } }, cyc(['coil', 'shock', 'scale', 'shock']), { start: e => { e.st.plate = 4; } });
  EN('coral', '산호 골렘', [58, 62], { k: 'coral', a: '#ff8a7a', b: '#4a1a20', e: '#fff2c0' }, { fist: { n: '산호 주먹', atk: 12 }, grow: { n: '산호 자라기', buff: { thorns: 1 }, block: 10 } }, cyc(['fist', 'grow', 'fist']), { start: e => { e.st.thorns = 2; } });
  EN('octo', '성채 문어', [46, 50], { k: 'octo', a: '#a85a8a', b: '#2a0a20', e: '#ffe27a' }, { ink: { n: '먹물', debuff: { weak: 2 }, block: 6 }, arms: { n: '여덟 팔', atk: 4, hits: 4 }, squeeze: { n: '조이기', atk: 9, debuff: { frail: 1 } } }, cyc(['ink', 'arms', 'squeeze', 'arms']));
  EN('shark', '상어 기사', [54, 58], { k: 'shark', a: '#6a8a9a', b: '#16242c', e: '#ff3b3b' }, { maul: { n: '물어뜯기', atk: 7, hits: 2, debuff: { bleed: 2 } }, lance: { n: '창 찌르기', atk: 15 }, guard: { n: '지느러미 방패', block: 12, buff: { str: 1 } } }, cyc(['lance', 'maul', 'guard']));
  EN('doll', '녹슨 인형', [30, 34], { k: 'doll', a: '#c8a88a', b: '#3a2418', e: '#ff5a8a' }, { wind: { n: '태엽 감기', buff: { str: 1 }, block: 6 }, needle: { n: '바늘 찌르기', atk: 3, hits: 3 } }, cyc(['needle', 'wind', 'needle']), { start: e => { e.st.curl = 6; } });
  EN('angler', '등불 아귀', [38, 42], { k: 'angler', a: '#3a4a5a', b: '#0a1018', e: '#7affd6' }, { lure: { n: '미끼 불빛', debuff: { vuln: 2, weak: 1 } }, chomp: { n: '덥석', atk: 16 } }, cyc(['lure', 'chomp', 'chomp']));
  EN('fishman', '어인 창병', [36, 40], { k: 'fishman', a: '#5a8a6a', b: '#122a1e', e: '#ffe27a' }, { spear: { n: '작살', atk: 10 }, splash: { n: '물보라', block: 8, debuff: { weak: 1 } }, jab: { n: '연속 찌르기', atk: 4, hits: 2 } }, cyc(['spear', 'splash', 'jab']));
  EN('mimic', '굶주린 보물상자', [50, 54], { k: 'mimic', a: '#8a5a2a', b: '#24140a', e: '#ffcf5b' }, { snap: { n: '덥석 물기', atk: 12 }, coins: { n: '금화 뱉기', atk: 3, hits: 3 }, shut: { n: '뚜껑 닫기', block: 14 } }, cyc(['shut', 'snap', 'coins', 'snap']), { start: e => { e.st.curl = 10; } });
  EN('drowncandle', '익사한 촛불', [26, 30], { k: 'candle', a: '#a8c8d8', b: '#1a2a3a', e: '#7affff' }, { drip: { n: '차가운 촛농', atk: 6, debuff: { frail: 1 } }, flare: { n: '푸른 불꽃', atk: 3, debuff: { burn: 3 } }, wax: { n: '촛농 굳히기', block: 9 } }, pick({ drip: 4, flare: 4, wax: 2 }));
  EN('cavebat', '동굴 박쥐', [18, 22], { k: 'bat', a: '#5a6a7a', b: '#10161e', e: '#aaffee' }, { bite: { n: '흡혈 물기', atk: 6, heal: 4 }, swoop: { n: '덮치기', atk: 3, hits: 2 } }, pick({ bite: 5, swoop: 5 }));
  EN('saltcrab', '소금 게', [22, 26], { k: 'crab', a: '#e8e2d0', b: '#4a4436', e: '#ff7a5a', s: .8 }, { pinch: { n: '집게', atk: 7 }, shell: { n: '껍질 닫기', block: 9 } }, cyc(['pinch', 'shell', 'pinch']), { start: e => { e.st.thorns = 1; } });
  EN('kelp', '해초 덩굴', [30, 34], { k: 'vine', a: '#3a8a6a', b: '#0a2a1e', e: '#c8ffe1' }, { wrap: { n: '감아 당기기', atk: 5, debuff: { weak: 1 } }, lash: { n: '해초 채찍', atk: 9 }, sway: { n: '흔들리기', block: 8, buff: { regen: 2 } } }, cyc(['wrap', 'lash', 'sway']));
  EN('scout', '녹슨 정찰기', [28, 32], { k: 'robot', a: '#8a7a5a', b: '#2a2216', e: '#ff5a3c', s: .85 }, { scan: { n: '조준', debuff: { vuln: 1 }, block: 6 }, burst: { n: '연사', atk: 3, hits: 3 } }, cyc(['scan', 'burst']));
  EN('skelarch', '해골 궁수', [32, 36], { k: 'skel', a: '#c8bca0', b: '#1a2a2a', e: '#ffb45b', s: .95 }, { aim: { n: '활시위 당기기', buff: { str: 3 } }, volley: { n: '화살 세례', atk: 4, hits: 2 }, shot: { n: '조준 사격', atk: 10 } }, cyc(['volley', 'aim', 'shot', 'volley']));
  EN('drowned', '불어터진 익사자', [52, 56], { k: 'fishman', a: '#7a8a7a', b: '#1a221e', e: '#c8ffe1', s: 1.05 }, { grab: { n: '움켜잡기', atk: 8, debuff: { frail: 1 } }, retch: { n: '바닷물 토하기', atk: 4, add: ['x_slime', 2, 'draw'] }, slam: { n: '몸 던지기', atk: 15 } }, cyc(['grab', 'retch', 'slam']));
  EN('urchin', '성게 갑옷병', [36, 40], { k: 'coral', a: '#6a4a8a', b: '#180a24', e: '#ff8aff', s: .85 }, { spine: { n: '가시 발사', atk: 3, hits: 3 }, bristle: { n: '가시 세우기', buff: { thorns: 1 }, block: 6 } }, cyc(['spine', 'bristle', 'spine']), { start: e => { e.st.thorns = 1; } });
  // 2막 정예
  EN('sharklord', '심해 결투자', [122, 128], { k: 'shark', a: '#3a5a7a', b: '#0a141e', e: '#ffcf5b', s: 1.3 }, { frenzy: { n: '피의 광란', atk: 6, hits: 3, debuff: { bleed: 2 } }, impale: { n: '꿰뚫기', atk: 22 }, circle: { n: '맴돌기', block: 16, buff: { str: 2 } } }, cyc(['circle', 'frenzy', 'impale', 'frenzy', 'impale']), { elite: 1 });
  EN('bigocto', '성채의 거대 문어', [132, 138], { k: 'octo', a: '#8a3a5a', b: '#20060f', e: '#7affd6', s: 1.35 }, { ink: { n: '심해 먹물', debuff: { weak: 2, vuln: 2 }, block: 12 }, arms: { n: '촉수 난타', atk: 4, hits: 5 }, crush: { n: '조여 부수기', atk: 20 } }, cyc(['ink', 'arms', 'crush', 'arms', 'crush']), { elite: 1, start: e => { e.st.regen = 2; } });
  EN('dollqueen', '태엽 인형 여왕', [78, 82], { k: 'doll', a: '#e8c8d8', b: '#3a1a2a', e: '#ffd23c', s: 1.3 }, { dance: { n: '태엽 춤', fn: e => { for (const a of E.alive()) E.apply(a, 'str', 2); }, block: 8 }, stitch: { n: '바느질', atk: 6, hits: 2, add: ['x_wound', 1, 'discard'] }, rewind: { n: '되감기', heal: 14 } }, cyc(['dance', 'stitch', 'stitch', 'rewind']), { elite: 1, start: e => { e.st.ward = 1; } });
  EN('coralgiant', '산호 거인', [134, 140], { k: 'coral', a: '#ff6a5a', b: '#3a0a10', e: '#aaffff', s: 1.4 }, { smash: { n: '산호 망치', atk: 16 }, reef: { n: '암초 두르기', block: 18, buff: { thorns: 1 } }, shard: { n: '산호 파편', atk: 5, hits: 3 } }, cyc(['reef', 'smash', 'shard', 'smash']), { elite: 1, start: e => { e.st.thorns = 2; } });
  // 2막 보스
  EN('colossus', '녹슨 거상', 305, { k: 'colossus', a: '#8a6a4a', b: '#1e140c', e: '#ff8a2b', s: 1.6 }, {
    anchor: { n: '닻 내려치기', atk: 28 }, steam: { n: '증기 분출', atk: 6, hits: 3, add: ['x_cinder', 2, 'discard'] }, boil: { n: '보일러 가열', buff: { str: 3 }, block: 22 }, crew: { n: '정찰기 출격', fn: e => E.summon('scout', 2), block: 10 }, chain: { n: '사슬 감기', atk: 10, debuff: { frail: 2, weak: 1 } },
  }, cyc(['chain', 'steam', 'anchor', 'crew', 'boil', 'steam', 'anchor']), { boss: 1, start: e => { e.st.plate = 5; } });

  /* ───────── 3막: 별 없는 심연 ───────── */
  EN('starjelly', '별 해파리', [46, 50], { k: 'starjelly', a: '#6a8aff', b: '#0a1040', e: '#fff6c0' }, { sting: { n: '별빛 촉수', atk: 7, hits: 2 }, twinkle: { n: '반짝임', block: 12, debuff: { weak: 1 } } }, pick({ sting: 6, twinkle: 4 }));
  EN('tentmass', '촉수 덩어리', [74, 80], { k: 'tentacle', a: '#7a3a8a', b: '#1a061e', e: '#c8ff6a' }, { flail: { n: '휘두르기', atk: 15 }, squeeze: { n: '조이기', atk: 6, debuff: { frail: 2 } } }, cyc(['squeeze', 'flail', 'flail']), { start: e => { e.st.split = 1; }, onHalf: e => { E.splitEnemy(e, 'tentlet'); } });
  EN('tentlet', '작은 촉수', [24, 28], { k: 'tentacle', a: '#9a4aaa', b: '#22082a', e: '#e8ff8a', s: .7 }, { whip: { n: '채찍질', atk: 7 }, grab: { n: '붙잡기', atk: 3, debuff: { weak: 1 } } }, pick({ whip: 6, grab: 4 }));
  EN('voidmoth', '공허 나방', [40, 44], { k: 'moth', a: '#5a3a8a', b: '#12081e', e: '#ff6bd6' }, { scale: { n: '공허 인분', debuff: { vuln: 2 }, add: ['x_dread', 1, 'discard'] }, blade: { n: '날개 칼날', atk: 5, hits: 3 } }, cyc(['scale', 'blade', 'blade']));
  EN('nebula', '성운 짐승', [84, 90], { k: 'nebula', a: '#5a4aaa', b: '#100a2a', e: '#ffe27a' }, { devour: { n: '별 먹기', atk: 16, heal: 8 }, expand: { n: '성운 팽창', block: 16, buff: { str: 2 } }, claw: { n: '별빛 발톱', atk: 6, hits: 2 } }, cyc(['claw', 'devour', 'expand']));
  EN('hand', '움켜쥐는 손', [50, 54], { k: 'hand', a: '#d8c8e8', b: '#2a1a3a', e: '#c56bff' }, { grip: { n: '움켜쥐기', atk: 16, debuff: { weak: 1 } }, palm: { n: '손바닥 벽', block: 16 }, flick: { n: '튕기기', atk: 7, hits: 2 } }, cyc(['grip', 'flick', 'palm']));
  EN('mask', '웃는 가면', [44, 48], { k: 'mask', a: '#f2ead8', b: '#3a2a4a', e: '#ff3b8a' }, { mock: { n: '비웃음', debuff: { vuln: 2, frail: 1 } }, blades: { n: '환영 칼날', atk: 6, hits: 2, add: ['x_doubt', 1, 'discard'] }, grin: { n: '찢어진 미소', atk: 13 } }, cyc(['mock', 'blades', 'grin']), { start: e => { e.st.ward = 1; } });
  EN('starshard', '별 조각', [20, 24], { k: 'crystal', a: '#fff2a0', b: '#5a4a10', e: '#ffffff', s: .65 }, { ram: { n: '부딪치기', atk: 7 }, glint: { n: '번쩍임', debuff: { weak: 1 }, block: 5 } }, pick({ ram: 7, glint: 3 }));
  EN('voidbat', '공허 박쥐', [30, 34], { k: 'bat', a: '#4a3a6a', b: '#0c0818', e: '#c56bff' }, { bite: { n: '정신 흡수', atk: 7, heal: 5 }, echo: { n: '공허 메아리', atk: 4, hits: 2, debuff: { weak: 1 } } }, pick({ bite: 5, echo: 5 }));
  EN('starfox', '별여우', [36, 40], { k: 'fox', a: '#8a9aff', b: '#141a4a', e: '#fff6c0' }, { tails: { n: '혜성 꼬리', atk: 4, hits: 3 }, wink: { n: '홀리는 눈짓', debuff: { vuln: 2 }, block: 8 } }, cyc(['wink', 'tails', 'tails']));
  EN('hollowkn', '삼켜진 기사', [76, 80], { k: 'skel', a: '#a89ac8', b: '#14101e', e: '#c56bff', s: 1.1 }, { cleave: { n: '공허 대검', atk: 17 }, brace: { n: '굳건히', block: 14 }, rend: { n: '찢어발기기', atk: 7, hits: 2, debuff: { vuln: 1 } } }, cyc(['rend', 'cleave', 'brace']), { start: e => { e.st.plate = 3; } });
  EN('nullcandle', '꺼진 촛불', [36, 40], { k: 'candle', a: '#6a5a8a', b: '#140c20', e: '#c8a6ff' }, { snuff: { n: '어둠 촛농', atk: 6, debuff: { burn: 4 } }, smoke: { n: '검은 연기', debuff: { weak: 2 }, block: 10 } }, cyc(['snuff', 'smoke', 'snuff']));
  EN('abyssocto', '심연 문어', [70, 74], { k: 'octo', a: '#3a2a6a', b: '#0a0618', e: '#ff6bd6', s: 1.05 }, { ink: { n: '별 없는 먹물', debuff: { weak: 2, frail: 1 } }, arms: { n: '여덟 팔', atk: 5, hits: 4 }, crush: { n: '조이기', atk: 17 } }, cyc(['ink', 'arms', 'crush']));
  EN('starangler', '별빛 아귀', [60, 64], { k: 'angler', a: '#2a2a5a', b: '#06061a', e: '#ffe27a', s: 1.05 }, { lure: { n: '별 미끼', debuff: { vuln: 2, weak: 1 } }, chomp: { n: '심연의 입', atk: 18 } }, cyc(['lure', 'chomp']));
  EN('forgetdoll', '망각의 인형', [50, 54], { k: 'doll', a: '#a8a2c8', b: '#1a1430', e: '#7affff' }, { wind: { n: '거꾸로 감기', buff: { str: 2 }, block: 8 }, needle: { n: '잊힌 바늘', atk: 5, hits: 3 } }, cyc(['needle', 'wind', 'needle']), { start: e => { e.st.curl = 8; } });
  EN('voidtoad', '공허 두꺼비', [66, 70], { k: 'toad', a: '#4a3a7a', b: '#0e0a20', e: '#ff8aff' }, { gulp: { n: '삼키기', atk: 18, heal: 6 }, croak: { n: '울음통', debuff: { weak: 1, vuln: 1 }, add: ['x_dread', 1, 'discard'] }, tongue: { n: '혀 채찍', atk: 5, hits: 2 } }, cyc(['croak', 'gulp', 'tongue']));
  EN('nebling', '아기 성운', [38, 42], { k: 'nebula', a: '#8a6aca', b: '#1a0e3a', e: '#fff2c0', s: .75 }, { nibble: { n: '별 갉기', atk: 8 }, glow: { n: '빛나기', block: 8, buff: { str: 1 } } }, pick({ nibble: 6, glow: 4 }));
  EN('voidleech', '공허 거머리', [32, 36], { k: 'worm', a: '#4a2a5a', b: '#10061a', e: '#ff6bd6', s: .85 }, { suck: { n: '정기 흡수', atk: 7, heal: 7 }, lunge: { n: '달려들기', atk: 10 } }, pick({ suck: 6, lunge: 4 }));
  // 3막 정예
  EN('bighand', '별 삼키는 손', [176, 186], { k: 'hand', a: '#b8a8d8', b: '#1a1030', e: '#ffe27a', s: 1.35 }, { crush: { n: '손아귀', atk: 26 }, pinch: { n: '꼬집기', atk: 6, hits: 3, debuff: { frail: 1 } }, fist: { n: '주먹 쥐기', block: 20, buff: { str: 3 } } }, cyc(['pinch', 'fist', 'crush', 'pinch', 'crush']), { elite: 1 });
  EN('maskking', '가면 연회의 주인', [120, 126], { k: 'mask', a: '#ffe8a8', b: '#3a1a0a', e: '#ff3b5b', s: 1.3 }, { toast: { n: '건배', fn: e => { for (const a of E.alive()) { a.block += 8; E.apply(a, 'str', 1); } } }, mock: { n: '연회의 조롱', debuff: { vuln: 2, weak: 1 }, add: ['x_doubt', 1, 'discard'] }, finale: { n: '피날레', atk: 9, hits: 3 } }, cyc(['toast', 'mock', 'finale', 'finale']), { elite: 1, start: e => { e.st.ward = 2; } });
  EN('nebmaw', '성운 포식자', [200, 210], { k: 'nebula', a: '#3a2a8a', b: '#08061e', e: '#ff8a3c', s: 1.4 }, { swallow: { n: '별 삼키기', atk: 20, heal: 10 }, nova: { n: '초신성', atk: 6, hits: 4 }, gather: { n: '먼지 모으기', block: 22, buff: { str: 3 } } }, cyc(['gather', 'nova', 'swallow', 'nova', 'swallow']), { elite: 1, start: e => { e.st.grow = 1; } });
  EN('hive', '촉수 군체', [214, 224], { k: 'tentacle', a: '#5a1a6a', b: '#120418', e: '#ff5a3c', s: 1.4 }, { slam: { n: '내려치기', atk: 20 }, lash: { n: '촉수 난무', atk: 5, hits: 4 }, spawn: { n: '촉수 틔우기', fn: e => E.summon('tentlet', 1), block: 14 } }, cyc(['spawn', 'lash', 'slam', 'lash', 'slam']), { elite: 1, start: e => { e.st.split = 1; }, onHalf: e => { E.splitEnemy(e, 'tentmass'); } });
  // 3막 보스
  EN('weaver', '시간의 직공', 500, { k: 'weaver', a: '#c8b8ff', b: '#140a3a', e: '#ffe27a', s: 1.65 }, {
    thread: { n: '운명의 실', atk: 7, hits: 3, add: ['x_wound', 2, 'draw'] }, cut: { n: '실 끊기', atk: 38 }, weave: { n: '별 짜기', fn: e => E.summon('starshard', 2), block: 22 }, rewind: { n: '시간 되감기', heal: 36, buff: { str: 3 } }, bind: { n: '묶기', debuff: { weak: 2, frail: 2, vuln: 2 }, block: 16 },
  }, phase(cyc(['bind', 'thread', 'cut', 'weave', 'thread', 'cut']), cyc(['rewind', 'thread', 'cut', 'weave', 'cut', 'thread'])), { boss: 1, start: e => { e.st.ward = 2; } });

  /* ───────── 막별 조우 ───────── */
  push(0, 'weak', [['ashbat', 'ashbat'], ['crow', 'crow'], ['emberslime', 'moss'], ['cub', 'cub'], ['candle'], ['twigspider', 'moss'], ['fox']]);
  push(0, 'strong', [['toad'], ['bramble', 'sapling'], ['snail'], ['boar'], ['scare'], ['candle', 'candle'], ['fox', 'ashbat'], ['stump'], ['bigmoss'], ['puffball', 'cub'], ['ashowl', 'crow'], ['twigspider', 'twigspider', 'emberslime'], ['ashbat', 'ashbat', 'ashbat']]);
  push(0, 'elite', [['elder'], ['boarlord'], ['scareking'], ['vampbat', 'ashbat', 'ashbat']]);
  push(0, 'boss', ['oldtree']);
  push(0, 'ring', ['ashbat', 'crow', 'candle', 'fox', 'emberslime', 'cub', 'twigspider', 'bramble', 'snail']);

  push(1, 'weak', [['skelsail'], ['cavebat', 'cavebat'], ['saltcrab', 'saltcrab'], ['doll'], ['fishman'], ['scout', 'leech']]);
  push(1, 'strong', [['eel'], ['coral'], ['octo'], ['shark'], ['angler', 'cavebat'], ['mimic'], ['drowncandle', 'drowncandle'], ['kelp', 'fishman'], ['skelarch', 'skelsail'], ['drowned'], ['urchin', 'saltcrab'], ['doll', 'doll'], ['scout', 'scout', 'scout']]);
  push(1, 'elite', [['sharklord'], ['bigocto'], ['dollqueen', 'doll'], ['coralgiant']]);
  push(1, 'boss', ['colossus']);
  push(1, 'ring', ['skelsail', 'cavebat', 'saltcrab', 'doll', 'fishman', 'drowncandle', 'kelp', 'angler', 'urchin']);

  push(2, 'weak', [['starjelly'], ['voidbat', 'voidbat'], ['mask'], ['nebling', 'starshard'], ['voidleech', 'voidleech']]);
  push(2, 'strong', [['tentmass'], ['voidmoth', 'voidmoth'], ['nebula'], ['hand'], ['mask', 'starjelly'], ['starfox', 'voidbat'], ['hollowkn'], ['nullcandle', 'mask'], ['abyssocto'], ['starangler', 'nebling'], ['forgetdoll', 'voidmoth'], ['voidtoad'], ['starshard', 'starshard', 'starshard', 'starshard']]);
  push(2, 'elite', [['bighand'], ['maskking', 'mask'], ['nebmaw'], ['hive']]);
  push(2, 'boss', ['weaver']);
  push(2, 'ring', ['starjelly', 'voidbat', 'mask', 'nebling', 'voidleech', 'starfox', 'voidmoth', 'nullcandle']);
})();
