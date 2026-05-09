import type { Match, NewsArticle, Player, TeamRef } from '@/types';

const united: TeamRef = {
  id: 'manchester-united',
  name: '맨체스터 유나이티드',
  shortName: 'MUN',
};

const newcastle: TeamRef = {
  id: 'newcastle-united',
  name: '뉴캐슬 유나이티드',
  shortName: 'NEW',
};

const chelsea: TeamRef = {
  id: 'chelsea',
  name: '첼시',
  shortName: 'CHE',
};

const everton: TeamRef = {
  id: 'everton',
  name: '에버턴',
  shortName: 'EVE',
};

const lyon: TeamRef = {
  id: 'lyon',
  name: '올랭피크 리옹',
  shortName: 'LYO',
};

const astonVilla: TeamRef = {
  id: 'aston-villa',
  name: '애스턴 빌라',
  shortName: 'AVL',
};

const tottenham: TeamRef = {
  id: 'tottenham-hotspur',
  name: '토트넘 홋스퍼',
  shortName: 'TOT',
};

export const squadPlayers: Player[] = [
  {
    id: 'onana',
    name: '안드레 오나나',
    shirtNumber: 24,
    positionGroup: 'GK',
    positionLabel: '골키퍼',
    nationality: '카메룬',
    age: 30,
    availability: 'available',
    bio: '빌드업 첫 패스를 안정적으로 풀어 주는 유형의 골키퍼로, 박스 안 장악력도 갖추고 있다.',
  },
  {
    id: 'bayindir',
    name: '알타이 바인드르',
    shirtNumber: 1,
    positionGroup: 'GK',
    positionLabel: '골키퍼',
    nationality: '튀르키예',
    age: 28,
    availability: 'available',
    bio: '컵 대회와 로테이션 경기에서 활용하기 좋은 백업 골키퍼 자원이다.',
  },
  {
    id: 'dalot',
    name: '디오구 달로트',
    shirtNumber: 20,
    positionGroup: 'DF',
    positionLabel: '풀백',
    nationality: '포르투갈',
    age: 27,
    availability: 'available',
    bio: '좌우를 모두 소화할 수 있는 다재다능한 풀백으로 전진 전개에도 강점이 있다.',
  },
  {
    id: 'mazraoui',
    name: '누사이르 마즈라위',
    shirtNumber: 3,
    positionGroup: 'DF',
    positionLabel: '풀백',
    nationality: '모로코',
    age: 28,
    availability: 'available',
    bio: '기술적으로 안정적이며 오버래핑과 전진 패스에서 연결 고리 역할을 해준다.',
  },
  {
    id: 'martinez',
    name: '리산드로 마르티네스',
    shirtNumber: 6,
    positionGroup: 'DF',
    positionLabel: '센터백',
    nationality: '아르헨티나',
    age: 28,
    availability: 'available',
    bio: '전진 수비 성향이 강하고 중원으로 찔러 넣는 패스의 질이 높은 센터백이다.',
  },
  {
    id: 'maguire',
    name: '해리 매과이어',
    shirtNumber: 5,
    positionGroup: 'DF',
    positionLabel: '센터백',
    nationality: '잉글랜드',
    age: 33,
    availability: 'available',
    bio: '공중볼 경쟁에 강하고 세트피스에서도 위협적인 제공권 자원이다.',
  },
  {
    id: 'ugarte',
    name: '마누엘 우가르테',
    shirtNumber: 25,
    positionGroup: 'MF',
    positionLabel: '수비형 미드필더',
    nationality: '우루과이',
    age: 25,
    availability: 'available',
    bio: '볼 회수와 수비 커버 범위가 넓어 중원에 강한 에너지를 더해 주는 유형이다.',
  },
  {
    id: 'mainoo',
    name: '코비 마이누',
    shirtNumber: 37,
    positionGroup: 'MF',
    positionLabel: '중앙 미드필더',
    nationality: '잉글랜드',
    age: 21,
    availability: 'available',
    bio: '탈압박과 짧은 전개에 강하며 침착한 볼 터치로 중원 템포를 조절한다.',
  },
  {
    id: 'bruno',
    name: '브루노 페르난데스',
    shirtNumber: 8,
    positionGroup: 'MF',
    positionLabel: '공격형 미드필더',
    nationality: '포르투갈',
    age: 31,
    availability: 'available',
    bio: '팀 공격의 중심축이자 마지막 패스와 슈팅 선택지를 동시에 제공하는 캡틴이다.',
  },
  {
    id: 'amad',
    name: '아마드 디알로',
    shirtNumber: 16,
    positionGroup: 'FW',
    positionLabel: '윙어',
    nationality: '코트디부아르',
    age: 24,
    availability: 'doubt',
    bio: '왼발 기반의 섬세한 볼 터치와 좁은 공간 연계가 강점인 측면 자원이다.',
  },
  {
    id: 'garnacho',
    name: '알레한드로 가르나초',
    shirtNumber: 17,
    positionGroup: 'FW',
    positionLabel: '윙어',
    nationality: '아르헨티나',
    age: 22,
    availability: 'available',
    bio: '스피드와 돌파가 뛰어나 전환 상황에서 가장 직접적인 위협을 만드는 윙어다.',
  },
  {
    id: 'hojlund',
    name: '라스무스 호일룬',
    shirtNumber: 9,
    positionGroup: 'FW',
    positionLabel: '스트라이커',
    nationality: '덴마크',
    age: 24,
    availability: 'available',
    bio: '박스 안 침투가 좋고 수직적인 움직임으로 수비 라인을 흔드는 스트라이커다.',
  },
];

