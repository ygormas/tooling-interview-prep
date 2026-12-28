import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Search,
  Star,
  AlertTriangle,
  LifeBuoy,
  Upload,
  Copy,
  Download,
  Check,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Globe,
  Edit3,
  Eye,
  CheckCircle2,
  X,
  Briefcase,
  FastForward,
  ArrowRight,
  ClipboardPaste,
  ClipboardCheck,
  FolderKanban,
  Plus,
  Trash2,
  TrendingUp,
  ThumbsUp,
  ThumbsDown,
  Clock,
  MessageSquareQuote
} from 'lucide-react';
import Modal from './Modal';
import Stage from './Stage';
import { texts, type Lang } from './i18n';
import {
  MAX_MD_CHARS,
  createEmptyDebrief,
  exceedsLimits,
  formatDebriefToMarkdown,
  parseRoadmap,
  serializeRoadmapToMarkdown,
  type Debrief,
  type ImportReport,
  type Roadmap,
  type SectionKind
} from './roadmap';
import { STORE_KEY, clearStore, loadStore, readBackup, saveStore, type Job } from './storage';
import { DEMO_SCRIPT_MD, TEMPLATE_COLETA_MD, TEMPLATE_ROTEIRO_MD } from './templates';

const DEMO_ID = 'job_demo';
const newId = () => `job_${crypto.randomUUID()}`;

