import { createRoot } from 'react-dom/client';
import { browserOutput } from './adaptadores/browserOutput';
import { browserStorage } from './adaptadores/browserStorage';
import App from './tela/App';
import './tela/index.css';

createRoot(document.getElementById('root')!).render(<App storage={browserStorage} output={browserOutput} />);
