import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { editQuestion, toEditForm, toggleChecklistItem as toggleItem, type EditForm } from '../../casos/editScript';
import { checkFile, demoRoadmap, importScript } from '../../casos/importScript';
import { deleteJob, duplicateJob } from '../../casos/manageJobs';
import { filterQuestions, questionAt, wrapIndex } from '../../casos/practice';
import { filterJobs, historyInsights as insights } from '../../casos/reviewHistory';
import { saveJobs } from '../../casos/saveJobs';
import { texts, type Lang } from '../../conteudo/i18n';
import { DEMO_SCRIPT_MD } from '../../conteudo/templates';
import { upsertJob, type Job } from '../../dominio/jobs';
import { createEmptyDebrief, type Debrief, type ImportReport, type Roadmap } from '../../dominio/roadmap';
import type { OutputPort } from '../../portas/output';
import type { StoragePort } from '../../portas/storage';
import { useAutoScroll } from './useAutoScroll';
import { useShortcuts } from './useShortcuts';
import { useTimer } from './useTimer';
import { useToast } from './useToast';

export type Screen = 'setup' | 'dashboard' | 'history';
export type CenterMode = 'question' | 'ask' | 'rescue' | 'avoid' | 'debrief';
export type SidebarTab = 'all' | 'top5' | 'ask' | 'rescue';

const newId = () => `job_${crypto.randomUUID()}`;

