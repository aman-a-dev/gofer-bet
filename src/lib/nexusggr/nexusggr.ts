import { NexusGGRClient, NexusApiError } from './index';

export const NexusGGR = new NexusGGRClient({
  agentCode: process.env.NEXUS_AGENT_CODE!,
  agentToken: process.env.NEXUS_AGENT_TOKEN!,
});

