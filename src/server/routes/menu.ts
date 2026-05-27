import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { createPost } from '../core/post';
import { publishOpsReport, publishShortNow, getPostingStatus, publishHeartbeat } from '../core/reddit-ops';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const post = await createPost();

    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Failed to create post',
      },
      400
    );
  }
});

menu.post('/post-now-short-report', async (c) => {
  try {
    const { post } = await publishShortNow(context.subredditName);
    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
        showToast: 'Short macro report posted',
      },
      200
    );
  } catch (error) {
    console.error(`Error posting short report: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Failed to post short report',
      },
      400
    );
  }
});

menu.post('/post-status', async (c) => {
  try {
    const s = await getPostingStatus(context.subredditName);
    return c.json<UiResponse>(
      {
        navigateTo: s.latestPostUrl ?? `https://reddit.com/r/${context.subredditName}`,
        showToast: s.hasRecentMacroRadar ? `Latest Macro Radar: ${s.latestPostId}` : 'No Macro Radar post found yet',
      },
      200
    );
  } catch (error) {
    console.error(`Error checking post status: ${error}`);
    return c.json<UiResponse>({ showToast: 'Failed to check post status' }, 400);
  }
});

menu.post('/post-heartbeat', async (c) => {
  try {
    const { post } = await publishHeartbeat(context.subredditName);
    return c.json<UiResponse>({ navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`, showToast: 'Heartbeat posted' }, 200);
  } catch (error) {
    console.error(`Error heartbeat post: ${error}`);
    return c.json<UiResponse>({ showToast: 'Failed heartbeat post' }, 400);
  }
});

menu.post('/ops-run-and-post', async (c) => {
  try {
    const { post } = await publishOpsReport(context.subredditName);

    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
        showToast: 'Ops report generated and posted',
      },
      200
    );
  } catch (error) {
    console.error(`Error running ops report: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Failed to run ops report',
      },
      400
    );
  }
});