// Estado das telas. As regras ficam em src/casos; aqui elas são ligadas ao React e às portas.
export function useStudio({ storage, output }: { storage: StoragePort; output: OutputPort }) {
  const [initial] = useState(storage.load);
  const firstJob = initial.store.jobs.find(j => j.id === initial.store.activeJobId);

  // Preferências
  const [lang, setLang] = useState<Lang>(initial.store.lang as Lang);
  const [darkMode, setDarkMode] = useState(initial.store.darkMode);
  const t = useMemo(() => texts(lang), [lang]);

  // Vagas salvas e a que está aberta
  const [screen, setScreen] = useState<Screen>(initial.store.jobs.length ? 'dashboard' : 'setup');
  const [jobsList, setJobsList] = useState<Job[]>(initial.store.jobs);
  const [activeJobId, setActiveJobId] = useState(initial.store.activeJobId);
  const [roadmap, setRoadmap] = useState<Roadmap>(() => firstJob?.roadmap ?? demoRoadmap());
  const [debriefForm, setDebriefForm] = useState<Debrief>(() => firstJob?.debrief ?? createEmptyDebrief());
  const [saveFailed, setSaveFailed] = useState(false);
  const [damaged, setDamaged] = useState(initial.damaged);
  const [backup, setBackup] = useState(storage.readBackup);

  // Treino
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('all');
  const [centerMode, setCenterMode] = useState<CenterMode>('question');
  const [viewLayout, setViewLayout] = useState<'prompter' | 'full'>('prompter');
  const [searchQuery, setSearchQuery] = useState('');
  const [autoResetTimer, setAutoResetTimer] = useState(true);
  const [showCoreBanner, setShowCoreBanner] = useState(true);
  const [fontSize, setFontSize] = useState(26);
  const [mobileList, setMobileList] = useState(false);
  const [mobileOptions, setMobileOptions] = useState(false);

  // Janelas e importação
  const [pastedMdText, setPastedMdText] = useState('');
  const [importMethod, setImportMethod] = useState<'upload' | 'paste'>('upload');
  const [importReport, setImportReport] = useState<ImportReport | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editError, setEditError] = useState(false);
  const [editForm, setEditForm] = useState<EditForm>({ title: '', targetSec: 60, body: '', watchOut: '', followUp: '' });
  const [confirmAction, setConfirmAction] = useState<null | { kind: 'delete'; jobId: string } | { kind: 'wipe' }>(null);
  const [historyFilter, setHistoryFilter] = useState('all'); // 'all' | 'positive' | 'negative' | 'pending'

  const searchInputRef = useRef<HTMLInputElement>(null);
  const { toastMsg, triggerToast } = useToast();
  const { timerSec, timerRunning, toggleTimer, restartTimer, resetTimer } = useTimer();
  const { resetScroll, ...scroll } = useAutoScroll(viewLayout === 'prompter' && centerMode === 'question');

  // Informa se deu certo, para a tela nunca dizer "salvo" sem ter salvo.
  const save = (jobs: Job[], activeId: string) => {
    const result = saveJobs(storage, { jobs, activeJobId: activeId, lang, darkMode }, damaged);
    if (result !== 'blocked') setSaveFailed(result === 'failed');
    return result === 'saved';
  };

  const persistJob = (jobId: string, nextRoadmap: Roadmap, nextDebrief: Debrief) => {
    const next = upsertJob(jobsList, jobId, nextRoadmap, nextDebrief, Date.now());
    setJobsList(next);
    return save(next, jobId);
  };

  // Fecha o aviso de dados ilegíveis e grava o que ficou esperando.
  const resolveDamaged = () => {
    const waiting = damaged && !damaged.backedUp;
    setDamaged(null);
    if (waiting && jobsList.length) setSaveFailed(!storage.save({ jobs: jobsList, activeJobId, lang, darkMode }));
  };

  // Só preferências e vaga ativa. O conteúdo é gravado por persistJob, por isso jobsList fica fora das dependências:
  // com ela, cada edição gravaria duas vezes.
  // oxlint-disable react/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(() => {
    document.title = `Moretti Ready · ${t.pageTitle}`;
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
    if (jobsList.length) save(jobsList, activeJobId);
  }, [lang, darkMode, activeJobId]);
  // oxlint-enable react/set-state-in-effect, react-hooks/exhaustive-deps

  // Outra aba mudou os dados: acompanha, para uma aba não apagar o trabalho da outra.
  useEffect(() => storage.onExternalChange(() => {
    const { store, damaged: unreadable } = storage.load();
    setBackup(storage.readBackup());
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
  }), [storage, activeJobId]);

  const handleSelectSavedJob = (job: Job, openInDebrief = false) => {
    setActiveJobId(job.id);
    setRoadmap(job.roadmap);
    setDebriefForm(job.debrief);
    setCurrentQIndex(0);
    resetTimer();
    setViewLayout('prompter');
    setCenterMode(openInDebrief ? 'debrief' : 'question');
    setScreen('dashboard');
  };

  const handleDuplicateJob = (job: Job) => {
    const next = duplicateJob(jobsList, job, newId(), Date.now());
    setJobsList(next);
    if (save(next, activeJobId)) triggerToast(t.dupToast);
  };

  const handleDeleteJob = (jobId: string) => {
    const { jobs, active } = deleteJob(jobsList, activeJobId, jobId);
    setJobsList(jobs);
    setActiveJobId(active?.id ?? '');
    if (!active) {
      setScreen('setup');
    } else if (active.id !== activeJobId) {
      setRoadmap(active.roadmap);
      setDebriefForm(active.debrief);
      setCurrentQIndex(0);
    }
    if (save(jobs, active?.id ?? '')) triggerToast(t.deletedToast);
  };

  const handleWipe = () => {
    const ok = storage.clear();
    setSaveFailed(!ok);
    if (!ok) return;
    setJobsList([]);
    setActiveJobId('');
    setDamaged(null);
    setBackup(null);
    setPastedMdText('');
    setRoadmap(demoRoadmap());
    setDebriefForm(createEmptyDebrief());
    setScreen('setup');
    triggerToast(t.wiped);
  };

  const runConfirmedAction = () => {
    if (!confirmAction) return;
    setConfirmAction(null);
    if (confirmAction.kind === 'wipe') handleWipe();
    else handleDeleteJob(confirmAction.jobId);
  };

  const updateDebrief = (patch: Partial<Debrief>) => {
    const next = { ...debriefForm, ...patch, updatedAt: Date.now() };
    setDebriefForm(next);
    return persistJob(activeJobId, roadmap, next);
  };

  const handleSaveDebriefing = () => {
    if (updateDebrief({})) triggerToast(t.debriefSavedToast);
  };

  const applyMarkdownRoadmap = (md: string) => {
    const result = importScript(md, jobsList, newId);
    if (result.kind === 'rejected') {
      return triggerToast({ fileSize: t.fileSize, noQuestions: t.noQuestionsToast, tooMany: t.tooMany }[result.reason]);
    }
    if (result.kind === 'existing') return handleSelectSavedJob(result.job);

    setActiveJobId(result.jobId);
    setRoadmap(result.roadmap);
    setDebriefForm(result.debrief);
    setCurrentQIndex(0);
    setCenterMode('question');
    setViewLayout('prompter');
    setSidebarTab('all');
    resetTimer();
    setPastedMdText('');
    setScreen('dashboard');
    if (persistJob(result.jobId, result.roadmap, result.debrief)) {
      triggerToast(`${t.openedToast} ${result.roadmap.questions.length}`);
    }
    const { missing, ignored } = result.report;
    if (missing.length || ignored.length) setImportReport(result.report);
  };

  const openDemo = () => applyMarkdownRoadmap(DEMO_SCRIPT_MD);

  const handleFileUpload = async (file: File) => {
    const problem = checkFile(file);
    if (problem) return triggerToast(t[problem]);
    try {
      applyMarkdownRoadmap(await file.text());
    } catch {
      triggerToast(t.fileRead);
    }
  };

  const currentQuestion = useMemo(() => questionAt(roadmap, currentQIndex), [roadmap, currentQIndex]);

  const openQuickEdit = () => {
    if (!currentQuestion) return;
    setEditForm(toEditForm(currentQuestion));
    setEditError(false);
    setShowEditModal(true);
  };

  const saveQuickEdit = () => {
    if (!currentQuestion) return;
    const next = editQuestion(roadmap, currentQIndex, editForm);
    if (!next) return setEditError(true);
    setRoadmap(next);
    setShowEditModal(false);
    if (persistJob(activeJobId, next, debriefForm)) triggerToast(t.updatedToast);
  };

  const toggleChecklistItem = (index: number) => {
    const next = toggleItem(roadmap, index);
    setRoadmap(next);
    persistJob(activeJobId, next, debriefForm);
  };

  // Trocar de pergunta volta o texto ao começo e, se a opção estiver ligada, o cronômetro a 00:00.
  const selectQuestionByIndex = useCallback((index: number) => {
    if (!roadmap?.questions?.length) return;
    setCurrentQIndex(wrapIndex(index, roadmap.questions.length));
    setMobileList(false);
    setCenterMode('question');
    resetScroll();
    if (autoResetTimer) restartTimer();
  }, [roadmap, autoResetTimer, resetScroll, restartTimer]);

  const next = useCallback(() => selectQuestionByIndex(currentQIndex + 1), [selectQuestionByIndex, currentQIndex]);
  const previous = useCallback(() => selectQuestionByIndex(currentQIndex - 1), [selectQuestionByIndex, currentQIndex]);
  const search = useCallback(() => searchInputRef.current?.focus(), []);
  useShortcuts(screen === 'dashboard', { toggleTimer, resetTimer, next, previous, search });

  const copyTextToClipboard = async (text: string) => {
    triggerToast((await output.copy(text)) ? t.copiedToast : t.copyFailed);
  };
  const downloadMarkdownFile = output.download;
  const downloadUnreadable = (raw: string) => output.download('moretti-ready-copia.txt', raw);

  const historyInsights = useMemo(() => insights(jobsList), [jobsList]);
  const filteredJobsHistory = useMemo(() => filterJobs(jobsList, historyFilter), [jobsList, historyFilter]);
  const filteredQuestions = useMemo(() => filterQuestions(roadmap, sidebarTab, searchQuery), [roadmap, sidebarTab, searchQuery]);

  return {
    t, lang, setLang, darkMode, setDarkMode, screen, setScreen, toastMsg,
    jobsList, activeJobId, roadmap, saveFailed, damaged, resolveDamaged, backup, downloadUnreadable,
    handleSelectSavedJob, handleDuplicateJob, confirmAction, setConfirmAction, runConfirmedAction,
    historyInsights, filteredJobsHistory, historyFilter, setHistoryFilter,
    importMethod, setImportMethod, pastedMdText, setPastedMdText, applyMarkdownRoadmap, openDemo, handleFileUpload, importReport, setImportReport,
    currentQuestion, currentQIndex, selectQuestionByIndex, filteredQuestions, searchQuery, setSearchQuery, searchInputRef,
    sidebarTab, setSidebarTab, centerMode, setCenterMode, viewLayout, setViewLayout, fontSize, setFontSize,
    mobileList, setMobileList, mobileOptions, setMobileOptions, toggleChecklistItem,
    timerSec, timerRunning, toggleTimer, resetTimer, autoResetTimer, setAutoResetTimer, ...scroll,
    showCoreBanner, setShowCoreBanner, showRoleModal, setShowRoleModal,
    showEditModal, setShowEditModal, openQuickEdit, saveQuickEdit, editForm, setEditForm, editError, setEditError,
    debriefForm, updateDebrief, handleSaveDebriefing, copyTextToClipboard, downloadMarkdownFile
  };
}

export type Studio = ReturnType<typeof useStudio>;
