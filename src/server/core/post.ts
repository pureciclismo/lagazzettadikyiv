import { context, reddit } from '@devvit/web/server';

const welcomeBody = `What happened
La Gazzetta di Kyiv is being upgraded into a Narrative Intelligence Operating System (NIOS): every cycle now maps actors, incentives, contradictions, and cross-asset transmission before publishing conclusions.

What the market believes
Consensus still treats many macro moves as isolated headlines, not as coordinated narrative flows.

What may actually be happening
Narratives are repricing assets faster than fundamentals in key windows (energy, rates, AI concentration, geopolitical risk), and second-order effects are underpriced.

Retail positioning lens (24–72h)
- Keep thesis + invalidation explicit before taking risk.
- Prefer staged ETF entries and defined-risk options structures.
- Reduce one-way concentration into policy/event clusters.

Invalidation conditions
If headline-share acceleration fades and cross-source confirmation weakens across two cycles, downgrade conviction.

Confidence
Medium-High (subject to regime drift).
`;

export const createPost = async () => {
  return await reddit.submitPost({
    subredditName: context.subredditName,
    title: 'NIOS Upgrade: Narrative Intelligence Operating System Is Live',
    text: welcomeBody,
  });
};
