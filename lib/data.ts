import type { Category, CategoryId, Priority, PriorityDef, Todo } from "./types";

export const CATEGORIES: Category[] = [
  { id: "work", label: "업무", color: "#1571F3" },
  { id: "personal", label: "개인", color: "#A855F7" },
  { id: "study", label: "학습", color: "#27C961" },
  { id: "fitness", label: "운동", color: "#F97316" },
  { id: "hobby", label: "취미", color: "#EC4899" },
];

export const PRIORITY: Record<Priority, PriorityDef> = {
  1: { label: "긴급", color: "#EF1026" },
  2: { label: "높음", color: "#F97316" },
  3: { label: "보통", color: "#FFDC18" },
  4: { label: "낮음", color: "#9CA3AF" },
};

export function isoDay(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function seedTodos(today: Date): Todo[] {
  const offset = (days: number): string => {
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    return isoDay(d);
  };
  const todayStr = isoDay(today);

  return [
    {
      id: "t1",
      title: "분기 OKR 초안 작성",
      note: "Q3 핵심 결과 3개 — 활성 사용자 35% 증가, 출시 사이클 단축, 결제 전환율 개선. 매니저 리뷰 전 초안 완성.",
      category: "work",
      priority: 1,
      due: todayStr,
      done: false,
      subtasks: [
        { id: "s1", title: "회사 비전 다시 읽기", done: true },
        { id: "s2", title: "팀별 OKR 인터뷰 정리", done: true },
        { id: "s3", title: "핵심 결과 지표 3개 정의", done: false },
        { id: "s4", title: "매니저 1:1 미팅 일정", done: false },
      ],
      createdAt: offset(-2),
    },
    {
      id: "t2",
      title: "디자인 시스템 v2 컴포넌트 리뷰",
      note: "Button, Input, Card, Modal까지 정리. 다크모드 토큰 누락분 확인.",
      category: "work",
      priority: 2,
      due: todayStr,
      done: false,
      subtasks: [
        { id: "s5", title: "Button states 검토", done: false },
        { id: "s6", title: "Modal 백드롭 토큰", done: false },
      ],
      createdAt: offset(-3),
    },
    {
      id: "t3",
      title: "PT 7회차 (하체 + 코어)",
      note: "스쿼트 무게 5kg 증량 시도. 운동 후 단백질 보충.",
      category: "fitness",
      priority: 3,
      due: todayStr,
      done: false,
      subtasks: [],
      createdAt: offset(-1),
    },
    {
      id: "t4",
      title: "독서 — 「실용주의 프로그래머」 4장",
      note: "",
      category: "study",
      priority: 3,
      due: todayStr,
      done: true,
      subtasks: [],
      createdAt: offset(-5),
    },
    {
      id: "t5",
      title: "엄마 생신 선물 알아보기",
      note: "다음 주말까지. 누나와 의논 후 결정.",
      category: "personal",
      priority: 2,
      due: offset(2),
      done: false,
      subtasks: [
        { id: "s7", title: "예산 정하기", done: true },
        { id: "s8", title: "후보 2~3개 추리기", done: false },
      ],
      createdAt: offset(-1),
    },
    {
      id: "t6",
      title: "API v3 마이그레이션 가이드 작성",
      note: "Breaking changes 섹션 + 코드 예제 포함.",
      category: "work",
      priority: 1,
      due: offset(1),
      done: false,
      subtasks: [],
      createdAt: offset(-2),
    },
    {
      id: "t7",
      title: "전세 계약 갱신 서류 준비",
      note: "",
      category: "personal",
      priority: 2,
      due: offset(4),
      done: false,
      subtasks: [],
      createdAt: offset(-3),
    },
    {
      id: "t8",
      title: "프론트엔드 면접 코딩 문제 5개 풀이",
      note: "",
      category: "study",
      priority: 3,
      due: offset(3),
      done: false,
      subtasks: [],
      createdAt: offset(0),
    },
    {
      id: "t9",
      title: "주말 캠핑 짐 챙기기",
      note: "",
      category: "hobby",
      priority: 3,
      due: offset(1),
      done: false,
      subtasks: [
        { id: "s9", title: "텐트 폴 점검", done: false },
        { id: "s10", title: "버너 가스 충전", done: false },
      ],
      createdAt: offset(-1),
    },
    {
      id: "t10",
      title: "치과 정기 검진 예약",
      note: "",
      category: "personal",
      priority: 4,
      due: offset(-2),
      done: false,
      subtasks: [],
      createdAt: offset(-7),
    },
    {
      id: "t11",
      title: "5월 카드 명세서 확인",
      note: "",
      category: "personal",
      priority: 2,
      due: offset(-1),
      done: false,
      subtasks: [],
      createdAt: offset(-5),
    },
    {
      id: "t12",
      title: "Figma 라이브러리 정리",
      note: "",
      category: "work",
      priority: 3,
      due: offset(-3),
      done: false,
      subtasks: [],
      createdAt: offset(-10),
    },
    {
      id: "t13",
      title: "주간 회고 작성",
      note: "이번 주 잘한 것 / 아쉬운 것 / 다음 주 우선순위.",
      category: "work",
      priority: 2,
      due: todayStr,
      done: false,
      subtasks: [],
      createdAt: offset(0),
    },
    {
      id: "t14",
      title: "넷플릭스 다큐 — 「프리솔로」",
      note: "",
      category: "hobby",
      priority: 4,
      due: offset(5),
      done: false,
      subtasks: [],
      createdAt: offset(-2),
    },
    { id: "t15", title: "월간 보고서 제출", note: "", category: "work", priority: 1, due: offset(-1), done: true, subtasks: [], createdAt: offset(-4) },
    { id: "t16", title: "헬스장 락커 결제 갱신", note: "", category: "fitness", priority: 3, due: offset(-2), done: true, subtasks: [], createdAt: offset(-6) },
    { id: "t17", title: "동기 모임 장소 예약", note: "", category: "personal", priority: 2, due: offset(-3), done: true, subtasks: [], createdAt: offset(-5) },
    { id: "t18", title: "iPad 메모 정리", note: "", category: "personal", priority: 4, due: offset(-2), done: true, subtasks: [], createdAt: offset(-3) },
    { id: "t19", title: "「2026 트렌드」 책 1장", note: "", category: "study", priority: 3, due: offset(-4), done: true, subtasks: [], createdAt: offset(-8) },
    { id: "t20", title: "사이드 프로젝트 리포 정리", note: "", category: "study", priority: 3, due: offset(-5), done: true, subtasks: [], createdAt: offset(-9) },
  ];
}

export function categoryById(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[1];
}
