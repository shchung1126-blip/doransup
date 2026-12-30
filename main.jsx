import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight, ArrowLeft, Bell, CalendarDays, Check, CheckCircle2, ChevronDown,
  ChevronLeft, ChevronRight, Clock3, Compass, Heart, Leaf, MapPin, Menu,
  MessageCircle, MoreHorizontal, Plus, Send, Settings2, ShieldCheck, Sparkles,
  Sprout, TreeDeciduous, Users, X, Bookmark, Coffee, BookOpen, Film,
  Footprints, Gamepad2, Flower2, HandHeart, CalendarCheck, CircleHelp,
  UserRound, LogOut, ClipboardList, Handshake, Camera
} from 'lucide-react';
import './styles.css';

const GROUPS = [
  { id: 'walk', title: '산책하는 숲', category: '가벼운 산책', desc: '동네의 작은 길을 천천히 걸으며 계절을 발견해요.', day: '토요일 오후 2:00', place: '한밭수목원 정문', people: '3 / 5명', host: '산책 좋아하는 대학생 민서', icon: Footprints, tone: 'sage', tag: '처음이어도 좋아요', date: '2027-01-09 14:00', duration: '약 60분', region: '대전 서구', hostNames: ['솔잎', '다온'], status: '모집 중' },
  { id: 'cafe', title: '도란도란 카페', category: '카페 수다', desc: '좋아하는 음료 한 잔과 요즘의 작은 취향을 나눠요.', day: '일요일 오후 3:00', place: '은행동 작은 카페', people: '2 / 5명', host: '카페 탐방을 좋아하는 지우', icon: Coffee, tone: 'butter', tag: '소규모 모임', date: '2027-01-10 15:00', duration: '약 90분', region: '대전 서구', hostNames: ['나무', '여름'], status: '모집 중' },
  { id: 'board', title: '보드게임 숲', category: '보드게임', desc: '룰이 쉬운 게임부터 같이 웃으며 즐겨봐요.', day: '토요일 오후 4:00', place: '둔산동 보드게임 카페', people: '4 / 5명', host: '게임 설명을 좋아하는 도현', icon: Gamepad2, tone: 'peach', tag: '게임 초보 환영', date: '2027-01-09 16:00', duration: '약 90분', region: '대전 유성구', hostNames: ['초록', '하늘'], status: '모집 중' },
  { id: 'book', title: '느긋한 독서 모임', category: '독서', desc: '같은 책을 읽지 않아도 괜찮아요. 각자 읽고 싶은 책을 가져와요.', day: '수요일 오후 7:00', place: '갈마동 독립서점', people: '2 / 5명', host: '책과 조용한 공간을 좋아하는 유나', icon: BookOpen, tone: 'lavender', tag: '말없이 읽어도 괜찮아요', date: '2027-01-13 19:00', duration: '약 60분', region: '대전 서구', hostNames: ['솔잎', '다온'], status: '모집 중' },
  { id: 'movie', title: '영화 이야기 모임', category: '영화', desc: '최근 마음에 남은 장면이나 좋아하는 영화를 이야기해요.', day: '금요일 오후 6:30', place: '대흥동 커뮤니티 라운지', people: '3 / 5명', host: '영화 수다를 좋아하는 서준', icon: Film, tone: 'blue', tag: '취향 나누기', date: '2027-01-15 18:30', duration: '약 90분', region: '대전 서구', hostNames: ['나무', '여름'], status: '모집 중' }
];

function getSafeGroupIcon(icon) {
  // React 컴포넌트가 localStorage JSON 직렬화 과정에서 손상된 경우 기본 아이콘 사용
  if (typeof icon === 'function') return icon;
  if (icon && typeof icon === 'object' && icon.$$typeof) return icon;
  const icons = { flower: Flower2, coffee: Coffee, game: Gamepad2, book: BookOpen, film: Film, walk: Footprints };
  return icons[icon] || Flower2;
}

const TEAM_CANDIDATES = [
  { id: 'solip', name: '솔잎', school: '충남대학교 · 심리학과', intro: '조용하지만 따뜻한 분위기를 만드는 걸 좋아해요.', region: '대전 서구', times: ['주말 오후', '평일 저녁'] },
  { id: 'daon', name: '다온', school: '한밭대학교 · 시각디자인학과', intro: '함께 손으로 무언가 만들며 편하게 어울려요.', region: '대전 서구', times: ['주말 오후', '주말 오전'] },
  { id: 'chorok', name: '초록', school: 'KAIST · 전산학부', intro: '규칙이 쉬운 보드게임과 잔잔한 영화를 좋아합니다.', region: '대전 유성구', times: ['평일 저녁', '주말 오후'] },
  { id: 'haneul', name: '하늘', school: '대전대학교 · 사회복지학과', intro: '무리하지 않고 천천히 걷는 산책 메이트가 되고 싶어요.', region: '대전 서구', times: ['주말 오전', '평일 낮'] }
];

function matchGroup(group, profile, insight) {
  const interests = [...new Set([
    ...(String(profile.interests || '').split(/[,，/]/).map(x => x.trim()).filter(Boolean)),
    ...(Array.isArray(insight?.interests) ? insight.interests : [])
  ])].map(x => x.toLowerCase());
  const category = String(group.category || '').toLowerCase();
  const title = String(group.title || '').toLowerCase();
  const description = String(group.desc || '').toLowerCase();
  const interestHit = interests.some(x => x && (category.includes(x) || title.includes(x) || description.includes(x) ||
    (x.includes('게임') && (category.includes('게임') || title.includes('게임'))) ||
    (x.includes('걷') && category.includes('산책'))));
  const region = String(profile.region || '').trim().toLowerCase();
  const location = String(group.place || '').toLowerCase();
  const regionHit = !region || location.includes(region) || region.includes('대전');
  const time = String(profile.availability || '').toLowerCase();
  const schedule = String(group.day || '').toLowerCase();
  const timeHit = !time || time.includes('상관없') || schedule.includes(time) ||
    (time.includes('주말') && (schedule.includes('토요일') || schedule.includes('일요일'))) ||
    (time.includes('평일') && !schedule.includes('토요일') && !schedule.includes('일요일'));
  const score = 40 + (interestHit ? 35 : 0) + (regionHit ? 15 : 0) + (timeHit ? 10 : 0);
  const reasons = [];
  if (interestHit) reasons.push('관심 분야가 잘 맞아요');
  if (regionHit) reasons.push('활동 지역을 고려했어요');
  if (timeHit) reasons.push('참여 가능 시간을 고려했어요');
  return { score, eligible: regionHit && timeHit, reason: reasons.length ? reasons.join(' · ') : '새로운 활동을 탐색해 볼 수 있어요' };
}

const NAV = [
  { id: 'home', label: '홈', icon: TreeDeciduous },
  { id: 'story', label: '이야기', icon: MessageCircle },
  { id: 'groups', label: '모임', icon: Compass },
  { id: 'forest', label: '나의 숲', icon: Sprout }
];

const demoReplies = [
  '그런 마음이 들 때가 있지. 요즘은 어떤 순간에 조금 편안해지는 것 같아?',
  '말해줘서 고마워. 꼭 대단한 활동이 아니어도 괜찮아. 혼자 해보는 것과 누군가와 함께하는 것 중에는 어느 쪽이 조금 더 끌려?',
  '좋아하는 걸 함께 나누는 것도 좋은 시작일 수 있겠다. 산책이나 카페, 보드게임처럼 가벼운 모임 중에 눈길이 가는 게 있어?',
  '천천히 생각해도 괜찮아. 지금 이야기에서 네가 좋아하는 분위기를 조금 알 것 같아. 원한다면 비슷한 관심사의 작은 모임을 같이 둘러볼 수 있어.'
];

