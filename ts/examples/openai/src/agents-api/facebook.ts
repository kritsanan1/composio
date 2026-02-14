import { OpenAIAgentsProvider } from '@composio/openai-agents';
import { Composio } from '@composio/core';
import { Agent, run } from '@openai/agents';

const composio = new Composio({
  provider: new OpenAIAgentsProvider({
    strict: true,
  }),
});

console.log('🔄 Fetching Facebook tools from Composio...');
const facebookTools = await composio.tools.get('default', {
  toolkits: ['facebook'],
});
console.log(`✅ Loaded ${facebookTools.length} Facebook tools`);

const agent = new Agent({
  name: 'Facebook assistant',
  instructions:
    'You are a Facebook operations assistant. Use tools when needed and explain what you did.',
  tools: facebookTools,
});

console.log('🔄 Running Facebook agent...');
const result = await run(
  agent,
  'Use the available Facebook tools to help me plan a post announcing a product update for next Monday.',
);

console.log('✅ Received response from agent');
if (result.finalOutput) {
  console.log(JSON.stringify(result.finalOutput, null, 2));
}
