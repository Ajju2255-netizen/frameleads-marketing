import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs"
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http"
import { SeverityNumber, type Logger } from "@opentelemetry/api-logs"
import { resourceFromAttributes } from "@opentelemetry/resources"

// Dedicated PostHog logger. Only lines emitted through `postHogLog` are exported;
// the app's existing console/other logging is untouched.
// Server-only: import this from route handlers or server code, never from client components.

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim()
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim().replace(/\/+$/, "")

function ingestionHost(value: string): string {
  // The app host (us.posthog.com / eu.posthog.com) differs from the ingestion host.
  return value.replace("://us.posthog.com", "://us.i.posthog.com").replace("://eu.posthog.com", "://eu.i.posthog.com")
}

function createProvider(): LoggerProvider | null {
  const missing = [
    !token && "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN",
    !host && "NEXT_PUBLIC_POSTHOG_HOST",
  ].filter(Boolean) as string[]

  if (missing.length > 0) {
    if (process.env.NODE_ENV !== "production") {
      for (const name of missing) {
        console.warn(
          `${name} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${name} is configured`,
        )
      }
    }
    return null
  }

  return new LoggerProvider({
    resource: resourceFromAttributes({ "service.name": "frameleads-marketing" }),
    processors: [
      new BatchLogRecordProcessor(
        new OTLPLogExporter({
          url: `${ingestionHost(host as string)}/i/v1/logs`,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }),
      ),
    ],
  })
}

// Taken from the LoggerProvider built here, not from the global `logs` API.
export const loggerProvider = createProvider()
const logger: Logger | null = loggerProvider ? loggerProvider.getLogger("frameleads-marketing") : null

export function postHogLog(
  body: string,
  attributes: Record<string, string | number | boolean> = {},
  severityNumber: SeverityNumber = SeverityNumber.INFO,
): void {
  try {
    logger?.emit({ body, severityNumber, attributes })
  } catch {
    // Logging must never affect the app's own work.
  }
}

// Flush with a short bound; never throws.
export async function flushPostHogLogs(timeoutMs = 2000): Promise<void> {
  if (!loggerProvider) return
  try {
    await Promise.race([
      loggerProvider.forceFlush(),
      new Promise<void>((resolve) => setTimeout(resolve, timeoutMs)),
    ])
  } catch {
    // Ignore delivery errors.
  }
}
