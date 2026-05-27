import './index.css';

import { navigateTo } from '@devvit/web/client';
import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => {
  return (
    <div className="flex relative flex-col justify-center items-center min-h-screen gap-4 bg-[#0b1b2b] text-[#e8eff7]">
      <div className="w-[88%] max-w-[540px] rounded-2xl border border-[#2b435b] bg-[#13283d] p-5">
        <h1 className="text-2xl font-bold text-center">La Gazzetta di Kyiv</h1>
        <p className="text-sm text-center text-[#9db1c6] mt-2">
          Narrative intelligence where geopolitics meets capital allocation.
        </p>
        <div className="mt-4 text-sm space-y-1 text-[#c8d6e6]">
          <p>• Actors, claims, contradiction maps</p>
          <p>• 24–72h scenario with probability + invalidation</p>
          <p>• Evidence-linked capital flow interpretation</p>
        </div>
        <div className="flex items-center justify-center mt-5">
          <button
            className="flex items-center justify-center bg-[#e2b13c] text-[#0b1b2b] w-auto h-10 rounded-full cursor-pointer transition-colors px-4 hover:bg-[#f0c55f] font-semibold"
            onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
          >
            Open Briefing Deck
          </button>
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
    <Splash />
  </StrictMode>
);
