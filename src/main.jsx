import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Eye,
  FileText,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import './styles.css';

const initialCharacters = [
  {
    id: 'char-lin',
    name: '林澈',
    bio: '沉默的侦探，习惯把答案藏在问题里。',
    color: '#4f7fd9',
  },
  {
    id: 'char-qiao',
    name: '乔安',
    bio: '剧场经理，掌握每个人的入场时间。',
    color: '#d85f7d',
  },
  {
    id: 'char-mu',
    name: '穆白',
    bio: '来访作家，手稿里有一页被撕掉。',
    color: '#4da58a',
  },
];

const initialTimeline = [
  { id: 'time-prologue', label: '序幕' },
  { id: 'time-night-one', label: '第一晚' },
  { id: 'time-midnight', label: '午夜' },
  { id: 'time-morning', label: '清晨' },
  { id: 'time-finale', label: '终局' },
];
const initialScenes = [
  { id: 'scene-hall', label: '旧剧院大厅' },
  { id: 'scene-dressing-room', label: '化妆间' },
  { id: 'scene-clock-corridor', label: '钟楼走廊' },
  { id: 'scene-archive', label: '地下档案室' },
];
const avatarColors = ['#4f7fd9', '#d85f7d', '#4da58a', '#8b6fd8', '#df8a4b', '#4aa3b5'];

function makeCellId(sceneId, timeId) {
  return `${sceneId}::${timeId}`;
}

