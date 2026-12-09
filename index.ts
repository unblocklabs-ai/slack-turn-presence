import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import * as agentHarness from "openclaw/plugin-sdk/agent-harness";
import {
  registerSlackTurnPresenceHandlers,
  type ActiveRunQueueApi,
  type PluginApi,
} from "./plugin-handlers.js";

export default definePluginEntry({
  id: "slack-turn-presence",
  name: "Slack Turn Presence",
  description:
    "Nudges silent long-running Slack-origin agent turns to post a brief user-facing progress update.",

  register(api: unknown) {
    const pluginApi = api as PluginApi;
    const legacyHarness = agentHarness as {
      queueAgentHarnessMessage?: ActiveRunQueueApi["queueMessage"];
      resolveActiveEmbeddedRunSessionId?: ActiveRunQueueApi["resolveSessionId"];
    };
    const queueMessage = legacyHarness.queueAgentHarnessMessage;
    const resolveSessionId = legacyHarness.resolveActiveEmbeddedRunSessionId;

    if (
      typeof queueMessage === "function" &&
      typeof resolveSessionId === "function" &&
      !pluginApi.session?.workflow?.steerActiveRun
    ) {
      const activeRunQueue: ActiveRunQueueApi = {
        queueMessage: (sessionId, text, options) => queueMessage(sessionId, text, options),
        resolveSessionId: (sessionKey) => resolveSessionId(sessionKey),
      };
      registerSlackTurnPresenceHandlers(Object.assign(pluginApi, { activeRunQueue }));
      return;
    }

    registerSlackTurnPresenceHandlers(pluginApi);
  },
});