function Doto({ size = 'md', waving = false }) {
  return <div className={`doto doto-${size} ${waving ? 'doto-wave' : ''}`} aria-label="도토 청설모 캐릭터" role="img">
    <svg viewBox="0 0 140 132" className="doto-svg" aria-hidden="true">
      <ellipse cx="70" cy="119" rx="38" ry="7" fill="#425B43" opacity=".09" />
      <path d="M92 92 C125 100 137 72 119 49 C111 39 99 43 98 57 C110 62 109 78 93 78 C82 78 79 67 86 58 C96 42 119 32 126 49 C145 88 119 119 91 113Z" fill="#B47E4F" />
      <path d="M99 86 C120 88 128 68 116 55 C111 49 105 55 109 63 C114 72 106 79 98 74" fill="none" stroke="#D9AA78" strokeWidth="7" strokeLinecap="round" />
      <path d="M40 44 C34 19 45 10 57 29 C64 17 81 15 86 34 C105 40 111 61 104 88 C98 111 79 119 59 113 C37 108 27 86 31 65 C32 55 35 49 40 44Z" fill="#B77F50" />
      <path d="M40 45 C34 25 45 18 54 37 C49 43 45 51 43 59Z" fill="#E9C69E" />
      <path d="M83 37 C86 22 98 26 94 47 C89 48 85 44 83 37Z" fill="#E9C69E" />
      <path d="M42 70 C46 49 88 43 98 69 C105 91 91 106 69 107 C47 107 35 91 42 70Z" fill="#F6E8D2" />
      <ellipse cx="57" cy="73" rx="3.1" ry="4" fill="#34483B" />
      <ellipse cx="82" cy="73" rx="3.1" ry="4" fill="#34483B" />
      <ellipse cx="51" cy="82" rx="5" ry="3" fill="#D98D79" opacity=".45" />
      <ellipse cx="88" cy="82" rx="5" ry="3" fill="#D98D79" opacity=".45" />
      <path d="M66 82 Q70 87 74 82" fill="none" stroke="#79563E" strokeWidth="2" strokeLinecap="round" />
      <path d="M65 94 C69 91 75 91 79 94" fill="none" stroke="#79563E" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M47 101 C41 107 42 116 52 117 L86 117 C94 116 95 107 87 102" fill="#B77F50" />
      <path d="M56 98 C57 91 63 88 70 91 C78 88 84 93 83 101 C82 108 76 110 70 107 C63 110 56 106 56 98Z" fill="#A67C52" />
      <path d="M61 96 C65 91 76 92 79 98 C81 104 76 107 70 105 C64 107 59 103 61 96Z" fill="#D8A76E" />
      <path d="M66 96 Q70 91 74 96" fill="none" stroke="#8E633E" strokeWidth="1.5" />
    </svg>
  </div>;
}

function ForestArt() {
  return <div className="forest-art" aria-hidden="true">
    <div className="sun-glow" />
    <div className="hill hill-back" />
    <div className="tree tree-left"><i /><i /><i /><b /></div>
    <div className="tree tree-right"><i /><i /><i /><b /></div>
    <div className="hill hill-front" />
    <div className="tiny-flower flower-one">✿</div><div className="tiny-flower flower-two">✿</div>
    <div className="art-acorn">●</div>
    <Doto size="hero" waving />
  </div>;
}

