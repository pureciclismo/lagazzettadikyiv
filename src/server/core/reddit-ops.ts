import { context, reddit, redis } from '@devvit/web/server';

type PostInsight = {
  id: string;
  title: string;
  author: string;
  score: number;
  comments: number;
  createdAt: Date;
  permalink: string;
  engagement: number;
};

type OpsReport = {
  generatedAtIso: string;
  subreddit: string;
  sampleSize: number;
  avgScore: number;
  avgComments: number;
  avgEngagement: number;
  topThemes: string[];
  notablePosts: PostInsight[];
  interpretation: string[];
};

type ShortReport = {
  title: string;
  body: string;
};

const STOPWORDS = new Set([
  'the','and','for','with','that','this','from','are','was','were','will','have','has','had','you','your','about','into','over','under','more','than','what','when','where','how','why','our','out','new','not','all','can','just','but','their','they','them','its','it','a','an','to','of','in','on','at','by','as','is','be','or'
]);

const tokenize = (value: string): string[] => {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 4 && !STOPWORDS.has(word));
};

const buildThemeList = (titles: string[], maxThemes = 6): string[] => {
  const counts = new Map<string, number>();

  for (const title of titles) {
    for (const token of tokenize(title)) {
      counts.set(token, (counts.get(token) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxThemes)
    .map(([token, count]) => `${token} (${count})`);
};

export const collectAndInterpretSubreddit = async (
  subredditName: string,
  limit = 25
): Promise<OpsReport> => {
  const posts = await reddit.getNewPosts({ subredditName, limit }).all();

  const normalized: PostInsight[] = posts.map((post) => {
    const score = post.score ?? 0;
    const comments = post.numberOfComments ?? 0;

    return {
      id: post.id,
      title: post.title,
      author: post.authorName ?? 'unknown',
      score,
      comments,
      createdAt: post.createdAt,
      permalink: `https://reddit.com${post.permalink}`,
      engagement: score + comments * 2,
    };
  });

  const sampleSize = normalized.length;
  const totalScore = normalized.reduce((acc, post) => acc + post.score, 0);
  const totalComments = normalized.reduce((acc, post) => acc + post.comments, 0);
  const totalEngagement = normalized.reduce((acc, post) => acc + post.engagement, 0);
  const ranked = [...normalized].sort((a, b) => b.engagement - a.engagement);
  const topThemes = buildThemeList(normalized.map((post) => post.title));

  const avgScore = sampleSize > 0 ? totalScore / sampleSize : 0;
  const avgComments = sampleSize > 0 ? totalComments / sampleSize : 0;
  const avgEngagement = sampleSize > 0 ? totalEngagement / sampleSize : 0;

  const interpretation: string[] = [];
  if (sampleSize === 0) {
    interpretation.push('No recent posts found in sample window. Increase activity cadence or broaden sourcing.');
  } else {
    interpretation.push(`Engagement baseline is ${avgEngagement.toFixed(1)} per post across ${sampleSize} recent posts.`);
    interpretation.push(
      avgComments >= 10
        ? 'Discussion depth is healthy: comments are strong relative to volume.'
        : 'Discussion depth is limited: prompt explicit questions to drive comments.'
    );
    interpretation.push(
      topThemes.length > 0
        ? `Theme momentum currently favors: ${topThemes.slice(0, 3).join(', ')}.`
        : 'No dominant repeated themes detected yet.'
    );
  }

  return {
    generatedAtIso: new Date().toISOString(),
    subreddit: subredditName,
    sampleSize,
    avgScore,
    avgComments,
    avgEngagement,
    topThemes,
    notablePosts: ranked.slice(0, 5),
    interpretation,
  };
};

export const formatOpsReportMarkdown = (report: OpsReport): string => {
  const lines: string[] = [];
  lines.push(`## La Gazzetta di Kyiv - Reddit Operations Report`);
  lines.push('');
  lines.push(`Generated: ${report.generatedAtIso}`);
  lines.push(`Subreddit: r/${report.subreddit}`);
  lines.push(`Sample size: ${report.sampleSize} recent posts`);
  lines.push('');
  lines.push('### Metrics');
  lines.push(`- Avg score: ${report.avgScore.toFixed(2)}`);
  lines.push(`- Avg comments: ${report.avgComments.toFixed(2)}`);
  lines.push(`- Avg engagement index: ${report.avgEngagement.toFixed(2)}`);
  lines.push('');
  lines.push('### Top themes');
  if (report.topThemes.length === 0) {
    lines.push('- No stable theme detected');
  } else {
    for (const theme of report.topThemes) {
      lines.push(`- ${theme}`);
    }
  }
  lines.push('');
  lines.push('### Interpretation');
  for (const insight of report.interpretation) {
    lines.push(`- ${insight}`);
  }
  lines.push('');
  lines.push('### Notable posts');
  if (report.notablePosts.length === 0) {
    lines.push('- None in sample');
  } else {
    for (const post of report.notablePosts) {
      lines.push(`- [${post.title}](${post.permalink}) by u/${post.author} | score ${post.score} | comments ${post.comments} | engagement ${post.engagement}`);
    }
  }
  return lines.join('\n');
};

export const buildShortReport = (report: OpsReport): ShortReport => {
  const top = report.topThemes.slice(0, 3).join(', ') || 'no dominant theme';
  const lead = report.notablePosts[0];
  const leadLine = lead
    ? `Lead story: ${lead.title.slice(0, 90)} (${lead.score}⬆ / ${lead.comments}💬).`
    : 'Lead story: no strong signal yet.';
  const title = `Macro Radar (${new Date().toISOString().slice(11,16)} UTC)`;
  const body = [
    `Main stories in play: ${top}.`,
    `Regime: engagement ${report.avgEngagement.toFixed(1)} | comments ${report.avgComments.toFixed(1)}.`,
    `Controversy lens: narrative conflict is rising when comments outpace score growth.`,
    `Capital path (24–72h): risk-beta repricing likely if discussion velocity persists; invalidation = abrupt engagement collapse.`,
    leadLine,
  ].join('\n');
  return { title, body };
};

export const publishOpsReport = async (subredditName?: string) => {
  const targetSubreddit = subredditName ?? context.subredditName;
  const report = await collectAndInterpretSubreddit(targetSubreddit);
  const body = formatOpsReportMarkdown(report);

  const created = await reddit.submitPost({
    subredditName: targetSubreddit,
    title: `Ops Report: r/${targetSubreddit} - ${new Date().toISOString().slice(0, 10)}`,
    text: body,
  });
  await redis.set('last_post_id', created.id);
  await redis.set('last_post_url', `https://reddit.com/r/${targetSubreddit}/comments/${created.id}`);
  await redis.set('last_post_kind', 'ops_report');
  await redis.set('last_post_ts', new Date().toISOString());
  await redis.set('last_publish_ok', 'true');
  await redis.set('last_publish_error', '');

  return {
    report,
    post: created,
  };
};

export const publishShortNow = async (subredditName?: string) => {
  const targetSubreddit = subredditName ?? context.subredditName;
  const report = await collectAndInterpretSubreddit(targetSubreddit, 40);
  const short = buildShortReport(report);

  // soft dedupe: if we already posted Macro Radar recently with same body prefix, skip posting
  const recent = await reddit.getNewPosts({ subredditName: targetSubreddit, limit: 15 }).all();
  const bodyPrefix = short.body.slice(0, 120);
  const dupe = recent.find((p) => {
    const maybeSelftext = (p as unknown as { selftext?: string }).selftext ?? '';
    return (p.title || '').startsWith('Macro Radar') && maybeSelftext.slice(0, 120) === bodyPrefix;
  });
  if (dupe) {
    const dupeUrl = `https://reddit.com/r/${targetSubreddit}/comments/${dupe.id}`;
    await redis.set('last_post_id', dupe.id);
    await redis.set('last_post_url', dupeUrl);
    await redis.set('last_post_kind', 'macro_radar_dupe');
    await redis.set('last_post_ts', new Date().toISOString());
    return { report, short, skipped: true, post: { id: dupe.id } as unknown as { id: string } };
  }

  const post = await reddit.submitPost({
    subredditName: targetSubreddit,
    title: short.title,
    text: short.body,
  });
  await redis.set('last_post_id', post.id);
  await redis.set('last_post_url', `https://reddit.com/r/${targetSubreddit}/comments/${post.id}`);
  await redis.set('last_post_kind', 'macro_radar');
  await redis.set('last_post_ts', new Date().toISOString());
  return { report, post, short, skipped: false };
};

export const publishHeartbeat = async (subredditName?: string) => {
  const targetSubreddit = subredditName ?? context.subredditName;
  const ts = new Date().toISOString();
  const post = await reddit.submitPost({
    subredditName: targetSubreddit,
    title: `Ops Heartbeat ${ts.slice(11,16)} UTC`,
    text: `Autonomous lane heartbeat. Generated at ${ts}.`,
  });
  await redis.set('last_post_id', post.id);
  await redis.set('last_post_url', `https://reddit.com/r/${targetSubreddit}/comments/${post.id}`);
  await redis.set('last_post_kind', 'heartbeat');
  await redis.set('last_post_ts', ts);
  await redis.set('last_publish_ok', 'true');
  await redis.set('last_publish_error', '');
  return { post };
};

export const getPostingStatus = async (subredditName?: string) => {
  const targetSubreddit = subredditName ?? context.subredditName;
  const [lastId, lastUrl, lastKind, lastTs] = await Promise.all([
    redis.get('last_post_id'),
    redis.get('last_post_url'),
    redis.get('last_post_kind'),
    redis.get('last_post_ts'),
  ]);
  if (lastId && lastUrl) {
    return {
      subreddit: targetSubreddit,
      hasRecentMacroRadar: true,
      latestPostId: String(lastId),
      latestPostTitle: String(lastKind ?? 'unknown'),
      latestPostUrl: String(lastUrl),
      checkedAt: new Date().toISOString(),
      lastPostTs: String(lastTs ?? ''),
    };
  }

  const recent = await reddit.getNewPosts({ subredditName: targetSubreddit, limit: 20 }).all();
  const latestRadar = recent.find((p) => (p.title || '').startsWith('Macro Radar'));
  return {
    subreddit: targetSubreddit,
    hasRecentMacroRadar: Boolean(latestRadar),
    latestPostId: latestRadar?.id ?? null,
    latestPostTitle: latestRadar?.title ?? null,
    latestPostUrl: latestRadar ? `https://reddit.com${latestRadar.permalink}` : null,
    checkedAt: new Date().toISOString(),
    lastPostTs: null,
  };
};