export const matches: Match[] = [
  {
    id: 'mun-new-2026-04-19',
    slug: 'manchester-united-vs-newcastle-united',
    status: 'scheduled',
    kickoff: '2026-04-19T16:30:00Z',
    competition: {
      id: 'premier-league',
      name: '프리미어리그',
      stage: '33라운드',
    },
    venue: {
      name: '올드 트래퍼드',
      city: '맨체스터',
    },
    homeTeam: united,
    awayTeam: newcastle,
    score: { home: null, away: null },
    isUnitedHome: true,
    events: [],
    lineups: [],
    ratings: [],
  },
  {
    id: 'che-mun-2026-04-24',
    slug: 'chelsea-vs-manchester-united',
    status: 'scheduled',
    kickoff: '2026-04-24T19:00:00Z',
    competition: {
      id: 'premier-league',
      name: '프리미어리그',
      stage: '34라운드',
    },
    venue: {
      name: '스탬퍼드 브리지',
      city: '런던',
    },
    homeTeam: chelsea,
    awayTeam: united,
    score: { home: null, away: null },
    isUnitedHome: false,
    events: [],
    lineups: [],
    ratings: [],
  },
  {
    id: 'mun-eve-2026-04-12',
    slug: 'manchester-united-vs-everton',
    status: 'finished',
    kickoff: '2026-04-12T15:30:00Z',
    competition: {
      id: 'premier-league',
      name: '프리미어리그',
      stage: '32라운드',
    },
    venue: {
      name: '올드 트래퍼드',
      city: '맨체스터',
    },
    homeTeam: united,
    awayTeam: everton,
    score: { home: 2, away: 1 },
    isUnitedHome: true,
    events: [
      {
        minute: 18,
        team: 'home',
        type: 'goal',
        player: '알레한드로 가르나초',
        secondaryText: '도움: 브루노 페르난데스',
      },
      {
        minute: 41,
        team: 'away',
        type: 'yellow-card',
        player: '제임스 타코우스키',
      },
      {
        minute: 56,
        team: 'away',
        type: 'goal',
        player: '베투',
        secondaryText: '도움: 드와이트 맥닐',
      },
      {
        minute: 72,
        team: 'home',
        type: 'substitution',
        player: '메이슨 마운트',
        secondaryText: '코비 마이누 대신',
      },
      {
        minute: 79,
        team: 'home',
        type: 'goal',
        player: '브루노 페르난데스',
        secondaryText: '페널티킥',
      },
    ],
    lineups: [
      { id: 'onana', name: '안드레 오나나', number: 24, position: 'GK', role: 'starter', team: 'home' },
      { id: 'dalot', name: '디오구 달로트', number: 20, position: 'RB', role: 'starter', team: 'home' },
      { id: 'mazraoui', name: '누사이르 마즈라위', number: 3, position: 'LB', role: 'starter', team: 'home' },
      { id: 'martinez', name: '리산드로 마르티네스', number: 6, position: 'CB', role: 'starter', team: 'home' },
      { id: 'maguire', name: '해리 매과이어', number: 5, position: 'CB', role: 'starter', team: 'home' },
      { id: 'ugarte', name: '마누엘 우가르테', number: 25, position: 'DM', role: 'starter', team: 'home' },
      { id: 'mainoo', name: '코비 마이누', number: 37, position: 'CM', role: 'starter', team: 'home' },
      { id: 'bruno', name: '브루노 페르난데스', number: 8, position: 'AM', role: 'starter', team: 'home' },
      { id: 'amad', name: '아마드 디알로', number: 16, position: 'RW', role: 'starter', team: 'home' },
      { id: 'garnacho', name: '알레한드로 가르나초', number: 17, position: 'LW', role: 'starter', team: 'home' },
      { id: 'hojlund', name: '라스무스 호일룬', number: 9, position: 'ST', role: 'starter', team: 'home' },
      { id: 'mount', name: '메이슨 마운트', number: 7, position: 'MF', role: 'bench', team: 'home' },
      { id: 'bayindir', name: '알타이 바인드르', number: 1, position: 'GK', role: 'bench', team: 'home' },
      { id: 'rashford', name: '마커스 래시포드', number: 10, position: 'FW', role: 'bench', team: 'home' },
      { id: 'shaw', name: '루크 쇼', number: 23, position: 'DF', role: 'bench', team: 'home' },
      { id: 'pickford', name: '조던 픽퍼드', number: 1, position: 'GK', role: 'starter', team: 'away' },
      { id: 'young', name: '애슐리 영', number: 18, position: 'RB', role: 'starter', team: 'away' },
      { id: 'tarkowski', name: '제임스 타코우스키', number: 6, position: 'CB', role: 'starter', team: 'away' },
      { id: 'branthwaite', name: '재러드 브랜스웨이트', number: 32, position: 'CB', role: 'starter', team: 'away' },
      { id: 'mykolenko', name: '비탈리 미콜렌코', number: 19, position: 'LB', role: 'starter', team: 'away' },
      { id: 'onana-eve', name: '아마두 오나나', number: 8, position: 'CM', role: 'starter', team: 'away' },
      { id: 'gueye', name: '이드리사 가나 게예', number: 27, position: 'CM', role: 'starter', team: 'away' },
      { id: 'mcneil', name: '드와이트 맥닐', number: 7, position: 'LW', role: 'starter', team: 'away' },
      { id: 'doucs', name: '압둘라예 두쿠레', number: 16, position: 'AM', role: 'starter', team: 'away' },
      { id: 'harrison', name: '잭 해리슨', number: 11, position: 'RW', role: 'starter', team: 'away' },
      { id: 'beto', name: '베투', number: 14, position: 'ST', role: 'starter', team: 'away' },
    ],
    ratings: [
      { playerId: 'bruno', playerName: '브루노 페르난데스', team: 'home', rating: 8.8 },
      { playerId: 'garnacho', playerName: '알레한드로 가르나초', team: 'home', rating: 8.3 },
      { playerId: 'hojlund', playerName: '라스무스 호일룬', team: 'home', rating: 7.8 },
      { playerId: 'mainoo', playerName: '코비 마이누', team: 'home', rating: 7.9 },
      { playerId: 'martinez', playerName: '리산드로 마르티네스', team: 'home', rating: 7.7 },
      { playerId: 'onana', playerName: '안드레 오나나', team: 'home', rating: 7.3 },
      { playerId: 'beto', playerName: '베투', team: 'away', rating: 7.5 },
      { playerId: 'mcneil', playerName: '드와이트 맥닐', team: 'away', rating: 7.2 },
      { playerId: 'pickford', playerName: '조던 픽퍼드', team: 'away', rating: 6.8 },
    ],
  },
  {
    id: 'lyo-mun-2026-04-09',
    slug: 'olympique-lyonnais-vs-manchester-united',
    status: 'finished',
    kickoff: '2026-04-09T19:00:00Z',
    competition: {
      id: 'europa-league',
      name: 'UEFA 유로파리그',
      stage: '8강 1차전',
    },
    venue: {
      name: '그루파마 스타디움',
      city: '리옹',
    },
    homeTeam: lyon,
    awayTeam: united,
    score: { home: 1, away: 1 },
    isUnitedHome: false,
    events: [],
    lineups: [],
    ratings: [],
  },
  {
    id: 'mun-avl-2026-04-05',
    slug: 'manchester-united-vs-aston-villa',
    status: 'finished',
    kickoff: '2026-04-05T14:00:00Z',
    competition: {
      id: 'premier-league',
      name: '프리미어리그',
      stage: '31라운드',
    },
    venue: {
      name: '올드 트래퍼드',
      city: '맨체스터',
    },
    homeTeam: united,
    awayTeam: astonVilla,
    score: { home: 3, away: 0 },
    isUnitedHome: true,
    events: [],
    lineups: [],
    ratings: [],
  },
  {
    id: 'tot-mun-2026-03-30',
    slug: 'tottenham-hotspur-vs-manchester-united',
    status: 'finished',
    kickoff: '2026-03-30T16:30:00Z',
    competition: {
      id: 'premier-league',
      name: '프리미어리그',
      stage: '30라운드',
    },
    venue: {
      name: '토트넘 홋스퍼 스타디움',
      city: '런던',
    },
    homeTeam: tottenham,
    awayTeam: united,
    score: { home: 2, away: 0 },
    isUnitedHome: false,
    events: [],
    lineups: [],
    ratings: [],
  },
];