function App() {
  const [page, setPage] = useState('home');
  const [mode, setMode] = useState(() => localStorage.getItem('doransupRole') || 'member');
  const [showWelcome, setShowWelcome] = useState(() => !localStorage.getItem('doransupRole'));
  function chooseRole(role) {
    // 역할별 프로필을 분리해 모드 전환 시 서로 덮어쓰지 않도록 관리
    localStorage.setItem(`doransupProfile_${mode}`, JSON.stringify(profile));
    const nextProfile = JSON.parse(localStorage.getItem(`doransupProfile_${role}`) || 'null') ||
      (role === 'member'
        ? { nickname: '', ageBand: '', region: '', interests: '', availability: '', gender: '' }
        : { nickname: '', region: '', interests: '', availability: '', gender: '', school: '', department: '', intro: '' });
    setProfile(nextProfile);
    setMode(role);
    setPage(role === 'volunteer' ? 'volunteer' : 'home');
    localStorage.setItem('doransupRole', role);
    setShowWelcome(false);
    if (localStorage.getItem(`doransupProfileDone_${role}`) !== 'true') setProfileOpen(true);
  }
  function switchRole() { chooseRole(mode === 'member' ? 'volunteer' : 'member'); }
  const [mobileMenu, setMobileMenu] = useState(false);
  const [messages, setMessages] = useState(() => JSON.parse(localStorage.getItem('doransupMessages') || 'null') || [{ role: 'assistant', content: '안녕, 나는 도토야. 🌿\n오늘은 어떤 하루를 보내고 있어? 꼭 특별한 이야기가 아니어도 괜찮아. 편하게 들려줘.' }]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [aiReady, setAiReady] = useState(false);
  const [apiModel, setApiModel] = useState('');
  const [demoCount, setDemoCount] = useState(() => Number(localStorage.getItem('doransupDemoCount') || 0));
  const [showInsight, setShowInsight] = useState(false);
  const [insightLoading, setInsightLoading] = useState(false);
  const [insight, setInsight] = useState(null);
  const [consent, setConsent] = useState(() => localStorage.getItem('doransupConsent') === 'true');
  const [toast, setToast] = useState('');
  const [joined, setJoined] = useState(() => JSON.parse(localStorage.getItem('doransupJoined') || '[]'));
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('doransupSaved') || '[]'));
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [groupFilter, setGroupFilter] = useState('전체');
  const [volunteerTab, setVolunteerTab] = useState('대시보드');
  const [ratings, setRatings] = useState(() => JSON.parse(localStorage.getItem('doransupRatings') || '{}'));
  const [meetupFeedback, setMeetupFeedback] = useState(() => JSON.parse(localStorage.getItem('doransupMeetupFeedback') || '{}'));
  const [ratingTarget, setRatingTarget] = useState(null);
  const [teamRequests, setTeamRequests] = useState(() => JSON.parse(localStorage.getItem('doransupTeamRequests') || '{}'));
  const [newGroupOpen, setNewGroupOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupTime, setNewGroupTime] = useState('토요일 오후 2:00');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [newGroupCategory, setNewGroupCategory] = useState('취미 공유');
  const [newGroupPlace, setNewGroupPlace] = useState('');
  const [newGroupCapacity, setNewGroupCapacity] = useState('5');
  const [newGroupSupplies, setNewGroupSupplies] = useState('');
  const [newGroupNotice, setNewGroupNotice] = useState('처음 참여해도 괜찮아요. 서로의 속도를 존중해요.');
  const [createdGroups, setCreatedGroups] = useState(() => JSON.parse(localStorage.getItem('doransupCreatedGroups') || '[]'));
  const [cancelTarget, setCancelTarget] = useState(null);
  const [profileOpen, setProfileOpen] = useState(() => { const r = localStorage.getItem('doransupRole'); return Boolean(r && localStorage.getItem(`doransupProfileDone_${r}`) !== 'true'); });
  const [profile, setProfile] = useState(() => { const r = localStorage.getItem('doransupRole') || 'member'; return JSON.parse(localStorage.getItem(`doransupProfile_${r}`) || localStorage.getItem('doransupProfile') || 'null') || (r === 'member' ? { nickname: '', ageBand: '', region: '', interests: '', availability: '', gender: '' } : { nickname: '', region: '', interests: '', availability: '', gender: '', school: '', department: '', intro: '' }); });
  const [resetOpen, setResetOpen] = useState(false);
  const [teamOpen, setTeamOpen] = useState(false);
  const [teamPartner, setTeamPartner] = useState(() => localStorage.getItem('doransupTeamPartner') || '');
  const [teamStatus, setTeamStatus] = useState(() => localStorage.getItem('doransupTeamStatus') || '미구성');
  const bottomRef = useRef(null);

  useEffect(() => {
    fetch('/api/status').then(r => r.json()).then(data => { setAiReady(Boolean(data.aiReady)); setApiModel(data.model || ''); }).catch(() => setAiReady(false));
  }, []);
  useEffect(() => { localStorage.setItem('doransupJoined', JSON.stringify(joined)); }, [joined]);
  useEffect(() => { localStorage.setItem('doransupMessages', JSON.stringify(messages)); }, [messages]);
  useEffect(() => { localStorage.setItem('doransupDemoCount', String(demoCount)); }, [demoCount]);
  useEffect(() => { localStorage.setItem('doransupConsent', String(consent)); }, [consent]);
  useEffect(() => { localStorage.setItem('doransupCreatedGroups', JSON.stringify(createdGroups)); }, [createdGroups]);
  useEffect(() => { localStorage.setItem('doransupSaved', JSON.stringify(saved)); }, [saved]);
  useEffect(() => { localStorage.setItem('doransupRatings', JSON.stringify(ratings)); }, [ratings]);
  useEffect(() => { localStorage.setItem('doransupMeetupFeedback', JSON.stringify(meetupFeedback)); }, [meetupFeedback]);
  useEffect(() => { localStorage.setItem('doransupTeamRequests', JSON.stringify(teamRequests)); }, [teamRequests]);
  useEffect(() => { localStorage.setItem(`doransupProfile_${mode}`, JSON.stringify(profile)); localStorage.setItem('doransupProfile', JSON.stringify(profile)); }, [profile, mode]);
  useEffect(() => { localStorage.setItem('doransupTeamPartner', teamPartner); localStorage.setItem('doransupTeamStatus', teamStatus); }, [teamPartner, teamStatus]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, sending]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t); }, [toast]);

  const allGroups = useMemo(() => [...createdGroups, ...GROUPS], [createdGroups]);
  const joinedGroups = allGroups.filter(g => joined.includes(g.id));
  const visibleGroups = allGroups.filter(g => groupFilter === '전체' || g.category === groupFilter)
    .map(g => ({ ...g, match: matchGroup(g, profile, consent ? insight : null) }))
    .sort((a, b) => b.match.score - a.match.score);

  function notify(text) { setToast(text); }
  function navigate(id) { setPage(id); setMobileMenu(false); setSelectedGroup(null); }
  function toggleSave(id) { setSaved(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]); }
  function joinGroup(group) {
    if (joined.includes(group.id)) { setCancelTarget(group); return; }
    setJoined(prev => [...prev, group.id]);
    setSelectedGroup(null);
    notify('모임 신청이 저장됐어. 나의 숲에서 확인해 봐!');
  }
  function confirmCancel() {
    setJoined(prev => prev.filter(id => id !== cancelTarget.id));
    setCancelTarget(null);
    notify('모임 신청을 취소했어. 언제든 다시 신청할 수 있어.');
  }

  async function sendMessage(text = input) {
    const content = text.trim();
    if (!content || sending) return;
    const next = [...messages, { role: 'user', content }];
    setMessages(next); setInput(''); setSending(true); setInsight(null); setShowInsight(false);
    try {
      if (!aiReady) {
        await new Promise(resolve => setTimeout(resolve, 650));
        const answer = demoReplies[Math.min(demoCount, demoReplies.length - 1)];
        setDemoCount(n => n + 1);
        setMessages([...next, { role: 'assistant', content: answer }]);
      } else {
        const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || '응답을 가져오지 못했어.');
        setMessages([...next, { role: 'assistant', content: data.reply }]);
      }
    } catch (error) {
      setMessages(next);
      notify(error.message || '연결에 실패했어.');
    } finally { setSending(false); }
  }

  async function discoverInterests() {
    const userCount = messages.filter(m => m.role === 'user').length;
    if (userCount < 2) { notify('조금 더 이야기를 나눈 다음에 관심사를 찾아볼게.'); return; }
    setInsightLoading(true);
    try {
      if (!aiReady) {
        const text = messages.map(m => m.content).join(' ').toLowerCase();
        const interests = [];
        if (text.includes('산책') || text.includes('걷')) interests.push('산책');
        if (text.includes('책') || text.includes('독서')) interests.push('독서');
        if (text.includes('영화')) interests.push('영화');
        if (text.includes('게임')) interests.push('보드게임');
        if (text.includes('카페') || text.includes('커피')) interests.push('카페');
        setInsight({ interests: interests.length ? interests : ['가벼운 대화', '새로운 취미'], preferred_style: '소규모 모임', suggested_groups: interests.map(x => ({ 산책: '산책하는 숲', 독서: '느긋한 독서 모임', 영화: '영화 이야기 모임', 보드게임: '보드게임 숲', 카페: '도란도란 카페' }[x])).filter(Boolean), note: '대화에서 나온 관심사를 바탕으로 골라봤어.' });
      } else {
        const response = await fetch('/api/insights', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || '관심사를 정리하지 못했어.');
        setInsight(data.insights);
      }
      setShowInsight(true);
    } catch (error) { notify(error.message || '관심사를 정리하지 못했어.'); }
    finally { setInsightLoading(false); }
  }

  function acceptInsight() {
    setConsent(true); setShowInsight(false); setPage('groups');
    const suggestions = (insight?.suggested_groups || []).map(name => GROUPS.find(g => g.title === name)).filter(Boolean);
    if (suggestions.length) setGroupFilter('전체');
    notify('관심사를 참고해 모임을 둘러볼 수 있어. 신청은 언제든 선택할 수 있어!');
  }

  function createGroup(e) {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    if (!teamPartner.trim() || teamStatus !== '구성 완료') { notify('모임은 숲지기 2인 팀을 구성한 뒤 만들 수 있어.'); setTeamOpen(true); return; }
    const newItem = { id: `created-${Date.now()}`, title: newGroupName.trim(), category: newGroupCategory,
      desc: newGroupDesc.trim() || '두 명의 숲지기가 함께 운영하는 새로운 관심사 모임이에요.',
      activity: newGroupDesc.trim() || '참여자들과 함께 가벼운 활동을 진행해요.',
      day: newGroupTime, place: newGroupPlace.trim() || '참여자와 협의 후 공지',
      people: `0 / ${newGroupCapacity}명`, capacity: Number(newGroupCapacity), host: `${profile.nickname} · ${teamPartner}`,
      icon: 'flower', tone: 'sage', tag: '운영자 검토 대기', date: '일정 협의', duration: '약 60분',
      supplies: newGroupSupplies.trim() || '별도 준비물 없음', notice: newGroupNotice, mood: '편안하고 자유로운 분위',
      status: '검토 대기', team: [profile.nickname, teamPartner] };
    setCreatedGroups(prev => [newItem, ...prev]); setNewGroupName(''); setNewGroupDesc(''); setNewGroupPlace('');
    setNewGroupSupplies(''); setNewGroupOpen(false); notify('모임을 등록했어. 운영자 검토 대기 상태야.');
  }

  function saveRating({ groupId, direction, score, comment, tags = [], privateFollowUp = false, sessionDate = '' }) {
    const key = `${groupId}:${sessionDate || 'session'}:${direction}`;
    const record = { score, comment, tags, privateFollowUp, createdAt: new Date().toISOString(), status: (score <= 2 || privateFollowUp || tags.length > 0) ? '확인 필요' : '확인 완료' };
    setRatings(prev => ({ ...prev, [key]: record }));
    setMeetupFeedback(prev => ({ ...prev, [key]: { ...record, groupId, direction, sessionDate } }));
    setRatingTarget(null);
    notify(privateFollowUp || score <= 2 || tags.length ? '평가가 저장됐어. 확인이 필요한 내용은 운영진 확인 대상으로 표시했어.' : '도토리 평가가 저장됐어. 소중한 후기를 고마워!');
  }
  function requestTeam(candidate) {
    setTeamRequests(prev => ({ ...prev, [candidate.id]: '요청 보냄' }));
    notify(`${candidate.name}님에게 팀 구성 요청을 보냈어.`);
  }

  return <div className={`app-shell ${showWelcome ? 'welcome-shell' : ''}`}>
    {showWelcome ? <WelcomeScreen onChoose={chooseRole} /> : <>
    <header className="topbar">
      <button className="brand-lockup" onClick={() => navigate('home')} aria-label="도란숲 홈으로">
        <span className="brand-symbol"><TreeDeciduous size={25} strokeWidth={1.7} /></span>
        <span className="brand-name-wrap"><strong>도란숲</strong><small>청설모 팀</small></span>
      </button>
      <div className="topbar-right">
        <span className={`connection-pill ${aiReady ? 'connected' : ''}`}><i />{aiReady ? '도토와 연결됨' : '체험 모드'}</span>
        <button className="top-icon" aria-label="알림" onClick={() => notify('새로운 알림은 아직 없어.')}><Bell size={18} /></button><button className="top-icon profile-trigger" aria-label="마이페이지" onClick={() => setProfileOpen(true)}><UserRound size={18}/></button>
        <button className="mode-switch" onClick={switchRole}>
          {mode === 'member' ? <><Users size={15} /> 봉사자 모드</> : <><UserRound size={15} /> 청년 모드</>}
        </button>
        <button className="mobile-menu" onClick={() => setMobileMenu(v => !v)} aria-label="메뉴"><Menu size={21} /></button>
      </div>
    </header>

    {mode === 'member' ? <>
      <main className="page-wrap">
        {page === 'home' && <HomePage onNavigate={navigate} groups={[...allGroups].map(g => ({ ...g, match: matchGroup(g, profile, consent ? insight : null) })).sort((a,b) => b.match.score-a.match.score)} joined={joined} onSelect={setSelectedGroup} onSave={toggleSave} saved={saved} />}
        {page === 'story' && <StoryPage messages={messages} input={input} setInput={setInput} sending={sending} sendMessage={sendMessage} bottomRef={bottomRef} aiReady={aiReady} apiModel={apiModel} discoverInterests={discoverInterests} insightLoading={insightLoading} userCount={messages.filter(m => m.role === 'user').length} />}
        {page === 'groups' && <GroupsPage groups={visibleGroups} filter={groupFilter} setFilter={setGroupFilter} joined={joined} saved={saved} onSave={toggleSave} onSelect={setSelectedGroup} />}
        {page === 'forest' && <ForestPage joinedGroups={joinedGroups} allGroups={allGroups} onSelect={setSelectedGroup} onCancel={setCancelTarget} onBrowse={() => navigate('groups')} consent={consent} ratings={ratings} onRate={group => setRatingTarget({ group, direction: 'friend-to-host' })} />}
      </main>
      <BottomNav page={page} navigate={navigate} />
    </> : <VolunteerPage groups={allGroups} joined={joined} tab={volunteerTab} setTab={setVolunteerTab} onCreate={() => setNewGroupOpen(true)} onSelect={setSelectedGroup} teamPartner={teamPartner} teamStatus={teamStatus} onTeam={() => setTeamOpen(true)} profile={profile} teamRequests={teamRequests} onTeamRequest={requestTeam} onNotify={notify} ratings={ratings} meetupFeedback={meetupFeedback} onRate={group => setRatingTarget({ group, direction: 'host-to-friend' })} />}

    {mobileMenu && <div className="mobile-drawer-backdrop" onClick={() => setMobileMenu(false)}><div className="mobile-drawer" onClick={e => e.stopPropagation()}><div className="drawer-head"><strong>도란숲 메뉴</strong><button onClick={() => setMobileMenu(false)}><X size={18}/></button></div>{NAV.map(item => <button key={item.id} onClick={() => navigate(item.id)}><item.icon size={18}/>{item.label}<ChevronRight size={16}/></button>)}<button onClick={() => { setProfileOpen(true); setMobileMenu(false); }}>마이페이지<ChevronRight size={16}/></button><button onClick={() => { chooseRole('volunteer'); setMobileMenu(false); }}>봉사자 모드<ChevronRight size={16}/></button></div></div>}
    {selectedGroup && <GroupModal group={selectedGroup} joined={joined.includes(selectedGroup.id)} saved={saved.includes(selectedGroup.id)} onClose={() => setSelectedGroup(null)} onJoin={() => joinGroup(selectedGroup)} onSave={() => toggleSave(selectedGroup.id)} />}
    {ratingTarget && <RatingModal group={ratingTarget.group} direction={ratingTarget.direction} existing={ratings[`${ratingTarget.group.id}:${ratingTarget.group.date || ratingTarget.group.day}:${ratingTarget.direction}`]} onClose={() => setRatingTarget(null)} onSave={saveRating} />}
    {showInsight && insight && <InsightModal insight={insight} consent={consent} setConsent={setConsent} onClose={() => setShowInsight(false)} onAccept={acceptInsight} />}
    {cancelTarget && <ConfirmModal title="모임 신청을 취소할까?" text={`${cancelTarget.title} 신청을 취소해도 괜찮아. 나중에 다시 신청할 수 있어.`} confirmLabel="신청 취소" onClose={() => setCancelTarget(null)} onConfirm={confirmCancel} />}
    {profileOpen && <ProfileModal profile={profile} setProfile={setProfile} mode={mode} onClose={() => setProfileOpen(false)} onReset={() => { setProfileOpen(false); setResetOpen(true); }} onSave={() => { localStorage.setItem(`doransupProfileDone_${mode}`, 'true'); setProfileOpen(false); notify('프로필을 이 기기에 저장했어.'); }} />}
    {resetOpen && <ResetModal onClose={() => setResetOpen(false)} onReset={(scopes) => {
      const keys = { profile: [`doransupProfile`, `doransupProfile_member`, `doransupProfile_volunteer`, `doransupProfileDone_member`, `doransupProfileDone_volunteer`], ai: ['doransupMessages','doransupDemoCount','doransupConsent'], groups: ['doransupJoined','doransupSaved','doransupRatings','doransupMeetupFeedback'], volunteer: ['doransupCreatedGroups','doransupTeamPartner','doransupTeamStatus'] };
      if (scopes.includes('all')) { Object.keys(localStorage).filter(k => k.startsWith('doransup')).forEach(k => localStorage.removeItem(k)); }
      else scopes.forEach(scope => (keys[scope] || []).forEach(k => localStorage.removeItem(k)));
      if (scopes.includes('all') || scopes.includes('profile')) localStorage.removeItem('doransupRole'); window.location.reload();
    }} />}
    {teamOpen && <TeamModal partner={teamPartner} setPartner={setTeamPartner} status={teamStatus} setStatus={setTeamStatus} onClose={() => setTeamOpen(false)} onSave={() => { setTeamStatus('구성 완료'); setTeamOpen(false); notify('숲지기 2인 팀 구성이 저장됐어.'); }} />}
    {newGroupOpen && <div className="modal-backdrop" onClick={() => setNewGroupOpen(false)}><form className="modal-card small-modal" onSubmit={createGroup} onClick={e => e.stopPropagation()}><button type="button" className="modal-close" onClick={() => setNewGroupOpen(false)}><X size={19}/></button><div className="modal-kicker">새로운 만남 열기</div><h2>어떤 모임을 만들어볼까?</h2><p className="modal-sub">부담 없는 작은 모임부터 시작해 봐.</p><label className="field-label">모임 이름<input value={newGroupName} onChange={e => setNewGroupName(e.target.value)} placeholder="예: 함께 그림 그리기" maxLength="32" required /></label>
      <label className="field-label">활동 유형<select value={newGroupCategory} onChange={e => setNewGroupCategory(e.target.value)}>{['영화','보드게임','독서','그림 및 만들기','산책','문화생활','진로 탐색','취미 공유','가벼운 운동','카페 수다'].map(x => <option key={x}>{x}</option>)}</select></label>
      <label className="field-label">모임 소개<textarea value={newGroupDesc} onChange={e => setNewGroupDesc(e.target.value)} rows="3" placeholder="어떤 활동을 함께할지 소개해 주세요."/></label>
      <label className="field-label">희망 일정<select value={newGroupTime} onChange={e => setNewGroupTime(e.target.value)}><option>토요일 오후 2:00</option><option>토요일 오후 4:00</option><option>일요일 오후 2:00</option><option>평일 저녁 7:00</option></select></label>
      <label className="field-label">활동 장소<input value={newGroupPlace} onChange={e => setNewGroupPlace(e.target.value)} placeholder="예: 대전 시립미술관 앞"/></label>
      <label className="field-label">모집 인원<select value={newGroupCapacity} onChange={e => setNewGroupCapacity(e.target.value)}><option value="3">숲 친구 3명</option><option value="4">숲 친구 4명</option><option value="5">숲 친구 5명</option></select></label>
      <label className="field-label">준비물<input value={newGroupSupplies} onChange={e => setNewGroupSupplies(e.target.value)} placeholder="예: 개인 텀블러 (없어도 괜찮아요)"/></label>
      <label className="field-label">참여 전 안내<textarea value={newGroupNotice} onChange={e => setNewGroupNotice(e.target.value)} rows="2"/></label>
      <button className="primary-button full" type="submit">운영자 검토 요청 <ArrowRight size={17}/></button></form></div>}
    {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
    </>}
  </div>;
}