function App() {
  const [view, setView] = useState('cover');
  const [pendingWorkspace, setPendingWorkspace] = useState('demo');
  const [characters, setCharacters] = useState(initialCharacters);
  const [form, setForm] = useState({ name: '', bio: '', color: avatarColors[0] });
  const [timeline, setTimeline] = useState(initialTimeline);
  const [scenes, setScenes] = useState(initialScenes);
  const [cellCharacters, setCellCharacters] = useState({
    [makeCellId('scene-hall', 'time-prologue')]: ['char-lin'],
    [makeCellId('scene-dressing-room', 'time-night-one')]: ['char-qiao', 'char-mu'],
  });
  const [summaries, setSummaries] = useState({
    [makeCellId('scene-dressing-room', 'time-night-one')]: '乔安在化妆镜前发现了被烧焦的票根。',
  });
  const [activeCell, setActiveCell] = useState(makeCellId('scene-dressing-room', 'time-night-one'));
  const [focusedCharacterId, setFocusedCharacterId] = useState(null);
  const [characterMenu, setCharacterMenu] = useState(null);
  const [profileCharacterId, setProfileCharacterId] = useState(null);
  const [profileDraft, setProfileDraft] = useState({ name: '', bio: '', color: avatarColors[0] });
  const [cellMenu, setCellMenu] = useState(null);
  const [axisFocus, setAxisFocus] = useState(null);
  const [editingAxis, setEditingAxis] = useState(null);
  const [conflictReport, setConflictReport] = useState(null);
  const [routePoints, setRoutePoints] = useState([]);
  const boardRef = useRef(null);
  const boardScrollRef = useRef(null);
  const summaryRef = useRef(null);
  const avatarInputRefs = useRef({});

  const characterMap = useMemo(
    () => new Map(characters.map((character) => [character.id, character])),
    [characters],
  );

  const activeSummary = summaries[activeCell] ?? '';
  const focusedCharacter = focusedCharacterId ? characterMap.get(focusedCharacterId) : null;
  const profileCharacter = profileCharacterId ? characterMap.get(profileCharacterId) : null;
  const routeLinePoints = routePoints.map((point) => `${point.x},${point.y}`).join(' ');
  const conflictCount = conflictReport?.conflicts.length ?? 0;

  function resetWorkspace(nextCharacters, nextTimeline, nextScenes, nextCellCharacters, nextSummaries, nextActiveCell) {
    setCharacters(nextCharacters);
    setTimeline(nextTimeline);
    setScenes(nextScenes);
    setCellCharacters(nextCellCharacters);
    setSummaries(nextSummaries);
    setActiveCell(nextActiveCell);
    setFocusedCharacterId(null);
    setCharacterMenu(null);
    setProfileCharacterId(null);
    setCellMenu(null);
    setAxisFocus(null);
    setEditingAxis(null);
    setConflictReport(null);
    setForm({ name: '', bio: '', color: avatarColors[0] });
    setView('moduleSelect');
  }

  function startNewCreation() {
    setPendingWorkspace('blank');
    resetWorkspace([], [], [], {}, {}, '');
  }

  function openDemoCreation() {
    setPendingWorkspace('demo');
    resetWorkspace(
      initialCharacters,
      initialTimeline,
      initialScenes,
      {
        [makeCellId('scene-hall', 'time-prologue')]: ['char-lin'],
        [makeCellId('scene-dressing-room', 'time-night-one')]: ['char-qiao', 'char-mu'],
      },
      {
        [makeCellId('scene-dressing-room', 'time-night-one')]: '乔安在化妆镜前发现了被烧焦的票根。',
      },
      makeCellId('scene-dressing-room', 'time-night-one'),
    );
  }

  function enterWorkspace() {
    setView('workspace');
  }

  useLayoutEffect(() => {
    function updateRoutePoints() {
      if (!focusedCharacterId || !boardRef.current) {
        setRoutePoints([]);
        return;
      }

      const boardRect = boardRef.current.getBoundingClientRect();
      const avatars = Array.from(
        boardRef.current.querySelectorAll(`[data-route-avatar="${focusedCharacterId}"]`),
      );

      const points = avatars
        .map((avatar) => {
          const rect = avatar.getBoundingClientRect();
          return {
            x: rect.left + rect.width / 2 - boardRect.left,
            y: rect.top + rect.height / 2 - boardRect.top,
            timeIndex: Number(avatar.dataset.timeIndex),
            sceneIndex: Number(avatar.dataset.sceneIndex),
          };
        })
        .sort((a, b) => a.timeIndex - b.timeIndex || a.sceneIndex - b.sceneIndex);

      setRoutePoints(points);
    }

    const frameId = requestAnimationFrame(updateRoutePoints);
    const scrollContainer = boardScrollRef.current;

    window.addEventListener('resize', updateRoutePoints);
    scrollContainer?.addEventListener('scroll', updateRoutePoints);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', updateRoutePoints);
      scrollContainer?.removeEventListener('scroll', updateRoutePoints);
    };
  }, [cellCharacters, focusedCharacterId, scenes, timeline]);

  function makeAxisItem(label, prefix) {
    return {
      id: `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label,
    };
  }

  function addCharacter(event) {
    event.preventDefault();
    const name = form.name.trim();
    if (!name) return;

    const nextCharacter = {
      id: `char-${Date.now()}`,
      name,
      bio: form.bio.trim() || '尚未填写简介。',
      color: form.color,
      avatarUrl: '',
    };

    setCharacters((current) => [nextCharacter, ...current]);
    setForm({ name: '', bio: '', color: form.color });
  }

  function updateCharacterAvatar(characterId, file) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setCharacters((current) =>
        current.map((character) =>
          character.id === characterId ? { ...character, avatarUrl: reader.result } : character,
        ),
      );
    };
    reader.readAsDataURL(file);
  }

  function openAvatarPicker(characterId) {
    avatarInputRefs.current[characterId]?.click();
    setCharacterMenu(null);
  }

  function openCharacterProfile(character) {
    setProfileCharacterId(character.id);
    setProfileDraft({
      name: character.name,
      bio: character.bio,
      color: character.color,
    });
    setCharacterMenu(null);
    setCellMenu(null);
  }

  function saveCharacterProfile() {
    if (!profileCharacterId) return;
    const name = profileDraft.name.trim();
    if (!name) return;

    setCharacters((current) =>
      current.map((character) =>
        character.id === profileCharacterId
          ? {
              ...character,
              name,
              bio: profileDraft.bio.trim() || '尚未填写简介。',
              color: profileDraft.color,
            }
          : character,
      ),
    );
    setProfileCharacterId(null);
  }

  function addTime() {
    const nextTime = makeAxisItem(`时间 ${timeline.length + 1}`, 'time');
    setTimeline((current) => [...current, nextTime]);
    setActiveCell(scenes[0] ? makeCellId(scenes[0].id, nextTime.id) : '');
  }

  function addScene() {
    const nextScene = makeAxisItem(`场景 ${scenes.length + 1}`, 'scene');
    setScenes((current) => [...current, nextScene]);
    setActiveCell(timeline[0] ? makeCellId(nextScene.id, timeline[0].id) : '');
  }

  function removeTime(timeId) {
    if (timeline.length <= 1) return;
    const nextTimeline = timeline.filter((time) => time.id !== timeId);
    setTimeline(nextTimeline);
    removeCells((cellId) => cellId.endsWith(`::${timeId}`));
    if (activeCell.endsWith(`::${timeId}`)) {
      setActiveCell(makeCellId(scenes[0].id, nextTimeline[0].id));
    }
  }

  function removeScene(sceneId) {
    if (scenes.length <= 1) return;
    const nextScenes = scenes.filter((scene) => scene.id !== sceneId);
    setScenes(nextScenes);
    removeCells((cellId) => cellId.startsWith(`${sceneId}::`));
    if (activeCell.startsWith(`${sceneId}::`)) {
      setActiveCell(makeCellId(nextScenes[0].id, timeline[0].id));
    }
  }

  function removeCells(shouldRemove) {
    setCellCharacters((current) => {
      const next = {};
      Object.entries(current).forEach(([cellId, characterIds]) => {
        if (!shouldRemove(cellId)) {
          next[cellId] = characterIds;
        }
      });
      return next;
    });
    setSummaries((current) => {
      const next = {};
      Object.entries(current).forEach(([cellId, summary]) => {
        if (!shouldRemove(cellId)) {
          next[cellId] = summary;
        }
      });
      return next;
    });
  }

  function focusTime(timeId) {
    setFocusedCharacterId(null);
    setAxisFocus({ type: 'time', id: timeId });
    setCharacterMenu(null);
    setCellMenu(null);
  }

  function focusScene(sceneId) {
    setFocusedCharacterId(null);
    setAxisFocus({ type: 'scene', id: sceneId });
    setCharacterMenu(null);
    setCellMenu(null);
  }

  function clearAxisFocus() {
    setAxisFocus(null);
  }

  function startEditingAxis(type, item) {
    setEditingAxis({ type, id: item.id, label: item.label });
  }

  function saveEditingAxis() {
    if (!editingAxis) return;
    const label = editingAxis.label.trim();
    if (!label) {
      setEditingAxis(null);
      return;
    }

    if (editingAxis.type === 'time') {
      setTimeline((current) =>
        current.map((time) => (time.id === editingAxis.id ? { ...time, label } : time)),
      );
    } else {
      setScenes((current) =>
        current.map((scene) => (scene.id === editingAxis.id ? { ...scene, label } : scene)),
      );
    }
    setEditingAxis(null);
  }

  function openCharacterMenu(event, characterId) {
    event.preventDefault();
    event.stopPropagation();
    setCellMenu(null);
    setCharacterMenu({
      characterId,
      x: event.clientX,
      y: event.clientY,
    });
  }

  function showCharacterRoute(characterId) {
    setFocusedCharacterId(characterId);
    setAxisFocus(null);
    setCharacterMenu(null);
  }

  function exitCharacterRoute() {
    setFocusedCharacterId(null);
    setCharacterMenu(null);
  }

  function handleMainClick(event) {
    setCharacterMenu(null);
    setCellMenu(null);
    if (!focusedCharacterId) return;

    const target = event.target;
    if (target.closest('[data-route-node="true"]') || target.closest('[data-route-panel="true"]')) {
      return;
    }

    exitCharacterRoute();
  }

  function openCellMenu(event, cellId) {
    event.preventDefault();
    event.stopPropagation();
    setActiveCell(cellId);
    setCharacterMenu(null);
    setCellMenu({
      cellId,
      x: event.clientX,
      y: event.clientY,
    });
  }

  function addCharacterToCell(cellId, characterId) {
    setCellCharacters((current) => {
      const existing = current[cellId] ?? [];
      if (existing.includes(characterId)) return current;
      return {
        ...current,
        [cellId]: [...existing, characterId],
      };
    });
    setActiveCell(cellId);
    setCellMenu(null);
  }

  function editCellSummary(cellId) {
    setActiveCell(cellId);
    setCellMenu(null);
    requestAnimationFrame(() => summaryRef.current?.focus());
  }

  function detectConflicts() {
    const appearances = new Map();

    Object.entries(cellCharacters).forEach(([cellId, characterIds]) => {
      const [sceneId, timeId] = cellId.split('::');
      const scene = scenes.find((item) => item.id === sceneId);
      const time = timeline.find((item) => item.id === timeId);
      if (!scene || !time) return;

      characterIds.forEach((characterId) => {
        const key = `${characterId}::${timeId}`;
        const current = appearances.get(key) ?? {
          characterId,
          characterName: characterMap.get(characterId)?.name ?? '未知角色',
          timeId,
          timeLabel: time.label,
          scenes: [],
        };
        current.scenes.push({ id: sceneId, label: scene.label, cellId });
        appearances.set(key, current);
      });
    });

    const conflicts = Array.from(appearances.values())
      .filter((item) => new Set(item.scenes.map((scene) => scene.id)).size > 1)
      .map((item) => ({
        ...item,
        scenes: Array.from(new Map(item.scenes.map((scene) => [scene.id, scene])).values()),
      }));

    setConflictReport({
      checkedAt: Date.now(),
      conflicts,
    });
  }

  function inspectConflict(conflict) {
    setFocusedCharacterId(conflict.characterId);
    setAxisFocus({ type: 'time', id: conflict.timeId });
    setActiveCell(conflict.scenes[0]?.cellId ?? activeCell);
    setConflictReport(null);
  }

  function handleDrop(event, cellId) {
    event.preventDefault();
    const characterId = event.dataTransfer.getData('text/plain');
    const sourceCellId = event.dataTransfer.getData('application/x-source-cell');
    if (!characterMap.has(characterId)) return;

    setCellCharacters((current) => {
      const existing = current[cellId] ?? [];
      const next = { ...current };

      if (sourceCellId && sourceCellId !== cellId) {
        next[sourceCellId] = (next[sourceCellId] ?? []).filter((id) => id !== characterId);
        if (next[sourceCellId].length === 0) {
          delete next[sourceCellId];
        }
      }

      if (existing.includes(characterId)) return next;
      return {
        ...next,
        [cellId]: [...(next[cellId] ?? []), characterId],
      };
    });
    setActiveCell(cellId);
  }

  function handleLibraryDrop(event) {
    event.preventDefault();
    const characterId = event.dataTransfer.getData('text/plain');
    const sourceCellId = event.dataTransfer.getData('application/x-source-cell');
    if (!sourceCellId || !characterMap.has(characterId)) return;

    setCellCharacters((current) => {
      const nextCharacters = (current[sourceCellId] ?? []).filter((id) => id !== characterId);
      const next = { ...current };
      if (nextCharacters.length > 0) {
        next[sourceCellId] = nextCharacters;
      } else {
        delete next[sourceCellId];
      }
      return next;
    });
  }

  function clearCell(cellId) {
    setCellCharacters((current) => {
      const next = { ...current };
      delete next[cellId];
      return next;
    });
    setSummaries((current) => {
      const next = { ...current };
      delete next[cellId];
      return next;
    });
    setActiveCell(cellId);
  }

  function updateSummary(value) {
    setSummaries((current) => ({
      ...current,
      [activeCell]: value,
    }));
  }

  if (view === 'cover') {
    return (
      <main className="min-h-screen bg-white text-stone-950">
        <section className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
          <div className="mb-12 max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-black px-3 py-1 text-xs font-semibold">
              <Sparkles size={14} />
              Narrative Workspace
            </div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-stone-500">PlotWeave AI</p>
            <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">织境 AI</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-stone-500">
              把角色、时间、地点和事件放进同一个清晰的创作空间，让复杂剧情的结构一眼可见。
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <button
              type="button"
              className="group min-h-56 rounded-lg border border-black bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              onClick={startNewCreation}
            >
              <div className="mb-8 grid size-11 place-items-center rounded-full border border-black transition group-hover:bg-black group-hover:text-white">
                <Plus size={20} />
              </div>
              <h2 className="text-2xl font-semibold">开始新的创作</h2>
              <p className="mt-3 text-sm leading-6 text-stone-500">
                进入空白角色库和剧情总览板，从第一个角色、时间点和场景开始搭建。
              </p>
            </button>

            <button
              type="button"
              className="group min-h-56 rounded-lg border border-black bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              onClick={openDemoCreation}
            >
              <div className="mb-8 grid size-11 place-items-center rounded-full border border-black transition group-hover:bg-black group-hover:text-white">
                <BookOpen size={20} />
              </div>
              <h2 className="text-2xl font-semibold">进入已有创作</h2>
              <p className="mt-3 text-sm leading-6 text-stone-500">
                打开示例项目，继续查看已有角色、场景、事件摘要、动线与冲突检测。
              </p>
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (view === 'moduleSelect') {
    return (
      <main className="min-h-screen bg-white text-stone-950">
        <section className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 py-16">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <button
                type="button"
                className="mb-5 inline-flex items-center gap-2 rounded-full border border-black px-3 py-1 text-xs font-semibold transition hover:bg-black hover:text-white"
                onClick={() => setView('cover')}
              >
                <ArrowLeft size={14} />
                返回上一级
              </button>
              <h1 className="text-4xl font-semibold tracking-tight">选择创作管理方向</h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-stone-500">
                当前项目：{pendingWorkspace === 'blank' ? '新的空白创作' : '已有示例创作'}。先从剧情核心开始，之后可以扩展到角色关系和背景设定。
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <button
              type="button"
              className="group min-h-72 rounded-lg border-2 border-black bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              onClick={enterWorkspace}
            >
              <div className="mb-10 grid size-12 place-items-center rounded-full border border-black transition group-hover:bg-black group-hover:text-white">
                <BookOpen size={21} />
              </div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">已开放</p>
              <h2 className="text-2xl font-semibold">剧情核心总览</h2>
              <p className="mt-4 text-sm leading-6 text-stone-500">
                管理角色在时间、地点和事件中的分布，查看动线，检测同一时间多地点冲突。
              </p>
            </button>

            <article className="min-h-72 rounded-lg border border-black/25 bg-white p-6 text-left opacity-55">
              <div className="mb-10 grid size-12 place-items-center rounded-full border border-black/40">
                <Users size={21} />
              </div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">未开放</p>
              <h2 className="text-2xl font-semibold">角色关系</h2>
              <p className="mt-4 text-sm leading-6 text-stone-500">
                未来用于整理阵营、亲密度、矛盾关系、信息差和人物关系变化。
              </p>
            </article>

            <article className="min-h-72 rounded-lg border border-black/25 bg-white p-6 text-left opacity-55">
              <div className="mb-10 grid size-12 place-items-center rounded-full border border-black/40">
                <MapPin size={21} />
              </div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">未开放</p>
              <h2 className="text-2xl font-semibold">背景设定</h2>
              <p className="mt-4 text-sm leading-6 text-stone-500">
                未来用于整理世界观、历史背景、地点规则、组织结构和关键设定。
              </p>
            </article>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f1ea] text-stone-950" onClick={handleMainClick}>
      <div className="flex min-h-screen flex-col lg:flex-row">
        <aside
          className="border-b-4 border-black bg-white p-5 lg:w-[340px] lg:border-b-0 lg:border-r-4"
          onDragOver={(event) => {
            if (Array.from(event.dataTransfer.types).includes('application/x-source-cell')) {
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
            }
          }}
          onDrop={handleLibraryDrop}
        >
          <div className="mb-7 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-stone-500">Narrative Board</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight">角色库</h1>
            </div>
            <div className="grid size-11 place-items-center rounded-full border border-black bg-white text-black">
              <BookOpen size={21} />
            </div>
          </div>

          <form onSubmit={addCharacter} className="rounded-lg border-2 border-black bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Plus size={17} />
              <h2 className="text-sm font-semibold">新增角色</h2>
            </div>

            <label className="block text-xs font-medium text-stone-500" htmlFor="character-name">
              角色名
            </label>
            <input
              id="character-name"
              className="mt-2 w-full rounded-md border border-black bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-black/10"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="例如：沈望"
            />

            <label className="mt-4 block text-xs font-medium text-stone-500" htmlFor="character-bio">
              简介
            </label>
            <textarea
              id="character-bio"
              className="mt-2 min-h-20 w-full resize-none rounded-md border border-black bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-black/10"
              value={form.bio}
              onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
              placeholder="一句身份、动机或秘密"
            />

            <div className="mt-4">
              <p className="text-xs font-medium text-stone-500">头像颜色</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {avatarColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`选择颜色 ${color}`}
                    className={`size-7 rounded-full border-2 transition ${
                      form.color === color ? 'border-stone-950' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setForm((current) => ({ ...current, color }))}
                  />
                ))}
                <label className="relative flex h-8 cursor-pointer items-center gap-2 rounded-full border border-stone-300 bg-white px-3 text-xs font-medium text-stone-600 shadow-sm transition hover:border-stone-500">
                  <span className="size-4 rounded-full" style={{ backgroundColor: form.color }} />
                  自定义
                  <input
                    type="color"
                    className="absolute inset-0 cursor-pointer opacity-0"
                    value={form.color}
                    aria-label="自定义头像颜色"
                    onChange={(event) => setForm((current) => ({ ...current, color: event.target.value }))}
                  />
                </label>
              </div>
            </div>

            <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-md border border-black bg-black px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white hover:text-black">
              <Plus size={16} />
              添加到角色库
            </button>
          </form>

          <section className="mt-7">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Users size={17} />
              角色库
            </div>
            <div className="grid gap-3">
              {characters.map((character) => (
                <article
                  key={character.id}
                  draggable
                  onDoubleClick={() => openCharacterProfile(character)}
                  onContextMenu={(event) => openCharacterMenu(event, character.id)}
                  onDragStart={(event) => {
                    event.dataTransfer.setData('text/plain', character.id);
                    event.dataTransfer.effectAllowed = 'copy';
                  }}
                    className={`group flex cursor-grab items-center gap-3 rounded-lg border-2 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md active:cursor-grabbing ${
                    focusedCharacterId && focusedCharacterId !== character.id
                      ? 'border-black/20 opacity-35 grayscale'
                    : focusedCharacterId === character.id
                        ? 'border-black'
                        : 'border-black hover:bg-stone-50'
                  }`}
                >
                  <Avatar character={character} size="large" highlighted={focusedCharacterId === character.id} />
                  <input
                    ref={(input) => {
                      avatarInputRefs.current[character.id] = input;
                    }}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => updateCharacterAvatar(character.id, event.target.files?.[0])}
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold">{character.name}</h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-stone-500">{character.bio}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col bg-white">
          <header className="border-b border-black bg-white px-5 py-4">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <button
                  type="button"
                  className="mb-4 inline-flex items-center gap-2 rounded-full border border-black px-3 py-1 text-xs font-semibold transition hover:bg-black hover:text-white"
                  onClick={() => {
                    setCharacterMenu(null);
                    setCellMenu(null);
                    setFocusedCharacterId(null);
                    setAxisFocus(null);
                    setView('moduleSelect');
                  }}
                >
                  <ArrowLeft size={14} />
                  返回上一级
                </button>
                <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-medium text-stone-500 ring-1 ring-black/15">
                  <Sparkles size={14} />
                  纯前端 MVP
                </div>
                <h2 className="text-2xl font-semibold tracking-tight">剧情总览板</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-500">
                  将角色拖入时间与场景交汇处，点击任意节点记录这一刻发生的事件。
                </p>
                {focusedCharacter && (
                  <div
                    className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-2 text-sm shadow-sm"
                    data-route-panel="true"
                  >
                    <Avatar character={focusedCharacter} size="tiny" />
                    <span className="truncate font-medium">正在查看 {focusedCharacter.name} 的动线</span>
                    <button
                      type="button"
                      className="grid size-6 place-items-center rounded-full text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
                      aria-label="退出角色动线视角"
                      onClick={exitCharacterRoute}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-black bg-white px-3 py-2 text-sm font-semibold transition hover:bg-black hover:text-white"
                  onClick={detectConflicts}
                >
                  <Wand2 size={15} />
                  冲突检测
                </button>
              </div>

              <div className="grid gap-2 rounded-lg border border-black bg-white p-3 text-sm shadow-sm sm:min-w-[360px]">
                <div className="flex items-center gap-2 font-semibold">
                  <CalendarDays size={16} />
                  当前事件摘要
                </div>
                <textarea
                  ref={summaryRef}
                  className="min-h-20 resize-none rounded-md border border-black bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-black/10"
                  value={activeSummary}
                  onChange={(event) => updateSummary(event.target.value)}
                  placeholder="点击一个格子后，在这里写下一句剧情事件。"
                />
              </div>
            </div>
          </header>

          <div ref={boardScrollRef} className="min-w-0 flex-1 overflow-auto bg-white p-5">
            <div ref={boardRef} className="relative min-w-[980px]">
              {routePoints.length > 1 && (
                <svg className="pointer-events-none absolute inset-0 z-20 size-full overflow-visible">
                  <polyline
                    className="route-line"
                    points={routeLinePoints}
                    pathLength="1"
                    fill="none"
                    stroke={focusedCharacter?.color ?? '#111827'}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeOpacity="0.72"
                  />
                  {routePoints.map((point) => (
                    <circle
                      className="route-point"
                      key={`${point.x}-${point.y}`}
                      cx={point.x}
                      cy={point.y}
                      r="5"
                      fill={focusedCharacter?.color ?? '#111827'}
                      opacity="0.9"
                    />
                  ))}
                </svg>
              )}
              <div
                className="grid gap-3"
                style={{ gridTemplateColumns: `170px repeat(${timeline.length}, minmax(150px, 1fr)) 72px` }}
              >
                <div className="sticky left-0 z-10 rounded-lg bg-white" />
                {timeline.map((time) => (
                  <div
                    key={time.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => focusTime(time.id)}
                    onDoubleClick={() => startEditingAxis('time', time)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        focusTime(time.id);
                      }
                    }}
                    className={`flex items-center justify-between gap-2 rounded-lg border border-black bg-white px-4 py-3 text-sm font-semibold shadow-sm transition focus:outline-none ${
                      axisFocus && axisFocus.type === 'time' && axisFocus.id !== time.id ? 'opacity-35' : ''
                    } ${axisFocus?.type === 'time' && axisFocus.id === time.id ? 'ring-4 ring-black/10' : ''}`}
                  >
                    {editingAxis?.type === 'time' && editingAxis.id === time.id ? (
                      <input
                        autoFocus
                        className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none"
                        value={editingAxis.label}
                        onClick={(event) => event.stopPropagation()}
                        onChange={(event) => setEditingAxis((current) => ({ ...current, label: event.target.value }))}
                        onBlur={saveEditingAxis}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') saveEditingAxis();
                          if (event.key === 'Escape') setEditingAxis(null);
                        }}
                      />
                    ) : (
                      <span className="min-w-0 truncate">{time.label}</span>
                    )}
                    <button
                      type="button"
                      className="grid size-6 shrink-0 place-items-center rounded-full text-stone-400 transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                      aria-label={`删除时间点 ${time.label}`}
                      disabled={timeline.length <= 1}
                      onClick={(event) => {
                        event.stopPropagation();
                        removeTime(time.id);
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
                <div className="flex min-h-12 items-center justify-center bg-white px-2">
                  <button
                    type="button"
                    className="grid size-8 place-items-center rounded-full border border-black bg-white transition hover:bg-black hover:text-white"
                    aria-label="新增时间点"
                    onClick={addTime}
                  >
                    <Plus size={17} />
                  </button>
                </div>

                {scenes.map((scene, sceneIndex) => (
                  <React.Fragment key={scene.id}>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => focusScene(scene.id)}
                      onDoubleClick={() => startEditingAxis('scene', scene)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          focusScene(scene.id);
                        }
                      }}
                      className={`sticky left-0 z-10 flex items-center justify-between gap-2 rounded-lg border border-black bg-white px-4 py-3 text-sm font-semibold shadow-sm transition focus:outline-none ${
                        axisFocus && axisFocus.type === 'scene' && axisFocus.id !== scene.id ? 'opacity-35' : ''
                      } ${axisFocus?.type === 'scene' && axisFocus.id === scene.id ? 'ring-4 ring-black/10' : ''}`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <MapPin className="shrink-0" size={16} />
                        {editingAxis?.type === 'scene' && editingAxis.id === scene.id ? (
                          <input
                            autoFocus
                            className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none"
                            value={editingAxis.label}
                            onClick={(event) => event.stopPropagation()}
                            onChange={(event) => setEditingAxis((current) => ({ ...current, label: event.target.value }))}
                            onBlur={saveEditingAxis}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') saveEditingAxis();
                              if (event.key === 'Escape') setEditingAxis(null);
                            }}
                          />
                        ) : (
                          <span className="truncate">{scene.label}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="grid size-6 shrink-0 place-items-center rounded-full text-stone-400 transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label={`删除场景 ${scene.label}`}
                        disabled={scenes.length <= 1}
                        onClick={(event) => {
                          event.stopPropagation();
                          removeScene(scene.id);
                        }}
                      >
                        <X size={14} />
                      </button>
                    </div>
                    {timeline.map((time, timeIndex) => {
                      const cellId = makeCellId(scene.id, time.id);
                      const assigned = (cellCharacters[cellId] ?? [])
                        .map((id) => characterMap.get(id))
                        .filter(Boolean);
                      const isActive = activeCell === cellId;
                      const hasSummary = Boolean((summaries[cellId] ?? '').trim());
                      const hasFocusedCharacter = focusedCharacterId
                        ? assigned.some((character) => character.id === focusedCharacterId)
                        : false;
                      const visibleCharacters =
                        focusedCharacterId && hasFocusedCharacter && focusedCharacter
                          ? [
                              focusedCharacter,
                              ...assigned.filter((character) => character.id !== focusedCharacterId),
                            ]
                          : assigned;
                      const cellFocusClass = focusedCharacterId
                        ? hasFocusedCharacter
                          ? 'border-black bg-white'
                          : 'border-black/20 bg-white opacity-35 grayscale'
                        : axisFocus
                          ? (axisFocus.type === 'time' && axisFocus.id === time.id) ||
                            (axisFocus.type === 'scene' && axisFocus.id === scene.id)
                            ? 'border-black bg-white ring-4 ring-black/10'
                            : 'border-black/20 bg-white opacity-35'
                        : isActive
                          ? 'border-black bg-white ring-4 ring-black/10'
                          : 'border-black bg-white hover:shadow-md';

                      return (
                        <div
                          key={cellId}
                          role="button"
                          tabIndex={0}
                          title="右键打开格子菜单"
                          onClick={() => {
                            setActiveCell(cellId);
                            clearAxisFocus();
                          }}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              setActiveCell(cellId);
                              clearAxisFocus();
                            }
                          }}
                          onContextMenu={(event) => openCellMenu(event, cellId)}
                          onDragOver={(event) => event.preventDefault()}
                          onDrop={(event) => handleDrop(event, cellId)}
                          className={`min-h-36 rounded-lg border p-3 text-left shadow-sm transition focus:outline-none ${cellFocusClass}`}
                        >
                          <div className="mb-3 flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-stone-400">{time.label}</span>
                            <div className="flex items-center gap-2">
                              {hasSummary && <span className="size-2 rounded-full bg-amber-500" />}
                              {(assigned.length > 0 || hasSummary) && (
                                <Trash2 className="text-stone-400" size={14} aria-hidden="true" />
                              )}
                            </div>
                          </div>

                          <div
                            className={`flex flex-wrap ${
                              focusedCharacterId && hasFocusedCharacter ? 'items-center gap-1.5' : 'gap-2'
                            }`}
                          >
                            {visibleCharacters.map((character) => {
                              const isFocusedRouteCharacter = focusedCharacterId === character.id;
                              const isRouteCompanion = Boolean(focusedCharacterId && hasFocusedCharacter && !isFocusedRouteCharacter);

                              return (
                              <div
                                key={character.id}
                                draggable
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setActiveCell(cellId);
                                }}
                                onDoubleClick={(event) => {
                                  event.stopPropagation();
                                  showCharacterRoute(character.id);
                                }}
                                onContextMenu={(event) => openCharacterMenu(event, character.id)}
                                onDragStart={(event) => {
                                  event.stopPropagation();
                                  event.dataTransfer.setData('text/plain', character.id);
                                  event.dataTransfer.setData('application/x-source-cell', cellId);
                                  event.dataTransfer.effectAllowed = 'move';
                                }}
                                data-route-node={isFocusedRouteCharacter || isRouteCompanion ? 'true' : undefined}
                                className={`flex max-w-full items-center gap-2 rounded-full bg-stone-100 py-1 pl-1 pr-2 transition ${
                                  focusedCharacterId && !hasFocusedCharacter
                                    ? 'opacity-35 grayscale'
                                    : isFocusedRouteCharacter
                                      ? 'relative z-30 bg-white pr-3 shadow-sm ring-1 ring-black'
                                      : isRouteCompanion
                                        ? 'relative z-30 bg-white pr-1.5 shadow-sm ring-1 ring-black/15'
                                        : focusedCharacterId && focusedCharacterId !== character.id
                                          ? 'opacity-35 grayscale'
                                      : ''
                                }`}
                                title={isRouteCompanion ? `同行角色：${character.name}` : '拖回角色库即可移除'}
                              >
                                <span
                                  data-route-avatar={isFocusedRouteCharacter ? character.id : undefined}
                                  data-time-index={isFocusedRouteCharacter ? timeIndex : undefined}
                                  data-scene-index={isFocusedRouteCharacter ? sceneIndex : undefined}
                                >
                                  <Avatar
                                    character={character}
                                    size={isFocusedRouteCharacter ? 'route' : 'small'}
                                    highlighted={isFocusedRouteCharacter}
                                  />
                                </span>
                                {!isRouteCompanion && (
                                  <span className="truncate text-xs font-medium">{character.name}</span>
                                )}
                              </div>
                              );
                            })}
                          </div>

                          {assigned.length === 0 && (
                            <div className="mt-5 rounded-md border border-dashed border-stone-200 px-3 py-4 text-center text-xs text-stone-400">
                              拖入角色
                            </div>
                          )}

                          {hasSummary && (
                            <p className="mt-3 line-clamp-2 text-xs leading-5 text-stone-500">{summaries[cellId]}</p>
                          )}
                        </div>
                      );
                    })}
                    <div className="min-h-36 bg-white" />
                  </React.Fragment>
                ))}
                <div className="sticky left-0 z-10 flex min-h-12 items-center justify-center bg-white px-3">
                  <button
                    type="button"
                    className="grid size-8 place-items-center rounded-full border border-black bg-white transition hover:bg-black hover:text-white"
                    aria-label="新增场景"
                    onClick={addScene}
                  >
                    <Plus size={17} />
                  </button>
                </div>
                {timeline.map((time) => (
                  <div key={`scene-add-spacer-${time.id}`} className="min-h-12 rounded-lg bg-white" />
                ))}
                <div className="min-h-12 rounded-lg bg-white" />
              </div>
            </div>
          </div>
        </section>
      </div>
      {characterMenu && (
        <div
          className="fixed z-50 w-48 overflow-hidden rounded-lg border border-stone-200 bg-white p-1 text-sm shadow-xl"
          style={{ left: characterMenu.x, top: characterMenu.y }}
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left transition hover:bg-stone-100"
            onClick={() => showCharacterRoute(characterMenu.characterId)}
          >
            <Eye size={15} />
            仅看该角色动线
          </button>
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left transition hover:bg-stone-100"
            onClick={() => openAvatarPicker(characterMenu.characterId)}
          >
            <Plus size={15} />
            添加头像
          </button>
          {focusedCharacterId && (
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
              onClick={exitCharacterRoute}
            >
              <X size={15} />
              退出动线视角
            </button>
          )}
        </div>
      )}
      {cellMenu && (
        <div
          className="fixed z-50 w-56 overflow-hidden rounded-lg border border-black bg-white p-1 text-sm shadow-xl"
          style={{ left: cellMenu.x, top: cellMenu.y }}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-stone-400">添加角色</div>
          {characters.map((character) => {
            const exists = (cellCharacters[cellMenu.cellId] ?? []).includes(character.id);
            return (
              <button
                key={character.id}
                type="button"
                disabled={exists}
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-35"
                onClick={() => addCharacterToCell(cellMenu.cellId, character.id)}
              >
                <Avatar character={character} size="tiny" />
                <span className="truncate">{character.name}</span>
              </button>
            );
          })}
          <div className="my-1 h-px bg-stone-200" />
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left transition hover:bg-stone-100"
            onClick={() => editCellSummary(cellMenu.cellId)}
          >
            <FileText size={15} />
            添加 / 编辑事件
          </button>
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-stone-500 transition hover:bg-stone-100 hover:text-stone-950"
            onClick={() => {
              clearCell(cellMenu.cellId);
              setCellMenu(null);
            }}
          >
            <Trash2 size={15} />
            清空格子
          </button>
        </div>
      )}
      {conflictReport && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/20 p-6"
          onClick={() => setConflictReport(null)}
        >
          <section
            className="w-full max-w-xl rounded-lg border border-black bg-white p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-black px-3 py-1 text-xs font-semibold">
                  {conflictCount > 0 ? <Wand2 size={14} /> : <CheckCircle2 size={14} />}
                  冲突检测
                </div>
                <h3 className="text-xl font-semibold">
                  {conflictCount > 0 ? `发现 ${conflictCount} 处可能冲突` : '未发现明显冲突'}
                </h3>
                <p className="mt-2 text-sm leading-6 text-stone-500">
                  检测规则：同一角色在同一时间点出现在多个地点时，标记为可能的物理动线冲突。
                </p>
              </div>
              <button
                type="button"
                className="grid size-8 shrink-0 place-items-center rounded-full transition hover:bg-stone-100"
                aria-label="关闭冲突检测结果"
                onClick={() => setConflictReport(null)}
              >
                <X size={16} />
              </button>
            </div>

            {conflictCount > 0 ? (
              <div className="mt-5 grid gap-3">
                {conflictReport.conflicts.map((conflict) => (
                  <article key={`${conflict.characterId}-${conflict.timeId}`} className="rounded-lg border border-black p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="font-semibold">
                          {conflict.characterName} 在「{conflict.timeLabel}」可能同时出现
                        </p>
                        <p className="mt-2 text-sm leading-6 text-stone-500">
                          地点：{conflict.scenes.map((scene) => scene.label).join('、')}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="shrink-0 rounded-full border border-black px-3 py-1.5 text-sm font-semibold transition hover:bg-black hover:text-white"
                        onClick={() => inspectConflict(conflict)}
                      >
                        去查看
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-lg border border-black p-4 text-sm leading-6">
                当前没有发现“同一角色、同一时间、多个地点”的情况。
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-full border border-black px-4 py-2 text-sm font-semibold transition hover:bg-black hover:text-white"
                onClick={() => setConflictReport(null)}
              >
                接受当前设定
              </button>
            </div>
          </section>
        </div>
      )}
      {profileCharacter && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/20 p-6"
          onClick={() => setProfileCharacterId(null)}
        >
          <section
            className="w-full max-w-md rounded-lg border border-black bg-white p-5 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar
                  character={{ ...profileCharacter, color: profileDraft.color }}
                  size="large"
                />
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-stone-400">角色资料</p>
                  <h3 className="text-xl font-semibold">{profileCharacter.name}</h3>
                </div>
              </div>
              <button
                type="button"
                className="grid size-8 shrink-0 place-items-center rounded-full transition hover:bg-stone-100"
                aria-label="关闭角色资料"
                onClick={() => setProfileCharacterId(null)}
              >
                <X size={16} />
              </button>
            </div>

            <label className="mt-5 block text-xs font-medium text-stone-500" htmlFor="profile-name">
              角色名
            </label>
            <input
              id="profile-name"
              className="mt-2 w-full rounded-md border border-black bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-black/10"
              value={profileDraft.name}
              onChange={(event) => setProfileDraft((current) => ({ ...current, name: event.target.value }))}
            />

            <label className="mt-4 block text-xs font-medium text-stone-500" htmlFor="profile-bio">
              简介
            </label>
            <textarea
              id="profile-bio"
              className="mt-2 min-h-28 w-full resize-none rounded-md border border-black bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-black/10"
              value={profileDraft.bio}
              onChange={(event) => setProfileDraft((current) => ({ ...current, bio: event.target.value }))}
            />

            <div className="mt-4">
              <p className="text-xs font-medium text-stone-500">头像颜色</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {avatarColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`选择资料颜色 ${color}`}
                    className={`size-7 rounded-full border-2 transition ${
                      profileDraft.color === color ? 'border-stone-950' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setProfileDraft((current) => ({ ...current, color }))}
                  />
                ))}
                <label className="relative flex h-8 cursor-pointer items-center gap-2 rounded-full border border-stone-300 bg-white px-3 text-xs font-medium text-stone-600 shadow-sm transition hover:border-stone-500">
                  <span className="size-4 rounded-full" style={{ backgroundColor: profileDraft.color }} />
                  自定义
                  <input
                    type="color"
                    className="absolute inset-0 cursor-pointer opacity-0"
                    value={profileDraft.color}
                    aria-label="自定义资料颜色"
                    onChange={(event) => setProfileDraft((current) => ({ ...current, color: event.target.value }))}
                  />
                </label>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-full border border-black px-4 py-2 text-sm font-semibold transition hover:bg-stone-100"
                onClick={() => setProfileCharacterId(null)}
              >
                取消
              </button>
              <button
                type="button"
                className="rounded-full border border-black bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-800"
                onClick={saveCharacterProfile}
              >
                保存资料
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

function Avatar({ character, size, highlighted = false }) {
  const isLarge = size === 'large';
  const isTiny = size === 'tiny';
  const isRoute = size === 'route';
  const sizeClass = isLarge ? 'size-14 text-base' : isRoute ? 'size-10 text-sm' : isTiny ? 'size-6 text-xs' : 'size-7 text-xs';

  if (character.avatarUrl) {
    return (
      <img
        className={`shrink-0 rounded-full object-cover shadow-inner transition ${sizeClass} ${
          highlighted ? 'ring-4 ring-white outline outline-2 outline-stone-950 drop-shadow-md' : ''
        }`}
        src={character.avatarUrl}
        alt={character.name}
        title={character.name}
      />
    );
  }

  return (
    <div
      className={`grid shrink-0 place-items-center rounded-full font-semibold text-white shadow-inner transition ${
        sizeClass
      } ${
        highlighted ? 'ring-4 ring-white outline outline-2 outline-stone-950 drop-shadow-md' : ''
      }`}
      style={{ backgroundColor: character.color }}
      title={character.name}
    >
      {character.name.slice(0, 1)}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
