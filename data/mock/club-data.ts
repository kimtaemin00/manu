import type { Match, NewsArticle, Player, TeamRef } from '@/types';

const united: TeamRef = {
  id: 'manchester-united',
  name: 'Manchester United',
  shortName: 'MUN',
};

const newcastle: TeamRef = {
  id: 'newcastle-united',
  name: 'Newcastle United',
  shortName: 'NEW',
};

const chelsea: TeamRef = {
  id: 'chelsea',
  name: 'Chelsea',
  shortName: 'CHE',
};

const everton: TeamRef = {
  id: 'everton',
  name: 'Everton',
  shortName: 'EVE',
};

const lyon: TeamRef = {
  id: 'lyon',
  name: 'Olympique Lyonnais',
  shortName: 'LYO',
};

const astonVilla: TeamRef = {
  id: 'aston-villa',
  name: 'Aston Villa',
  shortName: 'AVL',
};

const tottenham: TeamRef = {
  id: 'tottenham-hotspur',
  name: 'Tottenham Hotspur',
  shortName: 'TOT',
};

export const squadPlayers: Player[] = [
  {
    id: 'onana',
    name: 'Andre Onana',
    shirtNumber: 24,
    positionGroup: 'GK',
    positionLabel: 'Goalkeeper',
    nationality: 'Cameroon',
    age: 30,
    availability: 'available',
    bio: 'Ball-playing goalkeeper with strong passing range and command of the box.',
  },
  {
    id: 'bayindir',
    name: 'Altay Bayındır',
    shirtNumber: 1,
    positionGroup: 'GK',
    positionLabel: 'Goalkeeper',
    nationality: 'Turkey',
    age: 28,
    availability: 'available',
    bio: 'Backup goalkeeper profile suited for cup and rotation minutes.',
  },
  {
    id: 'dalot',
    name: 'Diogo Dalot',
    shirtNumber: 20,
    positionGroup: 'DF',
    positionLabel: 'Full-back',
    nationality: 'Portugal',
    age: 27,
    availability: 'available',
    bio: 'Versatile full-back capable of playing on either side.',
  },
  {
    id: 'mazraoui',
    name: 'Noussair Mazraoui',
    shirtNumber: 3,
    positionGroup: 'DF',
    positionLabel: 'Full-back',
    nationality: 'Morocco',
    age: 28,
    availability: 'available',
    bio: 'Technical defender who helps progression and overlaps well.',
  },
  {
    id: 'martinez',
    name: 'Lisandro Martínez',
    shirtNumber: 6,
    positionGroup: 'DF',
    positionLabel: 'Centre-back',
    nationality: 'Argentina',
    age: 28,
    availability: 'available',
    bio: 'Aggressive front-foot defender with elite passing into midfield.',
  },
  {
    id: 'maguire',
    name: 'Harry Maguire',
    shirtNumber: 5,
    positionGroup: 'DF',
    positionLabel: 'Centre-back',
    nationality: 'England',
    age: 33,
    availability: 'available',
    bio: 'Aerially dominant centre-back and set-piece threat.',
  },
  {
    id: 'ugarte',
    name: 'Manuel Ugarte',
    shirtNumber: 25,
    positionGroup: 'MF',
    positionLabel: 'Defensive Midfielder',
    nationality: 'Uruguay',
    age: 25,
    availability: 'available',
    bio: 'Ball-winning midfielder who adds bite and defensive coverage.',
  },
  {
    id: 'mainoo',
    name: 'Kobbie Mainoo',
    shirtNumber: 37,
    positionGroup: 'MF',
    positionLabel: 'Central Midfielder',
    nationality: 'England',
    age: 21,
    availability: 'available',
    bio: 'Press-resistant midfielder with calm close control and intelligence.',
  },
  {
    id: 'bruno',
    name: 'Bruno Fernandes',
    shirtNumber: 8,
    positionGroup: 'MF',
    positionLabel: 'Attacking Midfielder',
    nationality: 'Portugal',
    age: 31,
    availability: 'available',
    bio: 'Captain and chief creator who drives the final-third output.',
  },
  {
    id: 'amad',
    name: 'Amad Diallo',
    shirtNumber: 16,
    positionGroup: 'FW',
    positionLabel: 'Winger',
    nationality: 'Côte d’Ivoire',
    age: 24,
    availability: 'doubt',
    bio: 'Left-footed wide creator who combines well in tight spaces.',
  },
  {
    id: 'garnacho',
    name: 'Alejandro Garnacho',
    shirtNumber: 17,
    positionGroup: 'FW',
    positionLabel: 'Winger',
    nationality: 'Argentina',
    age: 22,
    availability: 'available',
    bio: 'Direct winger with pace, carry threat, and transition value.',
  },
  {
    id: 'hojlund',
    name: 'Rasmus Højlund',
    shirtNumber: 9,
    positionGroup: 'FW',
    positionLabel: 'Striker',
    nationality: 'Denmark',
    age: 24,
    availability: 'available',
    bio: 'Vertical striker profile who attacks the box aggressively.',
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
      name: 'Premier League',
      stage: 'Matchweek 33',
    },
    venue: {
      name: 'Old Trafford',
      city: 'Manchester',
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
      name: 'Premier League',
      stage: 'Matchweek 34',
    },
    venue: {
      name: 'Stamford Bridge',
      city: 'London',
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
      name: 'Premier League',
      stage: 'Matchweek 32',
    },
    venue: {
      name: 'Old Trafford',
      city: 'Manchester',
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
        player: 'Alejandro Garnacho',
        secondaryText: 'Assist: Bruno Fernandes',
      },
      {
        minute: 41,
        team: 'away',
        type: 'yellow-card',
        player: 'James Tarkowski',
      },
      {
        minute: 56,
        team: 'away',
        type: 'goal',
        player: 'Beto',
        secondaryText: 'Assist: Dwight McNeil',
      },
      {
        minute: 72,
        team: 'home',
        type: 'substitution',
        player: 'Mason Mount',
        secondaryText: 'for Kobbie Mainoo',
      },
      {
        minute: 79,
        team: 'home',
        type: 'goal',
        player: 'Bruno Fernandes',
        secondaryText: 'Penalty',
      },
    ],
    lineups: [
      { id: 'onana', name: 'Andre Onana', number: 24, position: 'GK', role: 'starter', team: 'home' },
      { id: 'dalot', name: 'Diogo Dalot', number: 20, position: 'RB', role: 'starter', team: 'home' },
      { id: 'mazraoui', name: 'Noussair Mazraoui', number: 3, position: 'LB', role: 'starter', team: 'home' },
      { id: 'martinez', name: 'Lisandro Martínez', number: 6, position: 'CB', role: 'starter', team: 'home' },
      { id: 'maguire', name: 'Harry Maguire', number: 5, position: 'CB', role: 'starter', team: 'home' },
      { id: 'ugarte', name: 'Manuel Ugarte', number: 25, position: 'DM', role: 'starter', team: 'home' },
      { id: 'mainoo', name: 'Kobbie Mainoo', number: 37, position: 'CM', role: 'starter', team: 'home' },
      { id: 'bruno', name: 'Bruno Fernandes', number: 8, position: 'AM', role: 'starter', team: 'home' },
      { id: 'amad', name: 'Amad Diallo', number: 16, position: 'RW', role: 'starter', team: 'home' },
      { id: 'garnacho', name: 'Alejandro Garnacho', number: 17, position: 'LW', role: 'starter', team: 'home' },
      { id: 'hojlund', name: 'Rasmus Højlund', number: 9, position: 'ST', role: 'starter', team: 'home' },

      { id: 'mount', name: 'Mason Mount', number: 7, position: 'MF', role: 'bench', team: 'home' },
      { id: 'bayindir', name: 'Altay Bayındır', number: 1, position: 'GK', role: 'bench', team: 'home' },
      { id: 'rashford', name: 'Marcus Rashford', number: 10, position: 'FW', role: 'bench', team: 'home' },
      { id: 'shaw', name: 'Luke Shaw', number: 23, position: 'DF', role: 'bench', team: 'home' },

      { id: 'pickford', name: 'Jordan Pickford', number: 1, position: 'GK', role: 'starter', team: 'away' },
      { id: 'young', name: 'Ashley Young', number: 18, position: 'RB', role: 'starter', team: 'away' },
      { id: 'tarkowski', name: 'James Tarkowski', number: 6, position: 'CB', role: 'starter', team: 'away' },
      { id: 'branthwaite', name: 'Jarrad Branthwaite', number: 32, position: 'CB', role: 'starter', team: 'away' },
      { id: 'mykolenko', name: 'Vitalii Mykolenko', number: 19, position: 'LB', role: 'starter', team: 'away' },
      { id: 'onana-eve', name: 'Amadou Onana', number: 8, position: 'CM', role: 'starter', team: 'away' },
      { id: 'gueye', name: 'Idrissa Gana Gueye', number: 27, position: 'CM', role: 'starter', team: 'away' },
      { id: 'mcneil', name: 'Dwight McNeil', number: 7, position: 'LW', role: 'starter', team: 'away' },
      { id: 'doucs', name: 'Abdoulaye Doucouré', number: 16, position: 'AM', role: 'starter', team: 'away' },
      { id: 'harrison', name: 'Jack Harrison', number: 11, position: 'RW', role: 'starter', team: 'away' },
      { id: 'beto', name: 'Beto', number: 14, position: 'ST', role: 'starter', team: 'away' },
    ],
    ratings: [
      { playerId: 'bruno', playerName: 'Bruno Fernandes', team: 'home', rating: 8.8 },
      { playerId: 'garnacho', playerName: 'Alejandro Garnacho', team: 'home', rating: 8.3 },
      { playerId: 'hojlund', playerName: 'Rasmus Højlund', team: 'home', rating: 7.8 },
      { playerId: 'mainoo', playerName: 'Kobbie Mainoo', team: 'home', rating: 7.9 },
      { playerId: 'martinez', playerName: 'Lisandro Martínez', team: 'home', rating: 7.7 },
      { playerId: 'onana', playerName: 'Andre Onana', team: 'home', rating: 7.3 },
      { playerId: 'beto', playerName: 'Beto', team: 'away', rating: 7.5 },
      { playerId: 'mcneil', playerName: 'Dwight McNeil', team: 'away', rating: 7.2 },
      { playerId: 'pickford', playerName: 'Jordan Pickford', team: 'away', rating: 6.8 },
    ],
  },
  {
    id: 'lyo-mun-2026-04-09',
    slug: 'olympique-lyonnais-vs-manchester-united',
    status: 'finished',
    kickoff: '2026-04-09T19:00:00Z',
    competition: {
      id: 'europa-league',
      name: 'UEFA Europa League',
      stage: 'Quarter Final',
    },
    venue: {
      name: 'Groupama Stadium',
      city: 'Lyon',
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
      name: 'Premier League',
      stage: 'Matchweek 31',
    },
    venue: {
      name: 'Old Trafford',
      city: 'Manchester',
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
      name: 'Premier League',
      stage: 'Matchweek 30',
    },
    venue: {
      name: 'Tottenham Hotspur Stadium',
      city: 'London',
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
    title: 'Matchday Focus: Newcastle전을 앞두고 필요한 세 가지 포인트',
    summary:
      '전방 압박, 세컨드볼 회수, 브루노 중심의 하프스페이스 활용이 핵심 체크포인트다.',
    content: `맨유 팬 입장에서 이번 경기의 포인트는 명확하다.

첫째, 빌드업 첫 구간에서의 안정성이다. 상대가 전방 압박을 강하게 가져올 경우, 수비형 미드필더와 센터백의 간격 유지가 중요하다.

둘째, 세컨드볼 회수다. 중원에서의 첫 충돌 이후 공을 누가 먼저 수거하느냐가 경기 흐름을 결정할 가능성이 크다.

셋째, 브루노 페르난데스를 중심으로 한 하프스페이스 공략이다. 좌우 윙어의 침투와 2선 지원이 연결되면 찬스를 빠르게 만들 수 있다.`,
    publishedAt: '2026-04-16T06:30:00Z',
    source: 'Red Room Desk',
    category: 'matchday',
  },
  {
    id: 'news-2',
    slug: 'tactical-note-mainoo-and-ugarte-balance',
    title: 'Tactical Note: Mainoo-Ugarte 조합이 밸런스를 주는 이유',
    summary:
      '한 명은 압박 탈출, 한 명은 회수와 커버에 강점이 있어 중원 구조를 안정시킨다.',
    content: `맨유의 최근 경기들에서 중원 밸런스는 중요한 화두였다.

메이누는 탈압박과 짧은 전개에서 강점을 보이며, 우가르테는 수비 커버와 볼 회수 능력을 제공한다.

이 조합이 잘 작동하면 브루노가 조금 더 높은 위치에서 창의성을 발휘할 수 있다. 이는 결과적으로 전방 3명의 효율을 끌어올리는 방향으로 이어진다.`,
    publishedAt: '2026-04-15T18:20:00Z',
    source: 'Red Room Desk',
    category: 'analysis',
  },
  {
    id: 'news-3',
    slug: 'squad-watch-amad-status-update',
    title: 'Squad Watch: Amad 출전 여부는 경기 직전까지 체크',
    summary:
      '컨디션은 회복 중이지만 무리한 선발보다는 상황에 따른 활용 가능성이 더 커 보인다.',
    content: `아마드는 최근 컨디션 관리가 중요한 상태다.

현재 흐름상 완전한 결장보다는 제한된 출전 시간이 더 현실적인 시나리오다.

벤치에서 들어와 공격 템포를 바꾸는 카드로 활용될 가능성이 있으며, 선발 여부는 최종 컨디션 체크 이후 결정될 것으로 보인다.`,
    publishedAt: '2026-04-15T10:10:00Z',
    source: 'Red Room Desk',
    category: 'injury',
  },
  {
    id: 'news-4',
    slug: 'fan-view-why-the-home-feed-should-be-simple',
    title: 'Fan View: 맨유 팬 앱은 왜 더 단순해야 하는가',
    summary:
      '팬은 모든 정보를 원하는 게 아니라, 지금 가장 중요한 정보만 빠르게 보고 싶어한다.',
    content: `범용 축구앱은 정보가 많지만, 팬 앱은 우선순위가 달라야 한다.

다음 경기, 직전 결과, 핵심 뉴스, 폼 요약만 정확히 보이는 것이 오히려 체감 만족도를 높인다.

특히 모바일 사용 시에는 정보량보다 스캔 속도가 더 중요하다.`,
    publishedAt: '2026-04-14T09:00:00Z',
    source: 'Red Room Desk',
    category: 'analysis',
  },
];