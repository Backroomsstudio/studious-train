import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Presenter } from './Presenter';

const root = document.getElementById('root');
if (!root) throw new Error('Manca #root in index.html');
createRoot(root).render(
  <StrictMode>
    <Presenter />
  </StrictMode>,
);
