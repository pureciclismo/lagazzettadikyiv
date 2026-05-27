import { context, reddit } from '@devvit/web/server';

const welcomeBody = `What happened
A review cycle is being launched to study how leading macroeconomics-focused finance creators structure evidence, frame claims, and explain asset moves.

Why it matters
The objective is to improve editorial clarity and analytical consistency for readers, users, viewers, and customers while keeping reporting neutral and verifiable.

What to watch next
- Transcript sample quality and source diversity
- Which presentation patterns improve comprehension without oversimplifying
- How demand-side signals are defined, measured, and tested over the next 24–72 hours

Uncertainty
Findings are preliminary until transcript coverage is broad enough to avoid single-source bias.
`;

export const createPost = async () => {
  return await reddit.submitPost({
    subredditName: context.subredditName,
    title: 'Editorial Methods Review: Macro Transcript Analysis Plan',
    text: welcomeBody,
  });
};
