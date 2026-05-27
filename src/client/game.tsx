import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { navigateTo } from '@devvit/web/client';

export const App = () => {
  return (
    <div className="flex relative flex-col justify-center items-center min-h-screen gap-4 bg-[#0b1b2b] text-[#e8eff7] p-4">
      <div className="w-full max-w-[760px] rounded-2xl border border-[#2b435b] bg-[#13283d] p-5">
        <h1 className="text-2xl font-bold">La Gazzetta di Kyiv — Briefing Console</h1>
        <p className="text-[#9db1c6] mt-2">Where capital goes, energy flows.</p>
        <div className="mt-4 grid gap-3">
          <div className="rounded-xl border border-[#2b435b] p-3">
            <h2 className="font-semibold text-[#e2b13c]">Post standard</h2>
            <p className="text-sm text-[#c8d6e6]">Hook, Actors, Claim, Contradiction, 24-72h path, Invalidation, Evidence links.</p>
          </div>
          <div className="rounded-xl border border-[#2b435b] p-3">
            <h2 className="font-semibold text-[#e2b13c]">Doctrine</h2>
            <p className="text-sm text-[#c8d6e6]">It’s hard to create simple. Big picture over small one. Where capital goes, energy flows.</p>
          </div>
        </div>
        <div className="mt-5 flex gap-3 flex-wrap">
          <button className="bg-[#e2b13c] text-[#0b1b2b] px-4 py-2 rounded-full font-semibold" onClick={() => navigateTo('https://pureciclismo.github.io/gazzetta-di-kyiv/')}>Homepage</button>
          <button className="bg-[#e2b13c] text-[#0b1b2b] px-4 py-2 rounded-full font-semibold" onClick={() => navigateTo('https://pureciclismo.github.io/gazzetta-di-kyiv/data.html')}>Data Desk</button>
          <button className="bg-[#e2b13c] text-[#0b1b2b] px-4 py-2 rounded-full font-semibold" onClick={() => navigateTo('https://pureciclismo.github.io/gazzetta-di-kyiv/capital.html')}>Capital</button>
        </div>
      </div>
      <footer className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3 text-[0.8em] text-gray-600 dark:text-gray-400">
        <button
          className="cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors"
          onClick={() => navigateTo('https://developers.reddit.com/docs')}
        >
          Docs
        </button>
        <span className="text-gray-300 dark:text-gray-600">|</span>
        <button
          className="cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors"
          onClick={() => navigateTo('https://www.reddit.com/r/Devvit')}
        >
          r/Devvit
        </button>
        <span className="text-gray-300 dark:text-gray-600">|</span>
        <button
          className="cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors"
          onClick={() => navigateTo('https://discord.com/invite/R7yu2wh9Qz')}
        >
          Discord
        </button>
      </footer>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