function WelcomeScreen({ onChoose }) {
  return <main className="welcome-screen">
    <div className="welcome-orb welcome-orb-one" />
    <div className="welcome-orb welcome-orb-two" />
    <div className="welcome-content">
      <div className="welcome-brand"><span className="welcome-brand-mark"><TreeDeciduous size={27}/></span><span><strong>도란숲</strong><small>청설모 팀</small></span></div>
      <div className="welcome-mascot"><div className="welcome-mascot-halo"/><Doto size="lg" waving/><span className="welcome-acorn">✦</span></div>
      <div className="welcome-copy"><span className="welcome-kicker">YOUR LITTLE FOREST</span><h1>도란숲에 오신 것을<br/>환영해요!</h1><p>당신의 속도로, 함께 자라는 숲.</p></div>
      <div className="role-heading"><span>오늘은 어떤 숲으로 들어가 볼까요?</span><small>나에게 맞는 역할을 골라주세요.</small></div>
      <div className="role-cards">
        <button className="role-card role-friend" onClick={() => onChoose('member')}>
          <span className="role-card-icon">🌱</span><span className="role-card-copy"><strong>숲 친구</strong><small>새로운 사람들과 가볍게<br/>어울리고 싶어요.</small></span><span className="role-card-audience">쉬었음 청년 · 새로운 교류를 원하는 청년</span><span className="role-card-arrow"><ArrowRight size={19}/></span>
        </button>
        <button className="role-card role-keeper" onClick={() => onChoose('volunteer')}>
          <span className="role-card-icon">🌳</span><span className="role-card-copy"><strong>숲지기</strong><small>함께 따뜻한 만남을<br/>만들어가고 싶어요.</small></span><span className="role-card-audience">대학생 봉사자</span><span className="role-card-arrow"><ArrowRight size={19}/></span>
        </button>
      </div>
      <div className="welcome-foot"><Doto size="xs"/> 서두르지 않아도 괜찮아요. 편한 마음으로 시작해요.</div>
    </div>
  </main>;
}

