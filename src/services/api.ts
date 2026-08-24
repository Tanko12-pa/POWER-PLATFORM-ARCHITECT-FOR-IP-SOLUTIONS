export async function generateAgentArchitecture(params: {
  prompt: string;
  systemInstruction?: string;
  agentType: string;
  useHighThinking?: boolean;
  useLowLatency?: boolean;
}) {
  const response = await fetch("/api/gemini/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Generation failed (${response.status})`);
  }

  return response.json();
}

export async function runA2AJudge(params: {
  solutionContext: string;
  agentOutputs: Record<string, string> | string;
}) {
  const response = await fetch("/api/gemini/judge", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Judge evaluation failed (${response.status})`);
  }

  return response.json();
}

export async function sendChatMessage(params: {
  messages: Array<{ role: "user" | "assistant" | "system"; content: string }>;
  context?: string;
}) {
  const response = await fetch("/api/gemini/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Chat message failed (${response.status})`);
  }

  return response.json();
}

export async function generateAIImage(params: {
  prompt: string;
  aspectRatio?: string;
  imageSize?: "512px" | "1K" | "2K" | "4K";
}) {
  const response = await fetch("/api/gemini/generate-image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Image generation failed (${response.status})`);
  }

  return response.json();
}

export async function transcribeAudioSpec(params: {
  transcript?: string;
  audioBase64?: string;
  mimeType?: string;
  actionType?: string;
}) {
  const response = await fetch("/api/gemini/transcribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Audio spec formatting failed (${response.status})`);
  }

  return response.json();
}

export async function runMaintenanceCheck(params?: { triggerType?: string }) {
  const response = await fetch("/api/maintenance/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params || {}),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Maintenance routine failed (${response.status})`);
  }

  return response.json();
}

export async function checkHealth() {
  const response = await fetch("/api/health");
  return response.json();
}