export default function App() {
  const [initial] = useState(loadStore);
  const firstJob = initial.store.jobs.find(j => j.id === initial.store.activeJobId);

  // Preferências globais: Idioma & Tema (Modo Escuro padrão como na imagem de referência)
  const [lang, setLang] = useState<Lang>(initial.store.lang as Lang);
  const [darkMode, setDarkMode] = useState(initial.store.darkMode);
  const t = useMemo(() => texts(lang), [lang]);

  const [screen, setScreen] = useState<'setup' | 'dashboard' | 'history'>(initial.store.jobs.length ? 'dashboard' : 'setup');

  // Vagas salvas neste navegador
  const [jobsList, setJobsList] = useState<Job[]>(initial.store.jobs);
  const [activeJobId, setActiveJobId] = useState(initial.store.activeJobId);
  const [saveFailed, setSaveFailed] = useState(false);
  const [damaged, setDamaged] = useState(initial.damaged);
  const [backup, setBackup] = useState(readBackup);
  const [historyFilter, setHistoryFilter] = useState('all'); // 'all' | 'positive' | 'negative' | 'pending'

  // Roteiro estruturado ativo & Debriefing ativo
  const [roadmap, setRoadmap] = useState<Roadmap>(() => firstJob?.roadmap ?? parseRoadmap(DEMO_SCRIPT_MD)!.roadmap);
  const [debriefForm, setDebriefForm] = useState<Debrief>(() => firstJob?.debrief ?? createEmptyDebrief());

  // Estados do Painel Principal (Dashboard)
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [sidebarTab, setSidebarTab] = useState('all'); // 'all' | 'top5' | 'ask' | 'rescue'
  const [centerMode, setCenterMode] = useState('question'); // 'question' | 'ask' | 'rescue' | 'avoid' | 'debrief'
  const [viewLayout, setViewLayout] = useState('prompter'); // 'prompter' | 'full'
  const [searchQuery, setSearchQuery] = useState('');
  const [showCoreBanner, setShowCoreBanner] = useState(true);
  const [fontSize, setFontSize] = useState(26);
  const [autoResetTimer, setAutoResetTimer] = useState(true);

  // Cronômetro
  const [timerSec, setTimerSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Teleprompter Auto-Scroll (quando o texto ultrapassa a área visível)
  const [autoScrollActive, setAutoScrollActive] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(1); // 0.5, 1, 1.5, 2, 3
  const [scrollProgress, setScrollProgress] = useState(0);

  // Estados do Wizard de Setup / Modais
  const [previewDocModal, setPreviewDocModal] = useState<null | 'coleta' | 'roteiro'>(null);
  const [importMethod, setImportMethod] = useState('upload'); // 'upload' | 'paste'
  const [pastedMdText, setPastedMdText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editError, setEditError] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', targetSec: 60, body: '', watchOut: '', followUp: '' });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<null | { kind: 'delete'; jobId: string } | { kind: 'wipe' }>(null);
  const [importReport, setImportReport] = useState<ImportReport | null>(null);
  const [mobileList, setMobileList] = useState(false);
  const [mobileOptions, setMobileOptions] = useState(false);

  // Refs
  const searchInputRef = useRef<HTMLInputElement>(null);
  const prompterCardRef = useRef<HTMLDivElement>(null);

  // Toast helper
  const triggerToast = useCallback((message) => {
    setToastMsg(message);
    setTimeout(() => {
      setToastMsg(prev => (prev === message ? null : prev));
    }, 2800);
  }, []);

  // ==========================================================================
  // ARMAZENAMENTO LOCAL
  // ==========================================================================
  const save = (jobs: Job[], activeId: string) => {
    // Sem cópia dos dados ilegíveis, gravar por cima os apagaria. O aviso na tela pede a decisão.
    if (damaged && !damaged.backedUp) return false;
    const ok = saveStore({ jobs, activeJobId: activeId, lang, darkMode });
    setSaveFailed(!ok);
    return ok;
  };

  // Grava uma vaga e informa se deu certo, para a tela nunca dizer "salvo" sem ter salvo.
  const persistJob = (jobId: string, nextRoadmap: Roadmap, nextDebrief: Debrief) => {
    const now = Date.now();
    const old = jobsList.find(j => j.id === jobId);
    const job: Job = { id: jobId, createdAt: old?.createdAt ?? now, updatedAt: now, roadmap: nextRoadmap, debrief: nextDebrief };
    const next = old ? jobsList.map(j => (j.id === jobId ? job : j)) : [job, ...jobsList];
    setJobsList(next);
    return save(next, jobId);
  };

  // Fecha o aviso de dados ilegíveis e grava o que ficou esperando.
  const resolveDamaged = () => {
    const waiting = damaged && !damaged.backedUp;
    setDamaged(null);
    if (waiting && jobsList.length) setSaveFailed(!saveStore({ jobs: jobsList, activeJobId, lang, darkMode }));
  };

  const updateDebrief = (patch: Partial<Debrief>) => {
    const next = { ...debriefForm, ...patch, updatedAt: Date.now() };
    setDebriefForm(next);
    persistJob(activeJobId, roadmap, next);
  };

  // Só preferências e vaga ativa. O conteúdo é gravado por persistJob, por isso jobsList fica fora das dependências:
  // com ela, cada edição gravaria duas vezes.
  // oxlint-disable react/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
    if (jobsList.length) save(jobsList, activeJobId);
  }, [lang, darkMode, activeJobId]);
  // oxlint-enable react/set-state-in-effect, react-hooks/exhaustive-deps

  // Outra aba mudou os dados: acompanha, para uma aba não apagar o trabalho da outra.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORE_KEY && e.key !== null) return;
      const { store, damaged: unreadable } = loadStore();
      setBackup(readBackup());
      // O que está aberto nesta aba continua na tela.
      if (unreadable) return setDamaged(unreadable);
      const job = store.jobs.find(j => j.id === activeJobId) ?? store.jobs[0];
      setJobsList(store.jobs);
      if (job) {
        setActiveJobId(job.id);
        setRoadmap(job.roadmap);
        setDebriefForm(job.debrief);
      } else {
        setActiveJobId('');
        setScreen('setup');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [activeJobId]);

  // Selecionar uma vaga existente do histórico
  const handleSelectSavedJob = (jobRecord, openInDebrief = false) => {
    setActiveJobId(jobRecord.id);
    setRoadmap(jobRecord.roadmap);
    setDebriefForm(jobRecord.debrief);
    setCurrentQIndex(0);
    setTimerRunning(false);
    setTimerSec(0);
    setViewLayout('prompter');
    setCenterMode(openInDebrief ? 'debrief' : 'question');
    setScreen('dashboard');
  };

  const handleDuplicateJob = (jobRecord: Job) => {
    const now = Date.now();
    const copy: Job = {
      id: newId(),
      createdAt: now,
      updatedAt: now,
      roadmap: { ...jobRecord.roadmap, version: `${jobRecord.roadmap.version}-COPY` },
      debrief: createEmptyDebrief()
    };
    const next = [copy, ...jobsList];
    setJobsList(next);
    if (save(next, activeJobId)) triggerToast(t.dupToast);
  };

  const handleDeleteJob = (jobId: string) => {
    const remaining = jobsList.filter(j => j.id !== jobId);
    const nextActive = remaining.find(j => j.id === activeJobId) ?? remaining[0];
    setJobsList(remaining);
    setActiveJobId(nextActive?.id ?? '');
    if (nextActive) {
      if (nextActive.id !== activeJobId) {
        setRoadmap(nextActive.roadmap);
        setDebriefForm(nextActive.debrief);
        setCurrentQIndex(0);
      }
    } else {
      setScreen('setup');
    }
    if (save(remaining, nextActive?.id ?? '')) triggerToast(t.deletedToast);
  };

  const handleWipe = () => {
    const ok = clearStore();
    setSaveFailed(!ok);
    if (!ok) return;
    setJobsList([]);
    setActiveJobId('');
    setDamaged(null);
    setBackup(null);
    setPastedMdText('');
    setRoadmap(parseRoadmap(DEMO_SCRIPT_MD)!.roadmap);
    setDebriefForm(createEmptyDebrief());
    setScreen('setup');
    triggerToast(t.wiped);
  };

  const handleSaveDebriefing = () => {
    const next = { ...debriefForm, updatedAt: Date.now() };
    setDebriefForm(next);
    if (persistJob(activeJobId, roadmap, next)) triggerToast(t.debriefSavedToast);
  };

  // Estatísticas agregadas do Painel de Aprendizados
  const historyInsights = useMemo(() => {
    const total = jobsList.length;
    const positive = jobsList.filter(j => j.debrief?.finalResult === 'positive').length;
    const negative = jobsList.filter(j => j.debrief?.finalResult === 'negative').length;
    const pending = total - positive - negative;

    const scoredJobs = jobsList.filter(
      j =>
        j.debrief &&
        (j.debrief.howWasIt ||
          j.debrief.selfEvaluation ||
          j.debrief.doDifferently ||
          j.debrief.finalResult !== 'pending')
    );
    const avgScore =
      scoredJobs.length > 0
        ? (
            scoredJobs.reduce((acc, j) => acc + (Number(j.debrief?.selfScore) || 0), 0) /
            scoredJobs.length
          ).toFixed(1)
        : '—';

    const lessons = jobsList
      .filter(j => j.debrief?.doDifferently?.trim() || j.debrief?.feedbackDetails?.trim())
      .map(j => ({
        id: j.id,
        company: j.roadmap?.company || 'Empresa',
        role: j.roadmap?.role || 'Cargo',
        interviewer: j.roadmap?.interviewer || '',
        result: j.debrief?.finalResult || 'pending',
        doDifferently: j.debrief?.doDifferently || '',
        feedback: j.debrief?.receivedFeedback ? j.debrief?.feedbackDetails : ''
      }));

    return { total, positive, negative, pending, avgScore, lessons };
  }, [jobsList]);

  const filteredJobsHistory = useMemo(() => {
    if (historyFilter === 'all') return jobsList;
    return jobsList.filter(j => (j.debrief?.finalResult || 'pending') === historyFilter);
  }, [jobsList, historyFilter]);

  // Pergunta ativa
  const currentQuestion = useMemo(() => {
    if (!roadmap?.questions?.length) return null;
    const safeIdx = Math.min(Math.max(0, currentQIndex), roadmap.questions.length - 1);
    return roadmap.questions[safeIdx];
  }, [roadmap, currentQIndex]);

  // Filtro da barra lateral
  const filteredQuestions = useMemo(() => {
    if (!roadmap?.questions) return [];
    let list = roadmap.questions;
    if (sidebarTab === 'top5') {
      list = list.filter(q => q.top5Rank !== null).sort((a, b) => a.top5Rank! - b.top5Rank!);
    }
    const qStr = searchQuery.trim().toLowerCase();
    if (qStr) {
      list = list.filter(
        q =>
          q.title.toLowerCase().includes(qStr) ||
          q.paragraphs.some(p => p.toLowerCase().includes(qStr)) ||
          (q.watchOut && q.watchOut.toLowerCase().includes(qStr))
      );
    }
    return list;
  }, [roadmap, sidebarTab, searchQuery]);

  // Efeito do Cronômetro
  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = setInterval(() => {
      setTimerSec(prev => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  // Efeito de Auto-Scroll suave do Teleprompter
  useEffect(() => {
    if (!autoScrollActive || viewLayout !== 'prompter' || centerMode !== 'question') return undefined;
    const el = prompterCardRef.current;
    if (!el) return undefined;

    const intervalMs = 45;
    const id = setInterval(() => {
      if (!el) return;
      const maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll <= 2) return;
      if (el.scrollTop >= maxScroll - 1) {
        setAutoScrollActive(false);
        return;
      }
      el.scrollTop += 0.9 * scrollSpeed;
      setScrollProgress(Math.min(100, (el.scrollTop / maxScroll) * 100));
    }, intervalMs);

    return () => clearInterval(id);
  }, [autoScrollActive, scrollSpeed, viewLayout, centerMode]);

  // Atualiza progresso da barra de rolagem do teleprompter manualmente
  const handlePrompterScroll = () => {
    const el = prompterCardRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setScrollProgress(0);
    } else {
      setScrollProgress(Math.min(100, (el.scrollTop / maxScroll) * 100));
    }
  };

  // Trocar de questão com reset de rolagem e Auto-00:00
  const selectQuestionByIndex = useCallback(
    (newIndex: number) => {
      if (!roadmap?.questions?.length) return;
      const total = roadmap.questions.length;
      const wrapped = ((newIndex % total) + total) % total;
      setCurrentQIndex(wrapped);
      setMobileList(false);
      setCenterMode('question');
      setAutoScrollActive(false);
      setScrollProgress(0);
      if (prompterCardRef.current) {
        prompterCardRef.current.scrollTop = 0;
      }
      if (autoResetTimer) {
        setTimerSec(0);
      }
    },
    [roadmap, autoResetTimer]
  );

  // Atalhos globais de teclado: Space (Timer), R (Reset), ArrowLeft/Right (Prev/Next), / (Find)
  useEffect(() => {
    if (screen !== 'dashboard') return undefined;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+R, Cmd+F e outros atalhos do navegador continuam funcionando.
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
      const target = e.target as HTMLElement;
      if (target.closest('textarea, select, input:not([type="checkbox"])')) {
        if (e.key === 'Escape') target.blur();
        return;
      }

      if (e.code === 'Space') {
        // Em um botão ou caixa de seleção, Espaço aciona o próprio controle.
        if (target.closest('button, a, input, label')) return;
        e.preventDefault();
        setTimerRunning(prev => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        setTimerRunning(false);
        setTimerSec(0);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        selectQuestionByIndex(currentQIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        selectQuestionByIndex(currentQIndex - 1);
      } else if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [screen, currentQIndex, selectQuestionByIndex]);

  // Utilitários de Cópia e Download dos Templates .MD
  const copyTextToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      triggerToast(t.copiedToast);
    } catch {
      triggerToast(t.copyFailed);
    }
  };

  const downloadMarkdownFile = (filename, content) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadUnreadable = (raw: string) => downloadMarkdownFile('prepstudio-copia.txt', raw);

  const applyMarkdownRoadmap = (mdContent: string) => {
    if (mdContent.length > MAX_MD_CHARS) return triggerToast(t.fileSize);
    const parsed = parseRoadmap(mdContent);
    if (!parsed) return triggerToast(t.noQuestionsToast);
    if (exceedsLimits(parsed.roadmap)) return triggerToast(t.tooMany);
    const isDemo = mdContent === DEMO_SCRIPT_MD;
    const existingDemo = isDemo && jobsList.find(j => j.id === DEMO_ID);
    if (existingDemo) return handleSelectSavedJob(existingDemo);

    const jobId = isDemo ? DEMO_ID : newId();
    const freshDebrief = createEmptyDebrief();
    setActiveJobId(jobId);
    setRoadmap(parsed.roadmap);
    setDebriefForm(freshDebrief);
    setCurrentQIndex(0);
    setCenterMode('question');
    setViewLayout('prompter');
    setSidebarTab('all');
    setTimerRunning(false);
    setTimerSec(0);
    setPastedMdText('');
    setScreen('dashboard');
    if (persistJob(jobId, parsed.roadmap, freshDebrief)) {
      triggerToast(`${t.openedToast} ${parsed.roadmap.questions.length}`);
    }
    const { missing, ignored } = parsed.report;
    if (missing.length || ignored.length) setImportReport(parsed.report);
  };

  const handleFileUpload = async (file: File) => {
    if (!/\.(md|markdown|txt)$/i.test(file.name)) return triggerToast(t.fileType);
    if (file.size > MAX_MD_CHARS) return triggerToast(t.fileSize);
    try {
      applyMarkdownRoadmap(await file.text());
    } catch {
      triggerToast(t.fileRead);
    }
  };

  // Abrir Modal de Edição Rápida da Questão Atual
  const openQuickEdit = () => {
    if (!currentQuestion) return;
    setEditForm({
      title: currentQuestion.title,
      targetSec: currentQuestion.targetSec || 60,
      body: currentQuestion.paragraphs.join('\n\n'),
      watchOut: currentQuestion.watchOut || '',
      followUp: currentQuestion.followUp || ''
    });
    setEditError(false);
    setShowEditModal(true);
  };

  const saveQuickEdit = () => {
    if (!currentQuestion) return;
    // Pergunta sem resposta não volta na importação do arquivo exportado.
    if (!editForm.body.trim()) return setEditError(true);
    const updatedQuestions = roadmap.questions.map((q, idx) => {
      if (idx !== currentQIndex) return q;
      return {
        ...q,
        title: editForm.title.trim() || q.title,
        targetSec: Math.min(600, Math.max(5, Number(editForm.targetSec) || 60)),
        paragraphs: editForm.body
          .split(/\n\s*\n/)
          .map(p => p.trim())
          .filter(Boolean),
        watchOut: editForm.watchOut.trim(),
        followUp: editForm.followUp.trim()
      };
    });
    const nextRoadmap = { ...roadmap, questions: updatedQuestions };
    setRoadmap(nextRoadmap);
    setShowEditModal(false);
    if (persistJob(activeJobId, nextRoadmap, debriefForm)) triggerToast(t.updatedToast);
  };

  const toggleChecklistItem = (idx) => {
    const nextList = roadmap.checklist.map((item, i) =>
      i === idx ? { ...item, done: !item.done } : item
    );
    const nextRoadmap = { ...roadmap, checklist: nextList };
    setRoadmap(nextRoadmap);
    persistJob(activeJobId, nextRoadmap, debriefForm);
  };

  // Badge auxiliar de status do resultado final do Debriefing
  const renderOutcomeBadge = (outcome) => {
    if (outcome === 'positive') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-extrabold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
          <ThumbsUp className="w-2.5 h-2.5" />
          {t.resPositive}
        </span>
      );
    }
    if (outcome === 'negative') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-extrabold uppercase bg-rose-500/20 text-rose-400 border border-rose-500/40">
          <ThumbsDown className="w-2.5 h-2.5" />
          {t.resNegative}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-extrabold uppercase bg-amber-500/20 text-amber-400 border border-amber-500/40">
        <Clock className="w-2.5 h-2.5" />
        {t.resPending}
      </span>
    );
  };

  // Formatação MM:SS e Estado de Ritmo do Cronômetro
  const formattedTime = useMemo(() => {
    const m = String(Math.floor(timerSec / 60)).padStart(2, '0');
    const s = String(timerSec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }, [timerSec]);

  const targetSeconds = currentQuestion?.targetSec || roadmap?.defaultTargetSec || 60;
  const timerProgressPct = Math.min(100, (timerSec / targetSeconds) * 100);

  const paceStatus = useMemo(() => {
    if (timerSec > targetSeconds) {
      return {
        label: t.paceOver,
        textColor: darkMode ? 'text-rose-400' : 'text-rose-600',
        pillBg: darkMode ? 'bg-rose-950/80 border-rose-500/40 text-rose-300' : 'bg-rose-100 border-rose-300 text-rose-800',
        barColor: 'bg-rose-500',
        capsuleBorder: darkMode ? 'border-rose-500/60 shadow-[0_0_24px_rgba(244,63,94,0.18)]' : 'border-rose-400 shadow-sm'
      };
    }
    if (timerSec >= targetSeconds * 0.75) {
      return {
        label: t.paceWarn,
        textColor: darkMode ? 'text-amber-400' : 'text-amber-600',
        pillBg: darkMode ? 'bg-amber-950/80 border-amber-500/40 text-amber-300' : 'bg-amber-100 border-amber-300 text-amber-800',
        barColor: 'bg-amber-400',
        capsuleBorder: darkMode ? 'border-amber-500/60 shadow-[0_0_24px_rgba(245,158,11,0.16)]' : 'border-amber-400 shadow-sm'
      };
    }
    return {
      label: t.paceGood,
      textColor: darkMode ? 'text-emerald-400' : 'text-emerald-600',
      pillBg: darkMode ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-300' : 'bg-emerald-100 border-emerald-300 text-emerald-800',
      barColor: 'bg-emerald-500',
      capsuleBorder: darkMode ? 'border-emerald-500/40 shadow-[0_0_25px_rgba(16,185,129,0.14)]' : 'border-emerald-400 shadow-sm'
    };
  }, [timerSec, targetSeconds, t, darkMode]);

  // Seletor compacto reutilizável de Idioma + Tema Claro/Escuro
  const renderTemplateButtons = (kind: 'coleta' | 'roteiro', file: string, content: string) => {
    const secondary = `px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
      darkMode ? 'bg-[#131c33] border-slate-700 hover:bg-slate-800 text-slate-200' : 'bg-slate-100 border-slate-300 hover:bg-slate-200 text-slate-800'
    }`;
    return (
      <>
        <button
          onClick={() => downloadMarkdownFile(file, content)}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t.btnDownloadMd}</span>
        </button>
        <button onClick={() => setPreviewDocModal(kind)} className={secondary}>
          <Eye className="w-3.5 h-3.5" />
          <span>{t.btnViewTemplate}</span>
        </button>
        <button onClick={() => copyTextToClipboard(content)} className={secondary}>
          <Copy className="w-3.5 h-3.5" />
          <span>{t.btnCopyMd}</span>
        </button>
      </>
    );
  };

  const renderUtilityControls = () => (
    <div className="flex items-center gap-1.5">
      {/* Seletor de Idioma (PT, EN, ES, FR) */}
      <div
        className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-xs font-semibold ${
          darkMode
            ? 'bg-[#11182b] border-slate-700/80 text-slate-200'
            : 'bg-slate-100 border-slate-300 text-slate-800'
        }`}
      >
        <Globe className="w-3.5 h-3.5 text-indigo-400" />
        <select
          aria-label={t.language}
          value={lang}
          onChange={(e) => setLang(e.target.value as Lang)}
          className="bg-transparent outline-none cursor-pointer pr-0.5"
        >
          <option value="pt" className="text-slate-900">PT</option>
          <option value="en" className="text-slate-900">EN</option>
          <option value="es" className="text-slate-900">ES</option>
          <option value="fr" className="text-slate-900">FR</option>
        </select>
      </div>

      {/* Toggle Tema Claro / Escuro */}
      <button
        onClick={() => setDarkMode(prev => !prev)}
        title={darkMode ? t.lightMode : t.darkModeLabel}
        className={`p-1.5 rounded-lg border transition ${
          darkMode
            ? 'bg-[#11182b] border-slate-700/80 text-amber-300 hover:bg-slate-800'
            : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
        }`}
      >
        {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>
    </div>
  );

  const sectionNames: Record<SectionKind, string> = {
    role: t.roleDetailsTitle,
    time: t.targetUnder,
    core: t.rememberBadge,
    top5: t.tabTop5,
    questions: t.tabAll,
    ask: t.toAskTitle,
    phrases: t.rescueTitle,
    avoid: t.avoidTitle,
    checklist: t.checklistTitle
  };
  const panel = darkMode ? 'bg-[#0d1323] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900';

  const renderDataButtons = () => (
    <div className="flex flex-wrap gap-2">
      {backup !== null && (
        <button onClick={() => downloadUnreadable(backup)} className="rounded-xl border border-indigo-500 px-3 py-2 text-xs font-bold text-indigo-400">
          {t.downloadCopy}
        </button>
      )}
      <button onClick={() => setConfirmAction({ kind: 'wipe' })} className="rounded-xl border border-rose-500 px-3 py-2 text-xs font-bold text-rose-400">
        {t.wipeBtn}
      </button>
    </div>
  );

  // Avisos e janelas comuns a todas as telas
  const renderOverlays = () => (
    <>
      {(saveFailed || damaged) && (
        <div role="alert" className="sticky top-0 z-40 shrink-0 bg-rose-700 px-4 py-2 text-center text-sm font-semibold text-white">
          {damaged ? (damaged.backedUp ? t.damaged : t.damagedNoCopy) : t.saveFailed}
          {damaged && (
            <>
              <button onClick={() => { downloadUnreadable(damaged.raw); resolveDamaged(); }} className="ml-3 min-h-7 underline">{t.downloadCopy}</button>
              <button onClick={resolveDamaged} className="ml-3 min-h-7 underline">{damaged.backedUp ? t.close : t.discardOld}</button>
            </>
          )}
        </div>
      )}
      <div role="status" className="pointer-events-none fixed bottom-20 right-5 z-50">
        {toastMsg && (
          <div className="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white shadow-lg">{toastMsg}</div>
        )}
      </div>
      {confirmAction && (
        <Modal
          label={confirmAction.kind === 'wipe' ? t.wipeTitle : t.deleteTitle}
          onClose={() => setConfirmAction(null)}
          className={`max-w-md rounded-3xl border p-6 shadow-2xl ${panel}`}
        >
          <h2 className="text-lg font-bold">{confirmAction.kind === 'wipe' ? t.wipeTitle : t.deleteTitle}</h2>
          <p className="mt-2 text-sm">{confirmAction.kind === 'wipe' ? t.wipeBody : t.deleteBody}</p>
          <div className="mt-5 flex justify-end gap-2">
            <button autoFocus onClick={() => setConfirmAction(null)} className="rounded-xl bg-slate-700 px-4 py-2 text-sm font-bold text-white">
              {t.cancel}
            </button>
            <button
              onClick={() => {
                const action = confirmAction;
                setConfirmAction(null);
                if (action.kind === 'wipe') handleWipe();
                else handleDeleteJob(action.jobId);
              }}
              className="rounded-xl bg-rose-700 px-4 py-2 text-sm font-bold text-white hover:bg-rose-600"
            >
              {confirmAction.kind === 'wipe' ? t.wipeBtn : t.deleteJobBtn}
            </button>
          </div>
        </Modal>
      )}
      {importReport && (
        <Modal label={t.reportTitle} onClose={() => setImportReport(null)} className={`max-w-lg rounded-3xl border p-6 shadow-2xl ${panel}`}>
          <h2 className="text-lg font-bold">{t.reportTitle}</h2>
          {importReport.missing.length > 0 && (
            <>
              <p className="mt-3 text-sm font-semibold">{t.reportMissing}</p>
              <ul className="list-disc pl-5 text-sm">{importReport.missing.map(k => <li key={k}>{sectionNames[k]}</li>)}</ul>
            </>
          )}
          {importReport.ignored.length > 0 && (
            <>
              <p className="mt-3 text-sm font-semibold">{t.reportIgnored}</p>
              <ul className="list-disc pl-5 text-sm">{importReport.ignored.map((h, i) => <li key={i}>{h}</li>)}</ul>
            </>
          )}
          <p className="mt-3 text-sm">{t.reportHint}</p>
          <div className="mt-5 text-right">
            <button autoFocus onClick={() => setImportReport(null)} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">
              {t.understood}
            </button>
          </div>
        </Modal>
      )}
    </>
  );

  // ==========================================================================
  // TELA 2: INTRODUÇÃO & SETUP INICIAL (TEMPLATES DE IA + UPLOAD DO ROTEIRO)
  // ==========================================================================
  if (screen === 'setup') {
    return (
      <div
        className={`min-h-screen flex flex-col transition-colors duration-200 ${
          darkMode ? 'bg-[#070b14] text-slate-100' : 'bg-slate-50 text-slate-900'
        }`}
      >
      {renderOverlays()}

        {/* Header do Setup */}
        <header
          className={`sticky top-0 z-30 border-b backdrop-blur-md ${
            darkMode ? 'bg-[#0b1020]/90 border-slate-800' : 'bg-white/90 border-slate-200'
          }`}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <div>
                <h1 className="font-bold text-sm sm:text-base leading-tight">PrepStudio • {t.setupTitle}</h1>
              </div>
            </div>

            <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
              {jobsList.length > 0 && (
                <button
                  onClick={() => setScreen('history')}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition ${
                    darkMode
                      ? 'bg-[#11182b] border-slate-700 text-slate-200 hover:bg-slate-800'
                      : 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
                  }`}
                >
                  <FolderKanban className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{t.myJobsBtn} ({jobsList.length})</span>
                </button>
              )}
              {jobsList.length > 0 && (
                <button
                  onClick={() => setScreen('dashboard')}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <span>{t.btnBackToDashboard}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              {renderUtilityControls()}
            </div>
          </div>
        </header>

        {/* Corpo do Wizard de Setup Inicial */}
        <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
          {/* Introdução da Proposta */}
          <div
            className={`rounded-3xl border p-6 sm:p-8 space-y-4 ${
              darkMode ? 'bg-[#0d1323] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                {t.setupBadge}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="#roteiro"
                  className={`px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold transition ${
                    darkMode ? 'border-slate-700 bg-[#131c33] hover:bg-slate-800 text-slate-200' : 'border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
                >
                  {t.haveScript}
                </a>
                <button
                  onClick={() => applyMarkdownRoadmap(DEMO_SCRIPT_MD)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/20 transition"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{t.btnLoadDemo}</span>
                </button>
              </div>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">{t.setupTitle}</h2>
            <p className={`text-sm sm:text-base leading-relaxed max-w-4xl ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              {t.setupIntro}
            </p>
            <p className={`rounded-xl border p-3 text-sm ${darkMode ? 'border-amber-500/40 bg-amber-500/10 text-amber-100' : 'border-amber-300 bg-amber-50 text-amber-950'}`}>
              <strong>{t.wip[0]}.</strong> {t.wip[1]}
            </p>
          </div>

          {/* Etapas do processo, cada uma com seu modelo */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Stage dark={darkMode} tone="indigo" tag={t.stage1Tag} title={t.stage1Title} intro={t.stage1Intro} steps={t.stage1Steps} note={t.stage1Note} file="modelo-coleta-mentorado.md">
              {renderTemplateButtons('coleta', 'modelo-coleta-mentorado.md', TEMPLATE_COLETA_MD)}
            </Stage>
            <Stage dark={darkMode} tone="amber" tag={t.stage2Tag} title={t.stage2Title} intro={t.stage2Intro} steps={t.stage2Steps} note={t.stage2Note} file="modelo-roteiro-entrevista.md">
              {renderTemplateButtons('roteiro', 'modelo-roteiro-entrevista.md', TEMPLATE_ROTEIRO_MD)}
            </Stage>
          </div>

          {/* Upload ou colagem do roteiro gerado (.md) */}
          <div
            id="roteiro"
            className={`scroll-mt-32 rounded-3xl border p-6 sm:p-8 space-y-5 ${
              darkMode ? 'bg-[#0d1323] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold">{t.step3Title}</h3>
                <p className={`text-xs sm:text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  {t.step3Desc}
                </p>
              </div>

              <div className={`flex p-1 rounded-xl border ${darkMode ? 'bg-[#080c17] border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
                <button
                  onClick={() => setImportMethod('upload')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                    importMethod === 'upload'
                      ? 'bg-indigo-600 text-white'
                      : darkMode
                      ? 'text-slate-400 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t.tabUploadFile}</span>
                </button>
                <button
                  onClick={() => setImportMethod('paste')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                    importMethod === 'paste'
                      ? 'bg-indigo-600 text-white'
                      : darkMode
                      ? 'text-slate-400 hover:text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  <span>{t.tabPasteText}</span>
                </button>
              </div>
            </div>

            {importMethod === 'upload' ? (
              // Arrastar é um atalho: o campo de arquivo dentro do rótulo funciona pelo teclado.
              // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files?.[0]) {
                    handleFileUpload(e.dataTransfer.files[0]);
                  }
                }}
                className={`border-2 border-dashed rounded-2xl block focus-within:ring-4 focus-within:ring-indigo-400 p-10 text-center cursor-pointer transition ${
                  isDragging
                    ? 'border-emerald-400 bg-emerald-500/10'
                    : darkMode
                    ? 'border-slate-700 hover:border-indigo-500 bg-[#090e1a]'
                    : 'border-slate-300 hover:border-indigo-500 bg-slate-50'
                }`}
              >
                <input
                  type="file"
                  accept=".md,.markdown,.txt"
                  className="sr-only"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
                    e.target.value = '';
                  }}
                />
                <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 mx-auto flex items-center justify-center mb-3">
                  <Upload className="w-7 h-7" />
                </div>
                <p className="font-bold text-sm sm:text-base">{t.dropzoneTitle}</p>
                <p className={`text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {t.dropzoneSub}
                </p>
              </label>
            ) : (
              <div className="space-y-3">
                <textarea
                  rows={10}
                  value={pastedMdText}
                  onChange={(e) => setPastedMdText(e.target.value)}
                  aria-label={t.tabPasteText}
                  placeholder={t.pastePlaceholder}
                  className={`w-full font-mono text-xs sm:text-sm rounded-2xl border p-4 outline-none focus:ring-2 focus:ring-indigo-500 ${
                    darkMode
                      ? 'bg-[#090e1a] border-slate-700 text-slate-100'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
                <div className="flex justify-end">
                  <button
                    onClick={() => applyMarkdownRoadmap(pastedMdText)}
                    disabled={!pastedMdText.trim()}
                    className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white text-sm font-bold flex items-center gap-2 transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t.btnApplyScript}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
          {/* Recursos da ferramenta */}
          <section aria-label={t.toolTitle} className={`rounded-3xl border p-6 sm:p-8 ${darkMode ? 'bg-[#0d1323] border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
            <h3 className="text-lg font-bold">{t.toolTitle}</h3>
            <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
              {t.toolItems.map(([name, body]) => (
                <div key={name}>
                  <dt className="text-sm font-bold">{name}</dt>
                  <dd className={`mt-1 text-sm leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{body}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm ${panel}`}>
            <p className="max-w-3xl">{t.privacy}</p>
            {renderDataButtons()}
          </div>
        </main>

        {/* Modal de Visualização Integral dos Templates .MD */}
        {previewDocModal && (
        <Modal label={previewDocModal === 'coleta' ? 'modelo-coleta-mentorado.md' : 'modelo-roteiro-entrevista.md'} onClose={() => setPreviewDocModal(null)} className={`max-w-4xl rounded-3xl border open:flex flex-col overflow-hidden shadow-2xl ${
                darkMode ? 'bg-[#0d1323] border-slate-700' : 'bg-white border-slate-200'
        }`}>
              <div className="px-6 py-4 border-b border-slate-800/60 flex items-center justify-between gap-3">
                <span className="font-bold text-sm sm:text-base">
                  {previewDocModal === 'coleta' ? 'modelo-coleta-mentorado.md' : 'modelo-roteiro-entrevista.md'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      copyTextToClipboard(
                        previewDocModal === 'coleta' ? TEMPLATE_COLETA_MD : TEMPLATE_ROTEIRO_MD
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{toastMsg === t.copiedToast ? t.copiedToast : t.btnCopyMd}</span>
                  </button>
                  <button
                    onClick={() => setPreviewDocModal(null)} aria-label={t.close}
                    className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <pre
                className={`p-6 overflow-y-auto text-xs font-mono whitespace-pre-wrap leading-relaxed ${
                  darkMode ? 'text-slate-200 bg-[#080c17]' : 'text-slate-800 bg-slate-50'
                }`}
              >
                {previewDocModal === 'coleta' ? TEMPLATE_COLETA_MD : TEMPLATE_ROTEIRO_MD}
              </pre>
        </Modal>
      )}
      </div>
    );
  }

  // ==========================================================================
  // TELA 2.5: HISTÓRICO DE VAGAS & PAINEL DE APRENDIZADOS ACUMULADOS
  // ==========================================================================
  if (screen === 'history') {
    return (
      <div
        className={`min-h-screen flex flex-col transition-colors duration-200 ${
          darkMode ? 'bg-[#070b14] text-slate-100' : 'bg-slate-50 text-slate-900'
        }`}
      >
      {renderOverlays()}

        {/* Header Histórico */}
        <header
          className={`sticky top-0 z-30 border-b backdrop-blur-md ${
            darkMode ? 'bg-[#0a0f1d]/90 border-slate-800' : 'bg-white/90 border-slate-200'
          }`}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <FolderKanban className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-sm sm:text-base leading-tight">{t.historyTitle}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setScreen('setup')}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.newJobBtn}</span>
              </button>
              <button
                onClick={() => setScreen('dashboard')}
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition"
              >
                <span>{t.btnBackToDashboard}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              {renderUtilityControls()}
            </div>
          </div>
        </header>

        <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
          {/* Painel de Aprendizados Acumulados (Stats + Insights) */}
          <section
            className={`rounded-3xl border p-6 sm:p-7 space-y-6 ${
              darkMode ? 'bg-[#0d1323] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" />
                  {t.insightsTitle}
                </span>
                <p className={`text-xs sm:text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  {t.historySubtitle}
                </p>
              </div>
            </div>

            {/* Cards de Métricas */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div
                className={`rounded-2xl border p-4 ${
                  darkMode ? 'bg-[#090e1a] border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <span className="text-xs text-slate-400 block">{t.statTotalJobs}</span>
                <span className="text-2xl sm:text-3xl font-extrabold mt-1 block">{historyInsights.total}</span>
              </div>

              <div
                className={`rounded-2xl border p-4 ${
                  darkMode ? 'bg-emerald-950/20 border-emerald-800/40' : 'bg-emerald-50 border-emerald-200'
                }`}
              >
                <span className="text-xs text-emerald-400 font-semibold block">{t.statApproved}</span>
                <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400 mt-1 block">
                  {historyInsights.positive}
                </span>
              </div>

              <div
                className={`rounded-2xl border p-4 ${
                  darkMode ? 'bg-rose-950/20 border-rose-800/40' : 'bg-rose-50 border-rose-200'
                }`}
              >
                <span className="text-xs text-rose-400 font-semibold block">{t.statRejected}</span>
                <span className="text-2xl sm:text-3xl font-extrabold text-rose-400 mt-1 block">
                  {historyInsights.negative}
                </span>
              </div>

              <div
                className={`rounded-2xl border p-4 ${
                  darkMode ? 'bg-indigo-950/25 border-indigo-800/40' : 'bg-indigo-50 border-indigo-200'
                }`}
              >
                <span className="text-xs text-indigo-400 font-semibold block">{t.statAvgScore}</span>
                <span className="text-2xl sm:text-3xl font-extrabold text-indigo-400 mt-1 block">
                  {historyInsights.avgScore} <span className="text-sm font-normal opacity-70">/ 5</span>
                </span>
              </div>
            </div>

            {/* Feed de Lições Aprendidas ("Faria algo diferente?" + Feedbacks recebidos) */}
            <div className="space-y-3 pt-2 border-t border-slate-800/60">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <MessageSquareQuote className="w-4 h-4" />
                {t.lessonsFeedTitle}
              </h3>

              {historyInsights.lessons.length === 0 ? (
                <p className={`text-xs italic ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {t.noLessonsYet}
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {historyInsights.lessons.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-4 space-y-2 text-xs ${
                        darkMode ? 'bg-[#090e1a] border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-indigo-400 truncate">
                          {item.company} • {item.role}
                        </span>
                        {renderOutcomeBadge(item.result)}
                      </div>
                      {item.doDifferently && (
                        <p className={darkMode ? 'text-slate-300' : 'text-slate-700'}>
                          <strong className="text-amber-400">{t.wouldChange} </strong>
                          {item.doDifferently}
                        </p>
                      )}
                      {item.feedback && (
                        <p className={darkMode ? 'text-slate-300' : 'text-slate-700'}>
                          <strong className="text-emerald-400">Feedback: </strong>
                          {item.feedback}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Filtros e Lista de Vagas Salvas */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { id: 'all', label: `${t.filterAll} (${jobsList.length})` },
                  { id: 'positive', label: `${t.filterPositive} (${historyInsights.positive})` },
                  { id: 'negative', label: `${t.filterNegative} (${historyInsights.negative})` },
                  { id: 'pending', label: `${t.filterPending} (${historyInsights.pending})` }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setHistoryFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                      historyFilter === f.id
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : darkMode
                        ? 'bg-[#0d1323] border-slate-800 text-slate-300 hover:bg-slate-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredJobsHistory.map((job) => {
                const isCurrent = job.id === activeJobId;
                const d = job.debrief || createEmptyDebrief();
                const hasDebriefNotes = Boolean(
                  d.howWasIt?.trim() || d.selfEvaluation?.trim() || d.doDifferently?.trim()
                );

                return (
                  <div
                    key={job.id}
                    className={`rounded-3xl border p-6 flex flex-col justify-between gap-5 transition ${
                      isCurrent
                        ? darkMode
                          ? 'bg-[#111933] border-indigo-500/80 shadow-lg'
                          : 'bg-indigo-50/50 border-indigo-500 shadow-md'
                        : darkMode
                        ? 'bg-[#0d1323] border-slate-800 hover:border-slate-700'
                        : 'bg-white border-slate-200 shadow-sm'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-extrabold text-sm uppercase tracking-wide">
                              {job.roadmap.interviewer} • {job.roadmap.company}
                            </span>
                            <span className="px-1.5 py-0.5 rounded text-xs font-bold bg-indigo-500/20 text-indigo-300">
                              {job.roadmap.version}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-indigo-400 mt-0.5">
                            {job.roadmap.role}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {job.roadmap.when} • {job.roadmap.questions?.length || 0} Qs
                          </p>
                        </div>
                        {renderOutcomeBadge(d.finalResult)}
                      </div>

                      {/* Resumo do Debriefing no Card da Vaga */}
                      <div
                        className={`rounded-2xl border p-3.5 text-xs space-y-1.5 ${
                          darkMode ? 'bg-[#090e1a] border-slate-800/90' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-400">
                            {t.selfScoreLabel} <strong className="text-amber-400">{d.selfScore}/5 ★</strong>
                          </span>
                          <span className="text-xs text-slate-400">
                            Feedback: {d.receivedFeedback ? t.yesOption : t.noOption}
                          </span>
                        </div>
                        {hasDebriefNotes ? (
                          <p className={`line-clamp-2 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                            {d.howWasIt || d.doDifferently || d.selfEvaluation}
                          </p>
                        ) : (
                          <p className="italic text-slate-400">
                            {t.noDebrief}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/50">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSelectSavedJob(job, false)}
                          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{t.openStudioBtn}</span>
                        </button>
                        <button
                          onClick={() => handleSelectSavedJob(job, true)}
                          className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                            darkMode
                              ? 'bg-[#151e36] border-slate-700 hover:border-emerald-500 text-emerald-300'
                              : 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          <span>{t.openDebriefBtn}</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDuplicateJob(job)}
                          title={t.duplicateJobBtn}
                          className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setConfirmAction({ kind: 'delete', jobId: job.id })}
                          title={t.deleteJobBtn}
                          className="p-2 rounded-xl hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
          {/* Recursos da ferramenta */}
          <section aria-label={t.toolTitle} className={`rounded-3xl border p-6 sm:p-8 ${darkMode ? 'bg-[#0d1323] border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
            <h3 className="text-lg font-bold">{t.toolTitle}</h3>
            <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
              {t.toolItems.map(([name, body]) => (
                <div key={name}>
                  <dt className="text-sm font-bold">{name}</dt>
                  <dd className={`mt-1 text-sm leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{body}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm ${panel}`}>
            <p className="max-w-3xl">{t.privacy}</p>
            {renderDataButtons()}
          </div>
        </main>
      </div>
    );
  }

  // ==========================================================================
  // TELA 3: PAINEL PRINCIPAL DE PREPARAÇÃO & TELEPROMPTER (LAYOUT DE REFERÊNCIA)
  // ==========================================================================
  return (
    <div
      className={`h-dvh flex flex-col overflow-hidden transition-colors duration-200 ${
        darkMode ? 'bg-[#070b14] text-slate-100' : 'bg-[#f4f6fb] text-slate-900'
      }`}
    >
      {renderOverlays()}

      {/* ==================================================================== */}
      {/* HEADER SUPERIOR (DADOS DA ENTREVISTA | CRONÔMETRO | CONTROLES)       */}
      {/* ==================================================================== */}
      <header
        className={`shrink-0 border-b px-3 sm:px-5 py-2.5 ${
          darkMode ? 'bg-[#0a0f1d] border-slate-800/90' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-3">
          {/* ZONA ESQUERDA: Entrevistador, Empresa, Vaga, Data/Local + Links Rescue & Avoid */}
          <div className="flex w-full flex-col gap-1.5 md:w-auto md:min-w-[250px]">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              <span className="font-extrabold text-xs sm:text-sm tracking-wide uppercase">
                {roadmap.interviewer} • {roadmap.company}
              </span>
              <span
                className={`px-1.5 py-0.5 rounded text-xs font-bold ${
                  darkMode
                    ? 'bg-indigo-950 text-indigo-300 border border-indigo-700/60'
                    : 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                }`}
              >
                {roadmap.version}
              </span>
              <div className="ml-auto flex gap-1.5 md:hidden">
                <button aria-expanded={mobileList} onClick={() => { setMobileList(v => !v); setMobileOptions(false); }} className="min-h-9 rounded-lg bg-indigo-600 px-2.5 text-xs font-bold text-white">
                  {t.listBtn}
                </button>
                <button aria-expanded={mobileOptions} onClick={() => { setMobileOptions(v => !v); setMobileList(false); }} className="min-h-9 rounded-lg border border-indigo-500 px-2.5 text-xs font-bold">
                  {t.optionsBtn}
                </button>
              </div>
              <button
                onClick={() => setShowRoleModal(true)}
                title={t.roleDetailsTitle}
                className={`${mobileOptions ? 'inline-flex' : 'hidden md:inline-flex'} items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium truncate max-w-[210px] border transition ${
                  darkMode
                    ? 'bg-[#11182c] border-slate-700/80 text-slate-300 hover:border-indigo-500'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:border-indigo-500'
                }`}
              >
                <Briefcase className="w-3 h-3 text-indigo-400 shrink-0" />
                <span className="truncate">{roadmap.role}</span>
              </button>
            </div>

            <div className={`${mobileOptions ? '' : 'hidden md:block'} max-w-md truncate text-xs ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              {roadmap.when} • {roadmap.format}
            </div>

            {/* Botões Rápidos: Rescue Phrases | Avoid | Debriefing | Minhas Vagas | Nova Vaga */}
            <div className={`${mobileOptions ? 'flex' : 'hidden md:flex'} items-center gap-1.5 pt-0.5 flex-wrap`}>
              <button
                onClick={() => {
                  setViewLayout('prompter');
                  setCenterMode(centerMode === 'rescue' ? 'question' : 'rescue');
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                  centerMode === 'rescue'
                    ? 'bg-sky-700 text-white border-sky-500'
                    : darkMode
                    ? 'bg-[#10192e] hover:bg-[#162340] text-sky-300 border-sky-800/70'
                    : 'bg-sky-50 hover:bg-sky-100 text-sky-800 border-sky-200'
                }`}
              >
                <LifeBuoy className="w-3.5 h-3.5 text-rose-400" />
                <span>{t.rescueBtn}</span>
              </button>

              <button
                onClick={() => {
                  setViewLayout('prompter');
                  setCenterMode(centerMode === 'avoid' ? 'question' : 'avoid');
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                  centerMode === 'avoid'
                    ? 'bg-amber-700 text-white border-amber-500'
                    : darkMode
                    ? 'bg-[#1c1610] hover:bg-[#2a2015] text-amber-300 border-amber-800/70'
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>{t.avoidBtn}</span>
              </button>

              {/* Botão Debriefing com Indicador Visual do Resultado da Vaga */}
              <button
                onClick={() => {
                  setViewLayout('prompter');
                  setCenterMode(centerMode === 'debrief' ? 'question' : 'debrief');
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                  centerMode === 'debrief'
                    ? 'bg-emerald-700 text-white border-emerald-500'
                    : darkMode
                    ? 'bg-[#0f1f1c] hover:bg-[#152e29] text-emerald-300 border-emerald-800/70'
                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                }`}
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                <span>{t.debriefBtn}</span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    debriefForm.finalResult === 'positive'
                      ? 'bg-emerald-400'
                      : debriefForm.finalResult === 'negative'
                      ? 'bg-rose-400'
                      : 'bg-amber-400'
                  }`}
                />
              </button>

              {/* Botão Histórico de Vagas ("Minhas Vagas") */}
              <button
                onClick={() => setScreen('history')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                  darkMode
                    ? 'bg-[#131931] hover:bg-[#1a2242] text-indigo-300 border-indigo-800/70'
                    : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border-indigo-200'
                }`}
              >
                <FolderKanban className="w-3.5 h-3.5" />
                <span>{t.myJobsBtn} ({jobsList.length})</span>
              </button>

              <button
                onClick={() => setScreen('setup')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition ${
                  darkMode
                    ? 'bg-[#11182b] hover:bg-slate-800 text-slate-300 border-slate-700/80'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                }`}
              >
                <Plus className="w-3 h-3" />
                <span>{t.newScript}</span>
              </button>
            </div>
          </div>

          {/* ZONA CENTRAL: Cápsula do Cronômetro em Destaque com Barra de Avanço */}
          <div
            className={`mx-auto rounded-2xl border px-4 sm:px-5 py-2 flex flex-col gap-1.5 transition-all ${
              darkMode ? 'bg-[#071118]' : 'bg-white'
            } ${paceStatus.capsuleBorder}`}
          >
            <div className="flex items-center gap-3 sm:gap-4">
              {/* Relógio Digital Grande */}
              <div
                className={`font-mono text-3xl sm:text-4xl font-extrabold tracking-wider tabular-nums ${paceStatus.textColor}`}
              >
                {formattedTime}
              </div>

              {/* Indicador de Ritmo e Meta */}
              <div className="flex flex-col">
                <span
                  className={`w-fit whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-extrabold tracking-wider uppercase border ${paceStatus.pillBg}`}
                >
                  {paceStatus.label}
                </span>
                <span className={`whitespace-nowrap text-xs mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {t.targetUnder} {targetSeconds}s
                </span>
              </div>

              {/* Ligar / Pausar e Reiniciar */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setTimerRunning(prev => !prev)}
                  className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition ${
                    timerRunning
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                  }`}
                >
                  {timerRunning ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{timerRunning ? t.pauseBtn : t.startBtn}</span>
                </button>

                <button
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSec(0);
                  }}
                  title={`${t.kReset} (R)`}
                  aria-label={t.kReset}
                  className={`p-2 rounded-xl border transition ${
                    darkMode
                      ? 'bg-[#101c26] border-slate-700/80 text-slate-300 hover:bg-slate-800'
                      : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Barra de Visualização de Avanço (abaixo do cronômetro) */}
            <div className={`w-full h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
              <div
                className={`h-full transition-all duration-300 ${paceStatus.barColor}`}
                style={{ width: `${timerProgressPct}%` }}
              />
            </div>
          </div>

          {/* ZONA DIREITA: Auto-00:00, Velocidade Teleprompter, Fonte A-/A+, Modo, Idioma e Tema */}
          <div className={`${mobileOptions ? 'flex' : 'hidden md:flex'} flex-wrap items-center justify-end gap-2`}>
            {/* Auto-00:00 */}
            <label
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                darkMode
                  ? 'bg-[#11182b] border-slate-700/80 text-slate-300'
                  : 'bg-slate-100 border-slate-300 text-slate-700'
              }`}
            >
              <input
                type="checkbox"
                checked={autoResetTimer}
                onChange={(e) => setAutoResetTimer(e.target.checked)}
                className="accent-emerald-500 rounded cursor-pointer"
              />
              <span>{t.autoReset}</span>
            </label>

            {/* Acelerador de Teleprompter (Auto-Scroll + Velocidade) */}
            {viewLayout === 'prompter' && (
              <div
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-xs ${
                  darkMode
                    ? 'bg-[#11182b] border-slate-700/80 text-slate-200'
                    : 'bg-slate-100 border-slate-300 text-slate-800'
                }`}
              >
                <button
                  onClick={() => setAutoScrollActive(prev => !prev)}
                  title={t.autoScrollLabel}
                  aria-label={t.autoScrollLabel}
                  aria-pressed={autoScrollActive}
                  className={`min-h-7 px-2 py-0.5 rounded font-semibold flex items-center gap-1 transition ${
                    autoScrollActive
                      ? 'bg-emerald-500 text-slate-950'
                      : 'hover:text-emerald-400'
                  }`}
                >
                  <FastForward className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.autoScrollLabel}</span>
                </button>
                <select
                  aria-label={t.speed}
                  value={scrollSpeed}
                  onChange={(e) => setScrollSpeed(Number(e.target.value))}
                  className="bg-transparent font-bold outline-none cursor-pointer text-xs"
                >
                  <option value={0.5} className="text-slate-900">0.5x</option>
                  <option value={1} className="text-slate-900">1.0x</option>
                  <option value={1.5} className="text-slate-900">1.5x</option>
                  <option value={2} className="text-slate-900">2.0x</option>
                  <option value={3} className="text-slate-900">3.0x</option>
                </select>
              </div>
            )}

            {/* Controle de Fonte: A- 26px A+ */}
            <div
              className={`inline-flex items-center rounded-lg border px-1.5 py-1 text-xs font-semibold ${
                darkMode
                  ? 'bg-[#11182b] border-slate-700/80 text-slate-200'
                  : 'bg-slate-100 border-slate-300 text-slate-800'
              }`}
            >
              <button
                onClick={() => setFontSize(s => Math.max(16, s - 2))}
                aria-label={t.smaller}
                className="min-h-7 min-w-7 px-1.5 hover:text-indigo-400 font-bold"
              >
                A-
              </button>
              <span className="px-1.5 text-xs tabular-nums opacity-80">{fontSize}px</span>
              <button
                onClick={() => setFontSize(s => Math.min(42, s + 2))}
                aria-label={t.larger}
                className="min-h-7 min-w-7 px-1.5 hover:text-indigo-400 font-bold"
              >
                A+
              </button>
            </div>

            {/* Toggle Focus Prompter vs Full Script */}
            <div
              className={`inline-flex p-0.5 rounded-lg border text-xs font-bold ${
                darkMode ? 'bg-[#0c1222] border-slate-700/80' : 'bg-slate-100 border-slate-300'
              }`}
            >
              <button
                onClick={() => setViewLayout('prompter')}
                className={`px-2.5 py-1 rounded-md transition ${
                  viewLayout === 'prompter'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : darkMode
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.focusPrompter}
              </button>
              <button
                onClick={() => setViewLayout('full')}
                className={`px-2.5 py-1 rounded-md transition ${
                  viewLayout === 'full'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : darkMode
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.fullScript}
              </button>
            </div>

            {/* Idioma e Tema */}
            {renderUtilityControls()}


          </div>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* FAIXA DE MENSAGEM CENTRAL */}
      {/* ==================================================================== */}
      {showCoreBanner ? (
        <div
          className={`${mobileOptions ? 'flex' : 'hidden md:flex'} shrink-0 px-4 sm:px-6 py-2 border-b items-center justify-between gap-3 ${
            darkMode
              ? 'bg-[#171836] border-indigo-900/60 text-slate-100'
              : 'bg-indigo-50 border-indigo-200 text-indigo-950'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0 flex-wrap sm:flex-nowrap">
            <span
              className={`px-2.5 py-0.5 rounded text-xs font-extrabold uppercase tracking-wider shrink-0 ${
                darkMode
                  ? 'bg-indigo-950/90 text-indigo-300 border border-indigo-700/60'
                  : 'bg-indigo-200/80 text-indigo-900'
              }`}
            >
              {t.rememberBadge}
            </span>
            <p className="text-xs sm:text-sm font-bold truncate" title={roadmap.coreProof || roadmap.coreMessage}>
              “{roadmap.coreMessage}”
            </p>
          </div>
          <button
            onClick={() => setShowCoreBanner(false)}
            className="min-h-7 px-2 text-xs font-semibold text-indigo-400 hover:text-indigo-300 shrink-0"
          >
            {t.hideBtn}
          </button>
        </div>
      ) : (
        <div className={`hidden md:block shrink-0 px-4 py-1 border-b text-right ${darkMode ? 'bg-[#090d19] border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
          <button
            onClick={() => setShowCoreBanner(true)}
            className="text-xs font-semibold text-indigo-400 hover:underline"
          >
            {t.showBannerBtn}
          </button>
        </div>
      )}

      {/* ==================================================================== */}
      {/* CORPO PRINCIPAL: BARRA LATERAL ESQUERDA + ÁREA CENTRAL DE LEITURA    */}
      {/* ==================================================================== */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* COLUNA ESQUERDA: Busca, Filtros (All, Top 5, Perguntar, Socorro) e Lista */}
        <aside
          className={`w-full md:w-80 lg:w-[335px] shrink-0 border-b md:border-b-0 md:border-r flex-col max-h-[60dvh] md:max-h-none ${mobileList ? 'flex' : 'hidden md:flex'} ${
            darkMode ? 'bg-[#090e1a] border-slate-800/90' : 'bg-white border-slate-200'
          }`}
        >
          {/* Campo de Busca */}
          <div className="p-3 space-y-2.5 shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label={t.searchPlaceholder}
                placeholder={t.searchPlaceholder}
                className={`w-full pl-8 pr-7 py-2 rounded-xl text-xs border outline-none focus:ring-2 focus:ring-indigo-500 ${
                  darkMode
                    ? 'bg-[#0f1629] border-slate-800 text-slate-100 placeholder-slate-500'
                    : 'bg-slate-100 border-slate-200 text-slate-900 placeholder-slate-400'
                }`}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label={t.clearSearch}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Abas de Filtro da Esquerda */}
            <div className="grid grid-cols-4 gap-1">
              <button
                onClick={() => {
                  setSidebarTab('all');
                  setCenterMode('question');
                }}
                className={`py-1.5 px-1.5 rounded-lg text-xs font-bold truncate transition ${
                  sidebarTab === 'all' && centerMode === 'question'
                    ? 'bg-indigo-600 text-white'
                    : darkMode
                    ? 'bg-[#11182b] text-slate-300 hover:bg-slate-800'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t.tabAll} ({roadmap.questions.length})
              </button>

              <button
                onClick={() => {
                  setSidebarTab('top5');
                  setCenterMode('question');
                }}
                className={`py-1.5 px-1.5 rounded-lg text-xs font-bold truncate flex items-center justify-center gap-1 transition ${
                  sidebarTab === 'top5' && centerMode === 'question'
                    ? 'bg-amber-500 text-slate-950'
                    : darkMode
                    ? 'bg-[#11182b] text-amber-400 hover:bg-slate-800'
                    : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                <Star className="w-3 h-3 fill-current shrink-0" />
                <span>{t.tabTop5}</span>
              </button>

              <button
                onClick={() => {
                  setSidebarTab('ask');
                  setViewLayout('prompter');
                  setCenterMode('ask');
                }}
                className={`py-1.5 px-1.5 rounded-lg text-xs font-bold truncate transition ${
                  centerMode === 'ask'
                    ? 'bg-indigo-600 text-white'
                    : darkMode
                    ? 'bg-[#11182b] text-slate-300 hover:bg-slate-800'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t.tabToAsk}
              </button>

              <button
                onClick={() => {
                  setSidebarTab('rescue');
                  setViewLayout('prompter');
                  setCenterMode('rescue');
                }}
                className={`py-1.5 px-1.5 rounded-lg text-xs font-bold truncate transition ${
                  centerMode === 'rescue' || centerMode === 'avoid'
                    ? 'bg-sky-700 text-white'
                    : darkMode
                    ? 'bg-[#11182b] text-slate-300 hover:bg-slate-800'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t.tabRescueAvoid}
              </button>
            </div>
          </div>

          {/* Lista Rolável à Esquerda */}
          <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1.5">
            {sidebarTab === 'ask' ? (
              <div className="space-y-2 pt-1">
                {roadmap.questionsToAsk.map((qAsk, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setViewLayout('prompter');
                      setCenterMode('ask');
                    }}
                    className={`block w-full p-3 text-left rounded-xl border text-xs transition ${
                      darkMode
                        ? 'bg-[#10172a] border-slate-800 hover:border-indigo-500 text-slate-200'
                        : 'bg-slate-50 border-slate-200 hover:border-indigo-400 text-slate-800'
                    }`}
                  >
                    <span className="font-bold text-indigo-400 mr-1.5">#{i + 1}</span>
                    {qAsk}
                  </button>
                ))}
              </div>
            ) : sidebarTab === 'rescue' ? (
              <div className="space-y-2 pt-1">
                <button
                  onClick={() => setCenterMode('rescue')}
                  className={`w-full text-left p-3 rounded-xl border text-xs font-bold flex items-center justify-between ${
                    centerMode === 'rescue'
                      ? 'bg-sky-600/20 border-sky-500 text-sky-300'
                      : darkMode
                      ? 'bg-[#10172a] border-slate-800 text-slate-300'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  <span>{t.rescueTitle}</span>
                  <span>({roadmap.rescuePhrases.length})</span>
                </button>
                <button
                  onClick={() => setCenterMode('avoid')}
                  className={`w-full text-left p-3 rounded-xl border text-xs font-bold flex items-center justify-between ${
                    centerMode === 'avoid'
                      ? 'bg-amber-600/20 border-amber-500 text-amber-300'
                      : darkMode
                      ? 'bg-[#10172a] border-slate-800 text-slate-300'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  <span>{t.avoidTitle}</span>
                  <span>({roadmap.avoidTable.length})</span>
                </button>
              </div>
            ) : (
              filteredQuestions.map((q) => {
                const realIdx = roadmap.questions.findIndex(item => item.id === q.id);
                const isSelected = centerMode === 'question' && realIdx === currentQIndex;
                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      setViewLayout('prompter');
                      selectQuestionByIndex(realIdx);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2 transition ${
                      isSelected
                        ? darkMode
                          ? 'bg-[#1b2145] border-indigo-500/80 text-white shadow-sm'
                          : 'bg-indigo-50 border-indigo-500 text-indigo-950 font-semibold'
                        : darkMode
                        ? 'bg-[#0e1424] border-slate-800/80 text-slate-300 hover:bg-[#131b30]'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`px-1.5 py-0.5 rounded text-xs font-bold shrink-0 ${
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : darkMode
                            ? 'bg-slate-800 text-slate-400'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        Q{q.number}
                      </span>
                      <span className="text-xs font-medium truncate">{q.title}</span>
                    </div>

                    {q.top5Rank && (
                      <span className="px-1.5 py-0.5 rounded text-xs font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
                        ★ TOP 5
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Rodapé Fixo de Atalhos na Barra Lateral */}
          <div
            className={`hidden md:flex shrink-0 px-3 py-2 border-t text-xs font-medium items-center justify-between ${
              darkMode
                ? 'bg-[#070b14] border-slate-800/90 text-slate-400'
                : 'bg-slate-100 border-slate-200 text-slate-600'
            }`}
          >
            <span><kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-200">{t.kSpace}</kbd> {t.kTimer}</span>
            <span><kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-200">R</kbd> {t.kReset}</span>
            <span><kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-200">← →</kbd> {t.kMove}</span>
            <span><kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-200">/</kbd> {t.kFind}</span>
          </div>
        </aside>

        {/* ================================================================== */}
        {/* ÁREA CENTRAL: TELEPROMPTER (WEBCAM EYE-LINE) OU ROTEIRO COMPLETO   */}
        {/* ================================================================== */}
        <main className="flex-1 overflow-y-auto relative flex flex-col">
          {viewLayout === 'full' ? (
            /* -------------------------------------------------------------- */
            /* MODO ROTEIRO COMPLETO (FULL SCRIPT)                            */
            /* -------------------------------------------------------------- */
            <div className="max-w-4xl w-full mx-auto px-5 sm:px-10 py-7 space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/60 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                    {t.fullScript}
                  </span>
                  <h2 className="text-2xl font-extrabold mt-0.5">
                    {roadmap.interviewer} • {roadmap.company} ({roadmap.role})
                  </h2>
                </div>
                <button
                  onClick={() =>
                    downloadMarkdownFile(
                      `roteiro-${roadmap.company.toLowerCase().replace(/\s+/g, '-')}.md`,
                      serializeRoadmapToMarkdown(roadmap)
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.exportMdBtn}</span>
                </button>
              </div>

              {/* Todas as Questões em Sequência */}
              <div className="space-y-6">
                {roadmap.questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-6 space-y-4 ${
                      darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-indigo-600 text-white">
                          Q{q.number}
                        </span>
                        <h3 className="text-lg font-bold">{q.title}</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        {q.top5Rank && (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-500/20 text-amber-400 border border-amber-500/40">
                            ★ TOP 5 (#{q.top5Rank})
                          </span>
                        )}
                        <span className="text-xs text-slate-400">{q.targetSec}s</span>
                        <button
                          onClick={() => {
                            setViewLayout('prompter');
                            selectQuestionByIndex(idx);
                          }}
                          className="text-xs font-semibold text-emerald-400 hover:underline"
                        >
                          {t.backToPrompter}
                        </button>
                      </div>
                    </div>

                    <div
                      style={{ fontSize: `${Math.max(16, Math.min(24, fontSize - 4))}px` }}
                      className={`space-y-3 leading-relaxed ${
                        darkMode ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {q.paragraphs.map((p, pIdx) => (
                        <p key={pIdx} className="whitespace-pre-line">{p}</p>
                      ))}
                    </div>

                    {(q.watchOut || q.followUp) && (
                      <div className="space-y-2 pt-2">
                        {q.watchOut && (
                          <div
                            className={`p-3 rounded-xl border text-xs ${
                              darkMode
                                ? 'bg-amber-950/30 border-amber-800/50 text-amber-200'
                                : 'bg-amber-50 border-amber-200 text-amber-900'
                            }`}
                          >
                            <strong className="uppercase tracking-wider block text-xs text-amber-400 mb-0.5">
                              {t.coachingWatchOut}
                            </strong>
                            <span className="whitespace-pre-line">{q.watchOut}</span>
                          </div>
                        )}
                        {q.followUp && (
                          <div
                            className={`p-3 rounded-xl border text-xs ${
                              darkMode
                                ? 'bg-slate-800/50 border-slate-700 text-slate-300'
                                : 'bg-slate-100 border-slate-300 text-slate-700'
                            }`}
                          >
                            <strong className="uppercase tracking-wider block text-xs text-slate-400 mb-0.5">
                              {t.coachingFollowUp}
                            </strong>
                            <span className="whitespace-pre-line">{q.followUp}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Perguntas para o Recrutador + Frases de Socorro + Tabela Evitar + Checklist */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className={`rounded-2xl border p-5 space-y-3 ${darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200'}`}>
                  <h3 className="font-bold text-base">{t.toAskTitle}</h3>
                  <ol className="list-decimal pl-5 space-y-2 text-sm">
                    {roadmap.questionsToAsk.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ol>
                </div>

                <div className={`rounded-2xl border p-5 space-y-3 ${darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200'}`}>
                  <h3 className="font-bold text-base">{t.checklistTitle}</h3>
                  <div className="space-y-2 text-sm">
                    {roadmap.checklist.map((c, i) => (
                      <label key={i} className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={c.done}
                          onChange={() => toggleChecklistItem(i)}
                          className="mt-1 accent-emerald-500"
                        />
                        <span className={c.done ? 'line-through opacity-60' : ''}>{c.text}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : centerMode === 'debrief' ? (
            /* -------------------------------------------------------------- */
            /* PAINEL CENTRAL: DEBRIEFING PÓS-ENTREVISTA DA VAGA              */
            /* -------------------------------------------------------------- */
            <div className="max-w-4xl w-full mx-auto px-5 sm:px-10 py-7 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/60 pb-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
                      ● {roadmap.interviewer} • {roadmap.company}
                    </span>
                    {renderOutcomeBadge(debriefForm.finalResult)}
                  </div>
                  <h2 className="text-2xl font-extrabold mt-1 flex items-center gap-2">
                    <ClipboardCheck className="w-6 h-6 text-emerald-400" />
                    <span>{t.debriefTitle}</span>
                  </h2>
                  <p className={`text-xs sm:text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {t.debriefSubtitle}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setScreen('history')}
                    className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${
                      darkMode
                        ? 'bg-[#11182b] border-slate-700 text-indigo-300 hover:bg-slate-800'
                        : 'bg-slate-100 border-slate-300 text-indigo-800 hover:bg-slate-200'
                    }`}
                  >
                    <FolderKanban className="w-3.5 h-3.5" />
                    <span>{t.myJobsBtn}</span>
                  </button>
                  <button
                    onClick={() => setCenterMode('question')}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                  >
                    ← Q{currentQuestion?.number || 1}
                  </button>
                </div>
              </div>

              {/* Formulário Estruturado com as 6 Perguntas de Reflexão */}
              <div className="space-y-5">
                {/* Bloco Superior: Resultado Final & Feedback Recebido (Sim/Não) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* 5. Qual o resultado final? Positivo ou Negativo (ou Em andamento) */}
                  <div
                    className={`rounded-2xl border p-4 space-y-3 ${
                      darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                    }`}
                  >
                    <p className="block text-xs sm:text-sm font-bold">{t.q5FinalResult}</p>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => updateDebrief({ finalResult: 'positive' })}
                        className={`py-2.5 px-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                          debriefForm.finalResult === 'positive'
                            ? 'bg-emerald-700 text-white border-emerald-400 shadow-md shadow-emerald-600/20'
                            : darkMode
                            ? 'bg-[#090e1a] border-slate-700 text-slate-300 hover:border-emerald-500/60'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-emerald-50'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{t.resPositive}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => updateDebrief({ finalResult: 'negative' })}
                        className={`py-2.5 px-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                          debriefForm.finalResult === 'negative'
                            ? 'bg-rose-600 text-white border-rose-400 shadow-md shadow-rose-600/20'
                            : darkMode
                            ? 'bg-[#090e1a] border-slate-700 text-slate-300 hover:border-rose-500/60'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-rose-50'
                        }`}
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                        <span>{t.resNegative}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => updateDebrief({ finalResult: 'pending' })}
                        className={`py-2.5 px-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                          debriefForm.finalResult === 'pending'
                            ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                            : darkMode
                            ? 'bg-[#090e1a] border-slate-700 text-slate-300 hover:border-amber-500/60'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span className="truncate">{t.resPending}</span>
                      </button>
                    </div>
                  </div>

                  {/* 6. Recebeu feedback sobre a entrevista? */}
                  <div
                    className={`rounded-2xl border p-4 space-y-3 ${
                      darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                    }`}
                  >
                    <p className="block text-xs sm:text-sm font-bold">{t.q6ReceivedFeedback}</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => updateDebrief({ receivedFeedback: true })}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                          debriefForm.receivedFeedback
                            ? 'bg-indigo-600 text-white border-indigo-400'
                            : darkMode
                            ? 'bg-[#090e1a] border-slate-700 text-slate-300'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.yesOption}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => updateDebrief({ receivedFeedback: false })}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                          !debriefForm.receivedFeedback
                            ? 'bg-slate-700 text-white border-slate-500'
                            : darkMode
                            ? 'bg-[#090e1a] border-slate-700 text-slate-300'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{t.noOption}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Campo detalhado de Feedback quando "Sim" está selecionado (ou se já houver notas) */}
                {(debriefForm.receivedFeedback || debriefForm.feedbackDetails) && (
                  <div
                    className={`rounded-2xl border p-5 space-y-2 ${
                      darkMode ? 'bg-indigo-950/20 border-indigo-800/60' : 'bg-indigo-50/70 border-indigo-200'
                    }`}
                  >
                    <label htmlFor="f-feedbackDetails" className="block text-xs sm:text-sm font-bold text-indigo-400">
                      {t.feedbackLabel}
                    </label>
                    <textarea
                    id="f-feedbackDetails"
                      rows={3}
                      value={debriefForm.feedbackDetails}
                      onChange={(e) => updateDebrief({ feedbackDetails: e.target.value })}
                      placeholder={t.q6Placeholder}
                      className={`w-full rounded-xl border p-3.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                        darkMode
                          ? 'bg-[#090e1a] border-slate-700 text-slate-100'
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                )}

                {/* 1. Como foi a entrevista? */}
                <div
                  className={`rounded-2xl border p-5 space-y-2.5 ${
                    darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <label htmlFor="f-howWasIt" className="block text-sm font-bold">{t.q1HowWasIt}</label>
                  <textarea
                    id="f-howWasIt"
                    rows={3}
                    value={debriefForm.howWasIt}
                    onChange={(e) => updateDebrief({ howWasIt: e.target.value })}
                    placeholder={t.q1Placeholder}
                    className={`w-full rounded-xl border p-3.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                      darkMode
                        ? 'bg-[#090e1a] border-slate-700 text-slate-100'
                        : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                {/* 2. Qual sua autoavaliação no processo? (Escala 1-5 + Reflexão) */}
                <div
                  className={`rounded-2xl border p-5 space-y-3 ${
                    darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="f-selfEvaluation" className="block text-sm font-bold">{t.q2SelfEval}</label>
                    <span className="text-xs font-bold text-amber-400">
                      {t.ratingLabels[(debriefForm.selfScore || 4) - 1]}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((starVal) => {
                      const active = (debriefForm.selfScore || 4) >= starVal;
                      return (
                        <button
                          key={starVal}
                          type="button"
                          aria-label={`${starVal}/5`}
                          aria-pressed={debriefForm.selfScore === starVal}
                          onClick={() => updateDebrief({ selfScore: starVal })}
                          className={`px-3.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition ${
                            active
                              ? 'bg-amber-500/20 border-amber-400 text-amber-400'
                              : darkMode
                              ? 'bg-[#090e1a] border-slate-800 text-slate-400'
                              : 'bg-slate-100 border-slate-200 text-slate-400'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${active ? 'fill-amber-400 text-amber-400' : ''}`} />
                          <span>{starVal}</span>
                        </button>
                      );
                    })}
                  </div>

                  <textarea
                    id="f-selfEvaluation"
                    rows={3}
                    value={debriefForm.selfEvaluation}
                    onChange={(e) => updateDebrief({ selfEvaluation: e.target.value })}
                    placeholder={t.q2Placeholder}
                    className={`w-full rounded-xl border p-3.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                      darkMode
                        ? 'bg-[#090e1a] border-slate-700 text-slate-100'
                        : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                {/* 3. Faria algo diferente? */}
                <div
                  className={`rounded-2xl border p-5 space-y-2.5 ${
                    darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <label htmlFor="f-doDifferently" className="block text-sm font-bold text-amber-400">{t.q3DoDifferently}</label>
                  <textarea
                    id="f-doDifferently"
                    rows={3}
                    value={debriefForm.doDifferently}
                    onChange={(e) => updateDebrief({ doDifferently: e.target.value })}
                    placeholder={t.q3Placeholder}
                    className={`w-full rounded-xl border p-3.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                      darkMode
                        ? 'bg-[#090e1a] border-slate-700 text-slate-100'
                        : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                {/* 4. Qual sua percepção em relação ao candidato? */}
                <div
                  className={`rounded-2xl border p-5 space-y-2.5 ${
                    darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <label htmlFor="f-candidatePerception" className="block text-sm font-bold">{t.q4CandidatePerception}</label>
                  <textarea
                    id="f-candidatePerception"
                    rows={3}
                    value={debriefForm.candidatePerception}
                    onChange={(e) => updateDebrief({ candidatePerception: e.target.value })}
                    placeholder={t.q4Placeholder}
                    className={`w-full rounded-xl border p-3.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                      darkMode
                        ? 'bg-[#090e1a] border-slate-700 text-slate-100'
                        : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                {/* Barra de Ações do Debriefing: Salvar, Copiar para IA e Exportar .MD */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-8">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        copyTextToClipboard(
                          formatDebriefToMarkdown({ roadmap, debrief: debriefForm })
                        )
                      }
                      className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                        darkMode
                          ? 'bg-[#11182b] border-slate-700 hover:bg-slate-800 text-slate-200'
                          : 'bg-white border-slate-300 hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      <Copy className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{t.copyDebriefAiBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        downloadMarkdownFile(
                          `debriefing-${roadmap.company.toLowerCase().replace(/\s+/g, '-')}.md`,
                          formatDebriefToMarkdown({ roadmap, debrief: debriefForm })
                        )
                      }
                      className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                        darkMode
                          ? 'bg-[#11182b] border-slate-700 hover:bg-slate-800 text-slate-200'
                          : 'bg-white border-slate-300 hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{t.exportDebriefMdBtn}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveDebriefing}
                    className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-emerald-600/20 flex items-center gap-2 transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{t.saveDebriefBtn}</span>
                  </button>
                  <p className="w-full text-right text-xs opacity-80">{t.autosave}</p>
                </div>
              </div>
            </div>
          ) : centerMode === 'rescue' ? (
            /* -------------------------------------------------------------- */
            /* PAINEL CENTRAL: FRASES DE SOCORRO (RESCUE PHRASES)             */
            /* -------------------------------------------------------------- */
            <div className="max-w-4xl w-full mx-auto px-5 sm:px-10 py-7 space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
                    ● {t.webcamZoneNotice}
                  </span>
                  <h2 className="text-2xl font-extrabold mt-1 flex items-center gap-2">
                    <LifeBuoy className="w-6 h-6 text-sky-400" />
                    <span>{t.rescueTitle}</span>
                  </h2>
                  <p className={`text-xs sm:text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {t.rescueSubtitle}
                  </p>
                </div>
                <button
                  onClick={() => setCenterMode('question')}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                >
                  ← Q{currentQuestion?.number || 1}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {roadmap.rescuePhrases.map((rp, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl border-t-2 border-t-sky-400 border p-5 space-y-2 ${
                      darkMode ? 'bg-[#0e1628] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                    }`}
                  >
                    <span className="text-xs font-extrabold uppercase tracking-wider text-sky-400">
                      {rp.situation || t.rescueTitle}
                    </span>
                    <p
                      style={{ fontSize: `${Math.max(18, fontSize - 4)}px` }}
                      className={`font-medium leading-snug ${darkMode ? 'text-white' : 'text-slate-900'}`}
                    >
                      “{rp.phrase}”
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : centerMode === 'avoid' ? (
            /* -------------------------------------------------------------- */
            /* PAINEL CENTRAL: O QUE EVITAR (AVOID VS PREFER)                 */
            /* -------------------------------------------------------------- */
            <div className="max-w-4xl w-full mx-auto px-5 sm:px-10 py-7 space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-extrabold flex items-center gap-2">
                    <AlertTriangle className="w-6 h-6 text-amber-400" />
                    <span>{t.avoidTitle}</span>
                  </h2>
                </div>
                <button
                  onClick={() => setCenterMode('question')}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                >
                  ← Q{currentQuestion?.number || 1}
                </button>
              </div>

              <div
                className={`rounded-2xl border overflow-hidden ${
                  darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead
                      className={`text-xs uppercase tracking-wider ${
                        darkMode ? 'bg-[#131c33] text-slate-300' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <tr>
                        <th className="p-4 text-rose-400">{t.avoidColAvoid}</th>
                        <th className="p-4 text-emerald-400">{t.avoidColPrefer}</th>
                        <th className="p-4">{t.avoidColWhy}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {roadmap.avoidTable.map((row, idx) => (
                        <tr key={idx} className={darkMode ? 'hover:bg-slate-800/30' : 'hover:bg-slate-50'}>
                          <td className="p-4 font-medium text-rose-400">{row.avoid}</td>
                          <td className="p-4 font-semibold text-emerald-400">{row.prefer}</td>
                          <td className={`p-4 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{row.why}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : centerMode === 'ask' ? (
            /* -------------------------------------------------------------- */
            /* PAINEL CENTRAL: QUESTÕES A SEREM FEITAS AO ENTREVISTADOR       */
            /* -------------------------------------------------------------- */
            <div className="max-w-4xl w-full mx-auto px-5 sm:px-10 py-7 space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                    ● {t.webcamZoneNotice}
                  </span>
                  <h2 className="text-2xl font-extrabold mt-1">{t.toAskTitle}</h2>
                  <p className={`text-xs sm:text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {t.toAskSubtitle}
                  </p>
                </div>
                <button
                  onClick={() => setCenterMode('question')}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                >
                  ← Q{currentQuestion?.number || 1}
                </button>
              </div>

              <div className="space-y-4">
                {roadmap.questionsToAsk.map((qAsk, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl border-t-2 border-t-emerald-400 border p-5 flex items-start gap-3.5 ${
                      darkMode ? 'bg-[#0e1526] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                    }`}
                  >
                    <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-indigo-600 text-white shrink-0 mt-1">
                      #{idx + 1}
                    </span>
                    <p
                      style={{ fontSize: `${Math.max(18, fontSize - 4)}px` }}
                      className={`font-medium leading-snug ${darkMode ? 'text-white' : 'text-slate-900'}`}
                    >
                      {qAsk}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* -------------------------------------------------------------- */
            /* PAINEL CENTRAL PADRÃO: FOCUS PROMPTER (FIEL À IMAGEM)          */
            /* -------------------------------------------------------------- */
            <div className="max-w-4xl w-full mx-auto px-5 sm:px-10 py-5 flex-1 flex flex-col justify-between gap-4">
              {currentQuestion && (
                <div className="space-y-4">
                  {/* Linha Webcam Eye-Line Reading Zone + Contador Q1 (1 / 22) */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold tracking-wider uppercase">
                    <div className={`flex items-center gap-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      <span className="w-2 h-2 rounded-full bg-indigo-400" />
                      <span>{t.webcamZoneNotice}</span>
                    </div>
                    <span className={darkMode ? 'text-slate-400' : 'text-slate-600'}>
                      Q{currentQuestion.number} ({currentQIndex + 1} / {roadmap.questions.length})
                    </span>
                  </div>

                  {/* Título da Questão + Badge Dourado PRACTICE TOP 5 */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                          darkMode
                            ? 'bg-indigo-950 text-indigo-300 border border-indigo-700/60'
                            : 'bg-indigo-100 text-indigo-800'
                        }`}
                      >
                        Q{currentQuestion.number}
                      </span>
                      <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight">
                        {currentQuestion.title}
                      </h2>
                    </div>

                    {currentQuestion.top5Rank && (
                      <span className="px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/40">
                        ★ {t.practiceTop5Badge} (#{currentQuestion.top5Rank})
                      </span>
                    )}
                  </div>

                  {/* CARTÃO PRINCIPAL DE LEITURA EM VOZ ALTA (TELEPROMPTER CARD) */}
                  <div className="relative">
                    {/* Barra fina de progresso de rolagem do Teleprompter quando houver texto longo */}
                    {scrollProgress > 0 && (
                      <div className="w-full h-1 bg-slate-800 rounded-t-2xl overflow-hidden">
                        <div
                          className="h-full bg-emerald-400 transition-all duration-150"
                          style={{ width: `${scrollProgress}%` }}
                        />
                      </div>
                    )}

                    <div
                      ref={prompterCardRef}
                      onScroll={handlePrompterScroll}
                      style={{ fontSize: `${fontSize}px` }}
                      className={`max-h-[52dvh] overflow-y-auto rounded-2xl border-t-2 border-t-emerald-400/90 border p-6 sm:p-8 space-y-6 leading-[1.52] font-normal transition-colors ${
                        darkMode
                          ? 'bg-[#0e1526] border-slate-800/90 text-white shadow-[0_10px_40px_rgba(0,0,0,0.45)]'
                          : 'bg-white border-slate-200 text-slate-900 shadow-md'
                      }`}
                    >
                      {currentQuestion.paragraphs.map((para, idx) => (
                        <p key={idx} className="whitespace-pre-line">{para}</p>
                      ))}
                    </div>
                  </div>

                  {/* NOTAS DE COACHING (SLATE / AMBER — IGNORE WHEN READING OUT LOUD) */}
                  {(currentQuestion.watchOut || currentQuestion.followUp) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      {currentQuestion.watchOut && (
                        <div
                          className={`rounded-xl border p-3.5 text-xs sm:text-sm leading-relaxed ${
                            darkMode
                              ? 'bg-amber-950/25 border-amber-700/40 text-amber-200/90'
                              : 'bg-amber-50 border-amber-300 text-amber-950'
                          }`}
                        >
                          <span className="block text-xs font-extrabold uppercase tracking-wider text-amber-400 mb-1">
                            {t.coachingWatchOut}
                          </span>
                          <span className="whitespace-pre-line">{currentQuestion.watchOut}</span>
                        </div>
                      )}

                      {currentQuestion.followUp && (
                        <div
                          className={`rounded-xl border p-3.5 text-xs sm:text-sm leading-relaxed ${
                            darkMode
                              ? 'bg-slate-800/40 border-slate-700/70 text-slate-300'
                              : 'bg-slate-100 border-slate-300 text-slate-700'
                          }`}
                        >
                          <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                            {t.coachingFollowUp}
                          </span>
                          <span className="whitespace-pre-line">{currentQuestion.followUp}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Rodapé Central: Botões Anterior / Próxima + Dica de Setas */}
              <div className="pt-3 border-t border-slate-800/50 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => selectQuestionByIndex(currentQIndex - 1)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition ${
                    darkMode
                      ? 'bg-[#10182b] hover:bg-slate-800 border-slate-700 text-slate-200'
                      : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{t.prevBtn}</span>
                </button>

                <span className={`hidden md:inline text-xs font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {t.tipArrows}
                </span>

                <div className="flex items-center gap-2 pr-14 sm:pr-16">
                  <button
                    onClick={() => selectQuestionByIndex(currentQIndex + 1)}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition"
                  >
                    <span>{t.nextBtn}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Botão Flutuante de Edição Rápida (Canto Inferior Direito, fiel à imagem) */}
          {centerMode === 'question' && viewLayout === 'prompter' && (
            <button
              onClick={openQuickEdit}
              title={t.editModalTitle}
              aria-label={t.editModalTitle}
              className="fixed bottom-5 right-5 z-30 w-12 h-12 rounded-full bg-white text-slate-900 hover:bg-slate-100 shadow-xl border border-slate-200 flex items-center justify-center transition transform hover:scale-105"
            >
              <Edit3 className="w-5 h-5" />
            </button>
          )}
        </main>
      </div>

      {/* ==================================================================== */}
      {/* MODAL: DETALHES DA VAGA E EXIGÊNCIAS PRINCIPAIS                      */}
      {/* ==================================================================== */}
      {showRoleModal && (
        <Modal label={t.roleDetailsTitle} onClose={() => setShowRoleModal(false)} className={`max-w-lg rounded-3xl border p-6 space-y-4 shadow-2xl ${
              darkMode ? 'bg-[#0d1323] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">{t.roleDetailsTitle}</h3>
              <button onClick={() => setShowRoleModal(false)} aria-label={t.close} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-sm">
              <p><strong>{t.interviewerLabel}:</strong> {roadmap.interviewer} ({roadmap.company})</p>
              <p><strong>{t.roleLabel}:</strong> {roadmap.role}</p>
              <p><strong>{t.whenLabel}:</strong> {roadmap.when}</p>
              <p><strong>{t.formatLabel}:</strong> {roadmap.format}</p>
              {roadmap.summaryOneLine && (
                <p className={`p-3 rounded-xl border text-xs leading-relaxed ${darkMode ? 'bg-[#090e1a] border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  {roadmap.summaryOneLine}
                </p>
              )}
              {roadmap.topThreeReqs?.length > 0 && (
                <div>
                  <strong className="block text-xs uppercase tracking-wider text-indigo-400 mb-1.5">
                    {t.reqsLabel}
                  </strong>
                  <ul className="list-disc pl-5 space-y-1 text-xs">
                    {roadmap.topThreeReqs.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}
              {roadmap.coreProof && (
                <p className="text-xs text-emerald-400 pt-1">
                  <strong>{t.proofLabel}:</strong> {roadmap.coreProof}
                </p>
              )}
            </div>
        </Modal>
      )}

      {/* ==================================================================== */}
      {/* MODAL: EDIÇÃO RÁPIDA DA QUESTÃO ATUAL + EXPORTAR .MD                 */}
      {/* ==================================================================== */}
      {showEditModal && (
        <Modal label={t.editModalTitle} onClose={() => setShowEditModal(false)} className={`max-w-2xl rounded-3xl border p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto ${
              darkMode ? 'bg-[#0d1323] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">{t.editModalTitle} (Q{currentQuestion?.number})</h3>
              <button onClick={() => setShowEditModal(false)} aria-label={t.close} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-3">
                <label htmlFor="e-title" className="block text-xs font-semibold text-slate-400 mb-1">{t.fQuestion}</label>
                <input
                  id="e-title"
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                    darkMode ? 'bg-[#090e1a] border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
              <div>
                <label htmlFor="e-targetSec" className="block text-xs font-semibold text-slate-400 mb-1">{t.fTarget}</label>
                <input
                  id="e-targetSec"
                  type="number"
                  value={editForm.targetSec}
                  onChange={(e) => setEditForm({ ...editForm, targetSec: Number(e.target.value) })}
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
                    darkMode ? 'bg-[#090e1a] border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="e-body" className="block text-xs font-semibold text-slate-400 mb-1">
                {t.fBody}
              </label>
              <textarea
                  id="e-body"
                aria-invalid={editError}
                aria-describedby={editError ? 'e-body-error' : undefined}
                rows={6}
                value={editForm.body}
                onChange={(e) => { setEditForm({ ...editForm, body: e.target.value }); setEditError(false); }}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none leading-relaxed ${
                  darkMode ? 'bg-[#090e1a] border-slate-700' : 'bg-slate-50 border-slate-300'
                }`}
              />
              {editError && <p id="e-body-error" role="alert" className="mt-1 text-xs font-semibold text-rose-400">{t.emptyAnswer}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="e-watchOut" className="block text-xs font-semibold text-amber-400 mb-1">{t.fWatch}</label>
                <textarea
                  id="e-watchOut"
                  rows={2}
                  value={editForm.watchOut}
                  onChange={(e) => setEditForm({ ...editForm, watchOut: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                    darkMode ? 'bg-[#090e1a] border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
              <div>
                <label htmlFor="e-followUp" className="block text-xs font-semibold text-slate-400 mb-1">{t.fFollow}</label>
                <textarea
                  id="e-followUp"
                  rows={2}
                  value={editForm.followUp}
                  onChange={(e) => setEditForm({ ...editForm, followUp: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
                    darkMode ? 'bg-[#090e1a] border-slate-700' : 'bg-slate-50 border-slate-300'
                  }`}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                onClick={() =>
                  downloadMarkdownFile(
                    `roteiro-${roadmap.company.toLowerCase().replace(/\s+/g, '-')}.md`,
                    serializeRoadmapToMarkdown(roadmap)
                  )
                }
                className="px-3.5 py-2 rounded-xl border border-indigo-500/40 text-indigo-400 hover:bg-indigo-500/10 text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.exportMdBtn}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                >
                  {t.cancel}
                </button>
                <button
                  onClick={saveQuickEdit}
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                >
                  {t.saveChanges}
                </button>
              </div>
            </div>
        </Modal>
      )}
    </div>
  );
}