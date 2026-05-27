import { Hono } from 'hono';
import type { OnAppInstallRequest, TriggerResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { createPost } from '../core/post';
import { publishHeartbeat } from '../core/reddit-ops';

export const triggers = new Hono();

triggers.post('/on-app-install', async (c) => {
  const input = await c.req.json<OnAppInstallRequest>();
  try {
    const post = await createPost();
    return c.json<TriggerResponse>({
      status: 'success',
      message: `Welcome post created in r/${context.subredditName} id=${post.id} (trigger: ${input.type})`,
    }, 200);
  } catch (errorA) {
    console.error(`Create post failed, trying heartbeat fallback: ${errorA}`);
    try {
      const hb = await publishHeartbeat(context.subredditName);
      return c.json<TriggerResponse>({
        status: 'success',
        message: `Heartbeat post created in r/${context.subredditName} id=${hb.post.id} (trigger: ${input.type})`,
      }, 200);
    } catch (errorB) {
      console.error(`Heartbeat fallback failed: ${errorB}`);
      return c.json<TriggerResponse>({
        status: 'error',
        message: 'Failed to create both welcome and heartbeat post',
      }, 400);
    }
  }
});