function HomePage({ onNavigate, groups, joined, onSelect, onSave, saved }) {
  return <div className="home-page">
    <section className="hero-card">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-leaf">✳</span> YOUR LITTLE FOREST</div>
        <h1>당신의 속도로,<br/><em>함께 자라는 숲.</em></h1>
        <p>오늘은 어떤 하루를 보내고 있나요?<br/>잠깐 쉬어가도, 새로운 걸 시작해도 좋아요.</p>
        <button className="hero-button" onClick={() => onNavigate('story')}>도토와 이야기하기 <ArrowRight size={17}/></button>
      </div>
      <ForestArt />
    </section>

    <section className="quick-actions">
      <button className="quick-card chat-quick" onClick={() => onNavigate('story')}><span className="quick-icon"><MessageCircle size={22}/></span><span className="quick-text"><strong>도토와 이야기하기</strong><small>요즘 마음과 취향을 편하게 나눠봐</small></span><ArrowRight size={18}/></button>
      <button className="quick-card explore-quick" onClick={() => onNavigate('groups')}><span className="quick-icon"><Compass size={22}/></span><span className="quick-text"><strong>나의 숲 찾기</strong><small>관심사가 비슷한 사람들과 만나봐</small></span><ArrowRight size={18}/></button>
    </section>

    <section className="section-block">
      <div className="section-heading"><div><span className="section-overline">SMALL GATHERINGS</span><h2>오늘의 작은 모임</h2><p>마음이 가는 모임이 있다면, 가볍게 둘러봐.</p></div><button className="text-link" onClick={() => onNavigate('groups')}>모두 보기 <ArrowRight size={15}/></button></div>
      <div className="group-grid home-group-grid">{groups.slice(0, 3).map(group => <GroupCard key={group.id} group={group} joined={joined.includes(group.id)} saved={saved.includes(group.id)} onSelect={() => onSelect(group)} onSave={() => onSave(group.id)} compact />)}</div>
    </section>
    <section className="gentle-note"><div className="note-illustration"><Doto size="sm"/></div><div><strong>서두르지 않아도 괜찮아.</strong><p>이곳에서는 각자의 속도가 가장 자연스러운 속도야.</p></div><span className="note-sparkle">✦</span></section>
    <footer className="site-footer"><span>도란숲 <b>·</b> 청설모 팀</span><span>당신의 속도로, 함께 자라는 숲.</span></footer>
  </div>;
}

function StoryPage({ messages, input, setInput, sending, sendMessage, bottomRef, aiReady, apiModel, discoverInterests, insightLoading, userCount }) {
  const prompts = ['요즘 새로운 취미를 찾고 있어', '사람들과 조금씩 친해지고 싶어', '가볍게 밖에 나가보고 싶어'];
  return <div className="story-page">
    <div className="page-heading story-page-heading"><div><span className="section-overline">A LITTLE TALK WITH DOTO</span><h1>도토와 이야기</h1><p>무슨 말이든 괜찮아. 천천히, 네 이야기를 들려줘.</p></div><div className="story-status"><span className={`status-dot ${aiReady ? 'online' : ''}`}/>{aiReady ? `AI 연결됨 · ${apiModel}` : '체험 대화 모드'}</div></div>
    <div className="chat-layout">
      <section className="chat-card">
        <div className="chat-card-head"><div className="chat-mascot"><Doto size="sm"/></div><div><strong>도토</strong><small><span className="online-dot"/> 네 곁에서 듣고 있어</small></div><button className="more-button" title="대화 안내" onClick={() => alert('도란숲의 대화는 관심사를 발견하기 위한 대화예요. 개인 식별 정보는 입력하지 말아 주세요.')}><MoreHorizontal size={21}/></button></div>
        <div className="chat-privacy"><ShieldCheck size={15}/> 편안하게 이야기해 줘. 개인 식별 정보는 입력하지 않는 게 좋아.</div>
        <div className="chat-messages">
          <div className="chat-date">오늘</div>
          {messages.map((message, i) => <div className={`chat-line ${message.role}`} key={i}>{message.role === 'assistant' && <div className="chat-mini-doto"><Doto size="xs"/></div>}<div className="chat-bubble-wrap"><div className="chat-bubble">{message.content.split('\n').map((line, idx) => <React.Fragment key={idx}>{line}{idx < message.content.split('\n').length - 1 && <br/>}</React.Fragment>)}</div><span className="chat-time">{message.role === 'assistant' ? '도토' : '나'}</span></div></div>)}
          {sending && <div className="chat-line assistant"><div className="chat-mini-doto"><Doto size="xs"/></div><div className="typing-bubble"><i/><i/><i/></div></div>}
          <div ref={bottomRef}/>
        </div>
        {userCount < 1 && <div className="prompt-chips">{prompts.map(p => <button key={p} onClick={() => sendMessage(p)}>{p}</button>)}</div>}
        <form className="chat-composer" onSubmit={e => { e.preventDefault(); sendMessage(); }}><input value={input} onChange={e => setInput(e.target.value)} placeholder="편하게 이야기해 줘..." disabled={sending}/><button type="submit" disabled={!input.trim() || sending} aria-label="보내기"><Send size={18}/></button></form>
        <div className="chat-bottom"><span>답하기 어려운 질문은 건너뛰어도 괜찮아.</span><span>{userCount}번 이야기 나눴어</span></div>
      </section>
      <aside className="story-aside"><div className="aside-doto"><Doto size="lg"/></div><span className="aside-label">A SMALL STEP</span><h3>관심사는<br/>대화 속에서<br/><em>천천히 피어나.</em></h3><p>조금 더 이야기를 나눈 뒤, 네가 좋아하는 것과 함께 해보고 싶은 활동을 정리해 볼 수 있어.</p><button className="outline-button" onClick={discoverInterests} disabled={insightLoading || userCount < 2}>{insightLoading ? '관심사를 살펴보는 중...' : <><Sparkles size={16}/> 내 관심사 찾아보기</>}</button><div className="aside-foot"><Leaf size={14}/> 언제든 원할 때만 사용하면 돼.</div></aside>
    </div>
  </div>;
}

function GroupsPage({ groups, filter, setFilter, joined, saved, onSave, onSelect }) {
  const filters = ['전체', '가벼운 산책', '카페 수다', '보드게임', '독서', '영화'];
  return <div className="groups-page">
    <div className="page-heading"><div><span className="section-overline">FIND YOUR PEOPLE</span><h1>마음이 가는 모임</h1><p>잘하는 것보다 좋아하는 것으로 연결돼 봐.</p></div><div className="heading-deco"><Doto size="sm"/></div></div>
    <div className="group-filter-row">{filters.map(f => <button key={f} className={filter === f ? 'filter-chip active' : 'filter-chip'} onClick={() => setFilter(f)}>{f}</button>)}</div>
    <div className="group-results-head"><strong>{filter === '전체' ? '나에게 가까운 모임부터' : filter}</strong><span>{groups.length}개의 모임 · 관심사/지역/일정 참고</span></div>
    <div className="group-grid">{groups.map(group => <GroupCard key={group.id} group={group} joined={joined.includes(group.id)} saved={saved.includes(group.id)} onSelect={() => onSelect(group)} onSave={() => onSave(group.id)} />)}</div>
    {groups.length === 0 && <div className="empty-state"><Sprout size={28}/><strong>아직 이 주제의 모임이 없어.</strong><span>다른 관심사도 둘러볼까?</span></div>}
    <div className="safety-strip"><ShieldCheck size={18}/><div><strong>처음 만남은 안전하게</strong><span>모임은 공개된 장소에서 진행하고, 참여 여부는 언제든 바꿀 수 있어.</span></div></div>
  </div>;
}

function GroupCard({ group, joined, saved, onSelect, onSave, compact = false }) {
  const Icon = getSafeGroupIcon(group.icon);
  return <article className={`group-card ${compact ? 'compact' : ''}`}>
    <button className={`group-art ${group.tone || 'sage'}`} onClick={onSelect} aria-label={`${group.title} 자세히 보기`}><div className="art-orbit orbit-a"/><div className="art-orbit orbit-b"/><span className="art-sun"/><span className="art-leaf leaf-a">✦</span><span className="art-leaf leaf-b">✿</span><span className="art-activity-icon"><Icon size={36} strokeWidth={1.35}/></span><span className="art-caption">{group.category}</span></button>
    <div className="group-card-content"><div className="group-title-row"><div><span className="group-tag">{group.tag}</span><h3>{group.title}</h3></div><button className={`save-button ${saved ? 'saved' : ''}`} onClick={onSave} aria-label="찜하기"><Bookmark size={18} fill={saved ? 'currentColor' : 'none'}/></button></div><p>{group.desc}</p>{group.match && <div className="match-reason"><Sparkles size={13}/><span>추천 이유 · {group.match.reason}</span></div>}<div className="group-meta"><span><CalendarDays size={14}/>{group.date || group.day} ({group.day})</span><span><MapPin size={14}/>{group.region ? `${group.region} · ` : ""}{group.place}</span><span><Users size={14}/>숲 친구 {group.people} · 운영 숲지기 2명</span><span>🌿 편안하고 자유로운 분위기</span></div><div className="group-card-bottom"><span className="people-count"><Users size={14}/>{group.people}</span><button className={joined ? 'joined-button' : 'card-join-button'} onClick={onSelect}>{joined ? '신청 완료' : '모임 둘러보기'} <ChevronRight size={15}/></button></div></div>
  </article>;
}

