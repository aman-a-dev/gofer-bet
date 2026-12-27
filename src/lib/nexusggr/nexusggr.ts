import { NexusGGRClient, NexusApiError } from './index';

export const NexusGGR = new NexusGGRClient({
  agentCode: process.env.AGENT_CODE!,
  agentToken: process.env.AGENT_TOKEN!,
});

