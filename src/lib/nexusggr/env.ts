/**
 * NexusGGR env resolution. Primary names are the NEXUS_* ones the operator
 * actually sets (NEXUS_AGENT_CODE / NEXUS_AGENT_TOKEN / NEXUS_AGENT_SECRET /
 * NEXUS_API_ENDPOINT); legacy AGENT_* names still work as fallback so old
 * deployments don't break.
 */
export function nexusEnv() {
  return {
    agentCode: process.env.NEXUS_AGENT_CODE ?? process.env.AGENT_CODE ?? "",
    agentToken: process.env.NEXUS_AGENT_TOKEN ?? process.env.AGENT_TOKEN ?? "",
    agentSecret: process.env.NEXUS_AGENT_SECRET ?? process.env.AGENT_SECRET ?? "",
    endpoint: process.env.NEXUS_API_ENDPOINT ?? process.env.AGENT_API_URL ?? undefined,
  };
}