function GroupModal({ group, joined, saved, onClose, onJoin, onSave }) {
  const Icon = getSafeGroupIcon(group.icon);
  return <div className="modal-backdrop" onClick={onClose}><div className="modal-card group-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={onClose}><X size={19}/></button><div className={`detail-art ${group.tone || 'sage'}`}><Icon size={54} strokeWidth={1.25}/><span>{group.category}</span></div><div className="modal-kicker">A LITTLE GATHERING</div><h2>{group.title}</h2><p className="modal-sub">{group.desc}</p><div className="detail-info-grid"><div><CalendarDays size={17}/><span><b>일정</b>{group.date || group.day} ({group.day})</span></div><div><MapPin size={17}/><span><b>장소</b>{group.place}</span></div><div><Users size={17}/><span><b>참여 인원</b>{group.people}</span></div><div><Clock3 size={17}/><span><b>예상 시간</b>{group.duration || '약 60분'}</span></div></div><div className="detail-extra-grid">
      <div><b>활동 내용</b><span>{group.activity || group.desc}</span></div>
      <div><b>모임 분위기</b><span>{group.mood || '편안하고 자유로운 분위기'}</span></div>
      <div><b>준비물</b><span>{group.supplies || '별도 준비물 없음'}</span></div>
      <div><b>참여 전 안내</b><span>{group.notice || '처음 참여해도 괜찮아요. 공개된 장소에서 함께해요.'}</span></div>
    </div>
    <div className="host-note"><div className="host-avatar"><Doto size="xs"/></div><div><b>함께하는 숲지기 2명</b><span>{(group.hostNames || String(group.host || "숲지기").split(" · ")).join(", ")}</span></div><BadgeCheck size={17}/></div><div className="safety-note"><ShieldCheck size={17}/><span>첫 만남은 공개된 장소에서 진행해. 신청 후에도 언제든 취소할 수 있어.</span></div><div className="modal-actions"><button className="outline-button" onClick={onSave}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'}/>{saved ? '찜 해제' : '찜하기'}</button><button className="primary-button" onClick={onJoin}>{joined ? '신청 취소하기' : '이 모임 신청하기'} <ArrowRight size={16}/></button></div><p className="demo-disclaimer">시제품에서는 신청 내역이 이 기기에 저장돼. 실제 운영 시에는 모임 운영자의 승인 및 상호 동의 절차가 필요해.</p></div></div>;
}

function InsightModal({ insight, consent, setConsent, onClose, onAccept }) {
  const interests = Array.isArray(insight.interests) ? insight.interests : [];
  const suggestions = Array.isArray(insight.suggested_groups) ? insight.suggested_groups : [];
  return <div className="modal-backdrop" onClick={onClose}><div className="modal-card insight-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={onClose}><X size={19}/></button><div className="insight-icon"><Sprout size={25}/></div><div className="modal-kicker">YOUR LITTLE INTERESTS</div><h2>대화 속에서 발견한 것들</h2><p className="modal-sub">네가 들려준 이야기를 바탕으로 조심스럽게 골라봤어. 맞지 않는 부분은 언제든 바꿔도 돼.</p><div className="interest-pills">{interests.length ? interests.map((x,i) => <span key={i}>{x}</span>) : <span>조금 더 이야기해 보기</span>}</div><div className="suggestion-box"><b>이런 모임은 어때?</b>{suggestions.length ? suggestions.map((x,i) => <span key={i}><Leaf size={14}/>{x}</span>) : <span><Leaf size={14}/>가벼운 취미 모임</span>}</div><label className="consent-check"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)}/><span>이 관심사를 모임 추천에 활용하는 데 동의해. 동의하지 않아도 직접 모임을 둘러볼 수 있어.</span></label><div className="modal-actions"><button className="outline-button" onClick={onClose}>나중에</button><button className="primary-button" onClick={onAccept} disabled={!consent}>관심사로 모임 둘러보기 <ArrowRight size={16}/></button></div></div></div>;
}

function ForestPage({ joinedGroups, allGroups, onSelect, onCancel, onBrowse, consent, ratings, onRate }) {
  const progress = Math.min(joinedGroups.length, 4);
  return <div className="forest-page">
    <div className="page-heading"><div><span className="section-overline">MY LITTLE FOREST</span><h1>나의 숲</h1><p>함께한 순간들이 모여 나만의 숲이 되고 있어.</p></div><div className="forest-page-doto"><Doto size="md"/></div></div>
    <section className="garden-card"><div className="garden-top"><div><span className="garden-label">YOUR GARDEN</span><h2>천천히 자라는 중</h2><p>참여한 모임 하나하나가 작은 새싹이 돼.</p></div><div className="garden-count"><strong>{joinedGroups.length.toString().padStart(2,'0')}</strong><span>함께한 모임</span></div></div><div className="garden-landscape"><div className="garden-sun"/><div className="garden-hill"/><div className="garden-tree tree-one"><i/><i/><i/><b/></div><div className="garden-tree tree-two"><i/><i/><i/><b/></div>{Array.from({length: Math.max(1, progress)}, (_,i) => <div key={i} className={`garden-sprout sprout-${i+1}`}><span/><i/></div>)}<div className="garden-doto"><Doto size="sm"/></div></div><div className="garden-caption"><span><span className="tiny-dot"/> 내 속도로 자라는 정원</span><span>비교하지 않아도 괜찮아</span></div></section>
    <section className="my-events"><div className="section-heading"><div><span className="section-overline">UPCOMING MOMENTS</span><h2>다가오는 만남</h2></div><span className="event-count">{joinedGroups.length}개</span></div>{joinedGroups.length ? <div className="my-event-list">{joinedGroups.map(g => { const Icon = getSafeGroupIcon(g.icon); return <article className="my-event-card" key={g.id}><div className={`event-icon ${g.tone}`}><Icon size={22}/></div><div className="event-main"><strong>{g.title}</strong><span><CalendarDays size={13}/>{g.day}</span><span><MapPin size={13}/>{g.place}</span></div><button className="event-detail" onClick={() => onSelect(g)}>보기 <ChevronRight size={15}/></button><button className="event-detail" onClick={() => onRate(g)}>🌰 평가</button><button className="event-cancel" onClick={() => onCancel(g)}>취소</button></article>; })}</div> : <div className="empty-state"><div className="empty-sprout"><Sprout size={29}/></div><strong>아직 함께할 모임이 없어.</strong><span>마음이 가는 모임을 하나 골라볼까?</span><button className="text-link" onClick={onBrowse}>모임 둘러보기 <ArrowRight size={15}/></button></div>}</section>
    <section className="rating-entry-card"><div><strong>🌰 매 소모임이 끝나면 평가해 주세요</strong><p>좋았던 점과 불편했던 점을 바로 나누면 작은 갈등이 쌓이기 전에 살필 수 있어요.</p></div></section>
    <RatingList groups={joinedGroups} direction="friend-to-host" ratings={ratings} onRate={onRate} />
    <section className="memory-card"><div className="memory-icon"><Heart size={19}/></div><div><strong>함께한 기억은 천천히 쌓여.</strong><p>출석 점수나 순위는 없어. 네가 편안했던 순간만 기억해도 충분해.</p></div></section>
    <div className="my-privacy"><ShieldCheck size={15}/> 신청 내역과 프로필은 현재 브라우저에 저장되는 시연 데이터야. 실제 운영 서버에는 전송되지 않아.</div>
  </div>;
}

