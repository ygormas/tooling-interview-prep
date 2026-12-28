import type { OutputPort } from '../portas/output';
import type { StoragePort } from '../portas/storage';
import { StudioContext } from './estado/StudioContext';
import { useStudio } from './estado/useStudio';
import HistoryScreen from './historico/HistoryScreen';
import SetupScreen from './inicio/SetupScreen';
import PracticeScreen from './treino/PracticeScreen';

const SCREENS = { setup: SetupScreen, history: HistoryScreen, dashboard: PracticeScreen };

export default function App(ports: { storage: StoragePort; output: OutputPort }) {
  const studio = useStudio(ports);
  const Screen = SCREENS[studio.screen];
  return (
    <StudioContext value={studio}>
      <Screen />
    </StudioContext>
  );
}
