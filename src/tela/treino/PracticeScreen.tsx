import { Edit3 } from 'lucide-react';
import Overlays from '../comum/Overlays';
import { useStudioContext } from '../estado/StudioContext';
import AskPanel from './AskPanel';
import AvoidPanel from './AvoidPanel';
import CoreBanner from './CoreBanner';
import DebriefPanel from './DebriefPanel';
import EditModal from './EditModal';
import FullScript from './FullScript';
import PrompterPanel from './PrompterPanel';
import QuestionList from './QuestionList';
import RescuePanel from './RescuePanel';
import RoleModal from './RoleModal';
import StudioHeader from './StudioHeader';

function Panel() {
  const { viewLayout, centerMode } = useStudioContext();
  if (viewLayout === 'full') return <FullScript />;
  switch (centerMode) {
    case 'debrief': return <DebriefPanel />;
    case 'rescue': return <RescuePanel />;
    case 'avoid': return <AvoidPanel />;
    case 'ask': return <AskPanel />;
    default: return <PrompterPanel />;
  }
}

// Tela de treino.
export default function PracticeScreen() {
  const { t, darkMode, centerMode, viewLayout, showRoleModal, showEditModal, openQuickEdit } = useStudioContext();
  return (
    <div
      className={`h-dvh flex flex-col overflow-hidden transition-colors duration-200 ${
        darkMode ? 'bg-[#070b14] text-slate-100' : 'bg-[#f4f6fb] text-slate-900'
      }`}
    >
      <Overlays />
      <StudioHeader />
      <CoreBanner />
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        <QuestionList />
        <main className="flex-1 overflow-y-auto relative flex flex-col">
          <Panel />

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
      {showRoleModal && <RoleModal />}
      {showEditModal && <EditModal />}
    </div>
  );
}
