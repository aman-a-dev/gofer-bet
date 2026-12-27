import { NexusGGRClient } from './index';
import { nexusEnv } from './env';

// Lazy singleton: constructing NexusGGRClient at module load throws when
// NEXUS_AGENT_CODE / NEXUS_AGENT_TOKEN are unset, which crashes any Server Component
// that (transitively) imports actions/admin or actions/user — production
// hides that as React error #441. Build on first real use instead.
let client: NexusGGRClient | null = null;

export function getNexusGGR(): NexusGGRClient {
  if (!client) {
    const env = nexusEnv();
    client = new NexusGGRClient({
      agentCode: env.agentCode,
      agentToken: env.agentToken,
      baseUrl: env.endpoint,
    });
  }
  return client;
}

/** Back-compat proxy so existing `NexusGGR.gameLaunch(...)` call sites keep working. */
export const NexusGGR: NexusGGRClient = new Proxy({} as NexusGGRClient, {
  get(_target, prop) {
    const real = getNexusGGR() as unknown as Record<string | symbol, unknown>;
    const value = real[prop];
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(real) : value;
  },
});
