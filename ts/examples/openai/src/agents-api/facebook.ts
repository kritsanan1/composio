import { OpenAIAgentsProvider } from '@composio/openai-agents';
import { Composio } from '@composio/core';
import { Agent, run } from '@openai/agents';

/**
 * Example goal:
 * Add a photo to an existing Facebook album.
 *
 * IMPORTANT (from Facebook toolkit docs):
 * - FACEBOOK_ADD_PHOTOS_TO_ALBUM needs `pages_manage_posts` permission.
 * - System albums (Profile Pictures, Cover Photos) cannot be modified.
 * - If permission errors occur, fallback to FACEBOOK_UPLOAD_PHOTO.
 */

const composio = new Composio({
  provider: new OpenAIAgentsProvider({
    strict: true,
  }),
});

console.log('🔄 Fetching Facebook album/photo tools from Composio...');
const facebookTools = await composio.tools.get('default', {
  tools: ['FACEBOOK_ADD_PHOTOS_TO_ALBUM', 'FACEBOOK_UPLOAD_PHOTO', 'FACEBOOK_CREATE_PHOTO_ALBUM'],
});
console.log(`✅ Loaded ${facebookTools.length} Facebook tools`);

const agent = new Agent({
  name: 'Facebook Album Assistant',
  instructions: `
You help users add photos to Facebook Page albums.

Tool behavior rules:
1) Prefer FACEBOOK_ADD_PHOTOS_TO_ALBUM when album_id is provided.
2) If album doesn't exist and user allows it, create one with FACEBOOK_CREATE_PHOTO_ALBUM first.
3) If add-to-album fails due to permission limitations, fallback to FACEBOOK_UPLOAD_PHOTO and explain that Facebook places it in Photos/Timeline Photos.
4) Never claim success unless tool output confirms it.
  `.trim(),
  tools: facebookTools,
});

console.log('🔄 Running Facebook album agent...');
const result = await run(
  agent,
  [
    'I want to add a new product photo to my Facebook page album.',
    'If the album does not exist, create an album named "Product Updates" and upload the photo there.',
    'If permission fails for album upload, fallback to direct page photo upload and explain why.',
  ].join(' '),
);

console.log('✅ Received response from agent');
if (result.finalOutput) {
  console.log(JSON.stringify(result.finalOutput, null, 2));
}