function VolunteerPage({ groups, joined, tab, setTab, onCreate, onSelect, teamPartner, teamStatus, onTeam, profile, teamRequests, onTeamRequest, onNotify, ratings, meetupFeedback, onRate }) {
  const [checked, setChecked] = useState([]);
  const [approved, setApproved] = useState(false);
  const tabs = ['대시보드', '팀 구성', '모임 관리', '활동 기록', '만남 평가', '불편 사항 확인'];
  const toggle = id => setChecked(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const dashboardItems = [
    ['팀 구성', '🤝', '직접 선택 · 랜덤 매칭'],
    ['모임 만들기', '➕', '대면 소모임 기획하기'],
    ['모임 관리', '📋', '일정·공지·승인 현황'],
    ['활동 기록', '📝', '모임 후기 및 기록'],
    ['만남 평가', '🌰', '서로를 도토리 5개로 평가'], ['불편 사항 확인', '🛟', '모임별 피드백 확인']
  ];
  return <main className="volunteer-page page-wrap">
    <div className="page-heading"><div><span className="section-overline">DORANSUP HOST SPACE</span><h1>함께 숲을 가꾸는 사람</h1><p>작은 관심사를 모임으로 만들고, 편안한 만남을 도와줘.</p></div><div className="volunteer-badge"><HandHeart size={20}/><span>청설모 봉사자</span></div></div>
    {tab === '대시보드' ? <>
      <div className="volunteer-welcome dashboard-welcome"><div><span className="section-overline">WELCOME, FOREST KEEPER</span><h2>환영해요, 숲지기님!</h2><p>청년들과 함께 편안한 시간을 만들어가는 숲지기 공간이에요.</p><button className="brown-button" onClick={onTeam}>봉사자 2인 팀 구성하기</button></div><div className="volunteer-hero-doto"><Doto size="lg" waving/></div></div>
      <div className="volunteer-dashboard-grid">{dashboardItems.map(([id, emoji, desc]) => <button className="volunteer-dashboard-card" key={id} onClick={() => id === '모임 만들기' ? onCreate() : setTab(id)}><span>{emoji}</span><strong>{id}</strong><small>{desc}</small></button>)}</div>
      <section className="team-candidates-section"><div className="section-heading"><div><span className="section-overline">MEET YOUR TEAMMATE</span><h2>함께할 숲지기를 찾아봐요</h2><p>지역과 가능한 시간이 맞는 사람에게 팀 구성을 요청할 수 있어요.</p></div></div><div className="team-candidate-grid">{TEAM_CANDIDATES.map(c => <article className="team-candidate-card" key={c.id}><div className="candidate-top"><div><h3>{c.name}</h3><span>{c.region}</span></div><span className="candidate-leaf">🌱</span></div><p>{c.school}</p><p>{c.intro}</p><div className="candidate-times">{c.times.map(t => <span key={t}>{t}</span>)}</div><button className="brown-button" disabled={teamRequests[c.id] === '요청 보냄'} onClick={() => onTeamRequest(c)}>{teamRequests[c.id] || '팀 구성 요청 보내기'}</button></article>)}</div></section>
    </> : <>
      <div className="volunteer-welcome"><div><span className="section-overline">HELLO, HOST!</span><h2>누군가의 작은 시작을<br/><em>함께 응원해 줘서 고마워.</em></h2><p>좋아하는 활동을 나누는 것만으로도 좋은 연결이 시작돼.</p><button className="primary-button" onClick={onCreate}><Plus size={17}/> 새 모임 만들기</button></div><div className="volunteer-hero-doto"><Doto size="lg" waving/></div></div>
      <div className="volunteer-tabs">{tabs.map(t => <button className={tab === t ? 'active' : ''} key={t} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === '팀 구성' && <><section className="volunteer-list team-panel"><div className="volunteer-list-heading"><strong>함께 운영할 숲지기 팀</strong><span>모든 모임은 2인 1팀으로 운영해.</span></div><div className="team-status-card"><div className="team-avatar"><UserRound size={20}/></div><div><b>{profile.nickname || '나'} · {teamPartner || '팀원 미정'}</b><small>{teamStatus === '구성 완료' ? '두 사람이 함께 모임을 운영해요.' : '팀원을 정하면 모임을 만들 수 있어요.'}</small></div><span className={teamStatus === '구성 완료' ? 'team-ready' : 'team-wait'}>{teamStatus}</span></div><button className="primary-button" onClick={onTeam}><Users size={16}/>팀원 선택 / 랜덤 매칭</button></section><div className="team-candidate-grid">{TEAM_CANDIDATES.map(c => <article className="team-candidate-card" key={c.id}><h3>{c.name}</h3><p>{c.school} · {c.region}</p><p>{c.intro}</p><div className="candidate-times">{c.times.map(t => <span key={t}>{t}</span>)}</div><button className="brown-button" disabled={teamRequests[c.id] === '요청 보냄'} onClick={() => onTeamRequest(c)}>{teamRequests[c.id] || '팀 구성 요청 보내기'}</button></article>)}</div></>}
      {tab === '모임 관리' && <div className="volunteer-list">{groups.map(g => <div className="volunteer-row" key={g.id}><div className={`event-icon ${g.tone}`}><CalendarDays size={19}/></div><div className="volunteer-row-main"><strong>{g.title}</strong><span>{g.day} · {g.place}</span></div><span className="volunteer-people"><Users size={14}/>{g.people}</span><button className="event-detail" onClick={() => onSelect(g)}>관리 <ChevronRight size={15}/></button></div>)}</div>}

      {tab === '활동 기록' && <div className="volunteer-list activity-log"><ClipboardList size={27}/><strong>활동 기록은 모임이 끝난 뒤 작성할 수 있어.</strong><p>모임 사진, 후기, 활동 내용과 참여 확인을 기록하는 공간이야.</p><button className="outline-button" onClick={() => setApproved(v => !v)}>{approved ? '안내 확인 완료' : '안내 확인하기'} <Check size={15}/></button></div>}
      {tab === '만남 평가' && <RatingList groups={groups} direction="host-to-friend" ratings={ratings} onRate={onRate} />}
      {tab === '불편 사항 확인' && <FeedbackReview feedback={meetupFeedback || {}} groups={groups} />}
    </>}
    <div className="volunteer-notice"><ShieldCheck size={17}/><span>참여자의 개인정보는 필요한 범위에서만 확인하고, 첫 만남은 공개된 장소에서 진행해.</span></div>
  </main>;
}

function RatingList({ groups, direction, ratings, onRate }) {
  return <section className="rating-list"><div className="section-heading"><div><span className="section-overline">AFTER GATHERING</span><h2>만남 후 도토리 평가</h2><p>모임이 끝날 때마다 짧게 돌아봐요. 작은 불편도 쌓이기 전에 알려주세요.</p></div></div>{groups.slice(0, 12).map(g => { const key = `${g.id}:${g.date || g.day}:${direction}`; const saved = ratings[key]; return <article className="rating-list-row" key={g.id}><div><strong>{g.title}</strong><small>{g.date || g.day} · {g.place}</small></div><span>{saved ? `🌰 ${saved.score}/5 · ${saved.status || '평가 완료'}` : '만남 후 평가 대기'}</span><button className="brown-button" onClick={() => onRate(g)}>{saved ? '평가 수정' : '평가하기'}</button></article>; })}</section>;
}

function FeedbackReview({ feedback, groups }) {
  const entries = Object.entries(feedback).map(([key, item]) => ({ key, ...item })).filter(item => item.tags?.length || item.privateFollowUp || item.score <= 2);
  return <section className="feedback-review-panel"><div className="section-heading"><div><span className="section-overline">CARE & FOLLOW-UP</span><h2>불편 사항 및 후속 확인</h2><p>낮은 평가, 불편 항목, 비공개 상담 요청을 놓치지 않도록 확인해요.</p></div></div><div className="feedback-review-summary"><strong>{entries.length}</strong><span>확인이 필요한 피드백</span><small>평가 점수만으로 참여자를 판단하지 말고, 당사자 확인과 맥락을 함께 살펴봐 주세요.</small></div>{entries.length ? entries.map(item => { const group = groups.find(g => g.id === item.groupId); return <article className="feedback-review-row" key={item.key}><div className="feedback-review-row-head"><strong>{group?.title || '모임'}</strong><span>{item.privateFollowUp ? '비공개 상담 요청' : item.score <= 2 ? '낮은 만족도' : '불편 항목 선택'}</span></div><p>🌰 {item.score}/5 · {item.sessionDate || ''}</p>{item.tags?.length > 0 && <div className="feedback-tag-list">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div>}{item.comment && <blockquote>{item.comment}</blockquote>}<small>시연 데이터 · {new Date(item.createdAt).toLocaleString('ko-KR')}</small></article>; }) : <div className="empty-state compact-empty"><ShieldCheck size={25}/><strong>현재 확인이 필요한 피드백이 없어요.</strong><span>새로운 의견이 접수되면 이곳에서 확인할 수 있어요.</span></div>}</section>;
}

function RatingModal({ group, direction, existing, onClose, onSave }) {
  const [score, setScore] = useState(existing?.score || 0);
  const [comment, setComment] = useState(existing?.comment || '');
  const [tags, setTags] = useState(existing?.tags || []);
  const [privateFollowUp, setPrivateFollowUp] = useState(Boolean(existing?.privateFollowUp));
  const isHost = direction === 'host-to-friend';
  const concernOptions = ['소통이 어려웠어요', '시간·장소 안내가 아쉬웠어요', '서로의 경계를 존중하지 않았어요', '활동 진행이 불편했어요', '안전과 관련해 걱정되는 점이 있어요'];
  const toggleTag = tag => setTags(prev => prev.includes(tag) ? prev.filter(x => x !== tag) : [...prev, tag]);
  return <div className="modal-backdrop" onClick={onClose}><form className="modal-card rating-modal" onClick={e => e.stopPropagation()} onSubmit={e => { e.preventDefault(); if (score) onSave({ groupId: group.id, direction, score, comment, tags, privateFollowUp, sessionDate: group.date || group.day }); }}>
    <button type="button" className="modal-close" onClick={onClose}><X size={19}/></button><div className="rating-doto"><Doto size="md"/></div><div className="modal-kicker">AFTER EVERY GATHERING</div><h2>오늘의 만남은 어땠나요?</h2>
    <p className="modal-sub">{group.title} · {group.date || group.day}<br/>{isHost ? '숲지기가 숲 친구와의 만남을 돌아봐요.' : '숲 친구가 오늘의 모임과 숲지기를 돌아봐요.'}</p>
    <div className="feedback-privacy-note"><ShieldCheck size={16}/><span>평가는 다른 참여자에게 공개되지 않아요. 불편 사항은 운영진이 확인할 수 있어요.</span></div>
    <div className="acorn-rating">{[1,2,3,4,5].map(n => <button type="button" key={n} className={score >= n ? 'selected' : ''} onClick={() => setScore(n)} aria-label={`${n}개`}>🌰</button>)}</div><strong className="rating-score-label">{score ? `도토리 ${score}개 / 5개` : '오늘의 경험을 도토리로 표현해 주세요'}</strong><div className="feedback-scale-hint"><span>많이 아쉬웠어요</span><span>정말 좋았어요</span></div>
    <div className="feedback-section"><strong>혹시 불편하거나 아쉬웠던 점이 있었나요?</strong><p>해당하는 항목만 선택해 주세요. 선택하지 않아도 괜찮아요.</p><div className="feedback-tag-list">{concernOptions.map(tag => <button type="button" key={tag} className={tags.includes(tag) ? 'active' : ''} onClick={() => toggleTag(tag)}>{tags.includes(tag) ? '✓ ' : '+ '}{tag}</button>)}</div></div>
    <label className="field-label">운영진에게 남길 의견 (선택)<textarea rows="3" value={comment} onChange={e => setComment(e.target.value)} placeholder="다음 모임이 더 편안해지려면 어떤 점을 바꾸면 좋을까요?"/></label>
    <label className="private-followup-option"><input type="checkbox" checked={privateFollowUp} onChange={e => setPrivateFollowUp(e.target.checked)}/><span><b>운영진에게 비공개로 상담을 요청할게요.</b><small>상대방에게 바로 전달하지 않고 운영진이 먼저 확인해요.</small></span></label>
    <div className="feedback-support-note">불쾌하거나 안전과 관련된 일이 있었다면 낮은 점수만 남기지 말고 위 항목과 상담 요청을 이용해 주세요. 긴급한 위험은 앱 평가 대신 즉시 주변 도움을 요청해 주세요.</div>
    <div className="modal-actions"><button type="button" className="outline-button" onClick={onClose}>나중에</button><button type="submit" className="primary-button" disabled={!score}>평가 제출하기</button></div><p className="demo-disclaimer">현재는 시연용으로 이 브라우저에 저장돼요. 실제 비공개 전달과 운영진 후속 조치는 서버 연동이 필요해요.</p>
  </form></div>;
}

function ProfileModal({ profile, setProfile, mode, onClose, onSave, onReset }) {
  const update = (key, value) => setProfile(prev => ({ ...prev, [key]: value }));
  return <div className="modal-backdrop" onClick={onClose}><form className="modal-card small-modal profile-modal" onSubmit={e => { e.preventDefault(); onSave(); }} onClick={e => e.stopPropagation()}><button type="button" className="modal-close" onClick={onClose}><X size={19}/></button><div className="modal-kicker">MY LITTLE PROFILE</div><h2>마이페이지</h2><p className="modal-sub">실명 대신 닉네임으로 편안하게 활동해요.</p><label className="field-label">닉네임<input value={profile.nickname} onChange={e => update('nickname', e.target.value)} required maxLength={16} placeholder="사용할 닉네임"/></label><label className="field-label">활동 희망 지역<input value={profile.region || ''} onChange={e => update('region', e.target.value)} placeholder="예: 대전"/></label><label className="field-label">성별 (선택)<select value={profile.gender || ''} onChange={e => update('gender', e.target.value)}><option value="">선택하지 않음</option><option>여성</option><option>남성</option><option>기타</option></select></label>{mode === 'member' ? <><label className="field-label">연령대<select value={profile.ageBand} onChange={e => update('ageBand', e.target.value)}><option>10대 후반</option><option>20대 초반</option><option>20대 후반</option><option>30대 이상</option></select></label><label className="field-label">관심 분야<input value={profile.interests} onChange={e => update('interests', e.target.value)} placeholder="예: 영화, 산책, 게임"/></label><label className="field-label">참여 가능 시간<input value={profile.availability} onChange={e => update('availability', e.target.value)} placeholder="예: 주말 오후"/></label></> : <><label className="field-label">소속 대학교<input value={profile.school} onChange={e => update('school', e.target.value)} placeholder="대학교"/></label><label className="field-label">학과<input value={profile.department} onChange={e => update('department', e.target.value)} placeholder="학과"/></label><label className="field-label">관심 활동 분야<input value={profile.interests || ''} onChange={e => update('interests', e.target.value)} placeholder="예: 독서, 산책, 문화생활"/></label><label className="field-label">활동 가능 시간<input value={profile.availability} onChange={e => update('availability', e.target.value)}/></label><label className="field-label">간단한 자기소개<textarea value={profile.intro} onChange={e => update('intro', e.target.value)} rows="3"/></label></>}<div className="safety-note"><ShieldCheck size={16}/><span>프로필은 이 기기에 저장되는 시연 데이터이며, 다른 사용자에게 공개되지 않아.</span></div><button className="primary-button full" type="submit">저장하기 <Check size={16}/></button><button type="button" className="reset-link" onClick={onReset}>서비스 데이터 초기화</button></form></div>;
}

function ResetModal({ onClose, onReset }) {
  const [selected, setSelected] = useState(['profile','ai','groups','volunteer']);
  const toggle = key => setSelected(prev => prev.includes(key) ? prev.filter(x => x !== key) : [...prev, key]);
  const options = [
    ['profile','프로필 정보','숲 친구·숲지기 프로필과 최초 설정 상태'],
    ['ai','AI 대화 및 분석','도토와 나눈 대화, 분석 결과 활용 동의'],
    ['groups','모임 신청 및 관심 모임','신청 내역과 저장한 모임'],
    ['volunteer','숲지기 팀 및 활동 데이터','팀 구성과 직접 만든 모임']
  ];
  return <div className="modal-backdrop" onClick={onClose}><div className="modal-card small-modal reset-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={onClose}><X size={19}/></button><div className="confirm-icon"><Settings2 size={23}/></div><div className="modal-kicker">DATA SETTINGS</div><h2>서비스 데이터 초기화</h2><p className="modal-sub">초기화할 항목을 선택해 주세요. 선택한 데이터는 이 브라우저에서 삭제돼요.</p><div className="reset-options">{options.map(([key,title,desc])=><label key={key} className="reset-option"><input type="checkbox" checked={selected.includes(key)} onChange={()=>toggle(key)}/><span><b>{title}</b><small>{desc}</small></span></label>)}</div><button className="reset-all-button" onClick={()=>onReset(['all'])}>전체 데이터 초기화</button><div className="modal-actions"><button className="outline-button" onClick={onClose}>취소</button><button className="primary-button" disabled={!selected.length} onClick={()=>onReset(selected)}>선택 항목 초기화</button></div><p className="demo-disclaimer">초기화하면 시작 화면으로 돌아가며, 삭제한 데이터는 복구할 수 없어요.</p></div></div>;
}

function TeamModal({ partner, setPartner, status, setStatus, onClose, onSave }) {
  const [choice, setChoice] = useState(partner ? 'direct' : 'random');
  return <div className="modal-backdrop" onClick={onClose}><div className="modal-card small-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={onClose}><X size={19}/></button><div className="modal-kicker">TWO HOSTS, ONE GATHERING</div><h2>숲지기 팀 구성</h2><p className="modal-sub">함께 모임을 운영할 팀원 한 명을 정해 주세요.</p><div className="team-choice"><button type="button" className={choice === 'direct' ? 'active' : ''} onClick={() => setChoice('direct')}>직접 팀원 선택</button><button type="button" className={choice === 'random' ? 'active' : ''} onClick={() => setChoice('random')}>랜덤 매칭 체험</button></div><label className="field-label">팀원 닉네임<input value={partner} onChange={e => { setPartner(e.target.value); setStatus('대기'); }} placeholder="함께할 봉사자 닉네임"/></label>{choice === 'random' && <p className="team-help">실제 랜덤 매칭은 지역과 활동 가능 시간 조건이 맞는 봉사자 중 상대방 동의를 받아 확정해야 해. 데모에서는 아래 버튼으로 예시 팀원을 배정해.</p>}<div className="modal-actions"><button className="outline-button" onClick={onClose}>닫기</button><button className="primary-button" onClick={() => { if (choice === 'random' && !partner.trim()) setPartner('숲지기 다람'); if (choice === 'direct' && !partner.trim()) return; setStatus('구성 완료'); onSave(); }}>{choice === 'random' ? '랜덤 팀 매칭' : '팀 구성 저장'} <ArrowRight size={16}/></button></div><p className="demo-disclaimer">데모용 팀 구성으로 실제 봉사자에게 요청이 전송되지는 않아.</p></div></div>;
}

function BottomNav({ page, navigate }) {
  return <nav className="bottom-nav">{NAV.map(item => <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => navigate(item.id)}><span className="nav-icon"><item.icon size={20} strokeWidth={page === item.id ? 2.2 : 1.7}/></span><span>{item.label}</span></button>)}</nav>;
}

function ConfirmModal({ title, text, confirmLabel, onClose, onConfirm }) {
  return <div className="modal-backdrop" onClick={onClose}><div className="modal-card small-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={onClose}><X size={19}/></button><div className="confirm-icon"><CircleHelp size={24}/></div><h2>{title}</h2><p className="modal-sub">{text}</p><div className="modal-actions"><button className="outline-button" onClick={onClose}>그대로 둘게</button><button className="primary-button" onClick={onConfirm}>{confirmLabel}</button></div></div></div>;
}

function BadgeCheck({ size = 17 }) { return <span className="badge-check"><CheckCircle2 size={size}/></span>; }

createRoot(document.getElementById('root')).render(<App/>);