export const newsArticles: NewsArticle[] = [
  {
    id: 'news-1',
    slug: 'matchday-focus-united-vs-newcastle',
    title: '뉴캐슬전을 앞둔 맨유, 꼭 봐야 할 세 가지 포인트',
    summary:
      '전방 압박 대응, 세컨드볼 회수, 브루노 중심의 하프스페이스 공략이 핵심이다.',
    content: `맨유 팬 입장에서 이번 경기의 체크포인트는 비교적 분명하다.

첫째는 빌드업 첫 구간의 안정성이다. 상대가 강한 전방 압박을 가져오면 수비형 미드필더와 센터백 간격 유지가 경기 흐름을 크게 좌우할 수 있다.

둘째는 세컨드볼 회수다. 중원에서 첫 충돌이 일어난 뒤 누가 먼저 공을 정리하느냐에 따라 점유와 템포가 완전히 달라질 가능성이 크다.

셋째는 브루노 페르난데스를 중심으로 한 하프스페이스 공략이다. 좌우 윙어의 침투와 2선 지원이 유기적으로 맞물리면 찬스를 빠르게 만들 수 있다.`,
    publishedAt: '2026-04-16T06:30:00Z',
    source: '레드룸 데스크',
    category: 'matchday',
  },
  {
    id: 'news-2',
    slug: 'tactical-note-mainoo-and-ugarte-balance',
    title: '메이누-우가르테 조합이 중원 밸런스를 살리는 이유',
    summary:
      '탈압박과 볼 회수의 역할 분담이 선명해지면서 중원 구조가 훨씬 안정적으로 바뀐다.',
    content: `최근 맨유 경기에서 가장 흥미로운 포인트 중 하나는 중원 밸런스다.

코비 마이누는 압박을 풀어내는 능력과 짧은 전개에서 강점을 보이고, 마누엘 우가르테는 수비 커버와 볼 회수에서 확실한 존재감을 보여준다.

이 조합이 매끄럽게 작동하면 브루노가 더 높은 위치에서 창의성을 발휘할 수 있고, 그만큼 전방 3명의 효율도 함께 올라간다.`,
    publishedAt: '2026-04-15T18:20:00Z',
    source: '레드룸 데스크',
    category: 'analysis',
  },
  {
    id: 'news-3',
    slug: 'squad-watch-amad-status-update',
    title: '아마드 출전 여부는 경기 직전까지 체크가 필요하다',
    summary:
      '컨디션은 회복 중이지만 선발보다는 제한된 출전 시나리오가 조금 더 현실적으로 보인다.',
    content: `아마드는 최근 컨디션 관리가 중요한 시기를 보내고 있다.

현재 흐름만 놓고 보면 완전한 결장보다는 제한된 출전 시간이 더 현실적인 시나리오에 가깝다.

후반에 들어가 공격 템포를 바꾸는 카드로 활용될 가능성이 있으며, 선발 여부는 최종 컨디션 점검 이후 결정될 전망이다.`,
    publishedAt: '2026-04-15T10:10:00Z',
    source: '레드룸 데스크',
    category: 'injury',
  },
  {
    id: 'news-4',
    slug: 'fan-view-why-the-home-feed-should-be-simple',
    title: '맨유 팬 서비스는 왜 더 단순해야 하는가',
    summary:
      '팬은 모든 정보보다 지금 가장 중요한 정보가 더 빨리 눈에 들어오길 원한다.',
    content: `범용 축구 서비스는 정보량이 많지만, 팬 중심 서비스는 우선순위가 달라야 한다.

다음 경기, 직전 결과, 핵심 뉴스, 폼 요약처럼 지금 가장 필요한 정보가 먼저 보여야 체감 만족도가 높아진다.

특히 모바일에서는 정보량보다 스캔 속도가 더 중요하고, 데스크톱에서도 같은 원칙이 유지될 때 서비스 인상이 훨씬 단단해진다.`,
    publishedAt: '2026-04-14T09:00:00Z',
    source: '레드룸 데스크',
    category: 'analysis',
  },
];
