/**
 * Cloud-drive import registry (pure, dependency-free).
 *
 * Discovery often lives in a cloud drive (shared by counsel, an investigator,
 * or the client). Each provider needs a public client id / app key supplied
 * via VITE_-prefixed env vars; without them the wizard shows setup steps
 * instead of a broken picker. Downloads go through cloudDownloadRequest(),
 * which only ever builds official provider endpoints and SSRF-checks any
 * provider-supplied URL against a per-provider host allowlist.
 */

export type CloudProviderId = "google-drive" | "dropbox" | "onedrive" | "box";

export type CloudProvider = {
  id: CloudProviderId;
  label: string;
  /** VITE_-prefixed env vars that must all be set for this provider. */
  clientEnvVars: string[];
  setupSteps: string[];
  scopeNote: string;
};

export const CLOUD_PROVIDERS: readonly CloudProvider[] = [
  {
    id: "google-drive",
    label: "Google Drive",
    clientEnvVars: ["VITE_GOOGLE_CLIENT_ID", "VITE_GOOGLE_API_KEY"],
    setupSteps: [
      "In Google Cloud Console, create (or pick) a project and enable the Google Drive API and Google Picker API.",
      "Create an OAuth 2.0 Web client ID and add this site's origin to its authorized JavaScript origins.",
      "Create an API key restricted to the Picker/Drive APIs and this site's referrer.",
      "Set VITE_GOOGLE_CLIENT_ID and VITE_GOOGLE_API_KEY in the deployment environment and redeploy.",
    ],
    scopeNote:
      "Read-only, per-file access: the drive.file scope only exposes files the user picks in the Picker, never the whole Drive.",
  },
  {
    id: "dropbox",
    label: "Dropbox",
    clientEnvVars: ["VITE_DROPBOX_APP_KEY"],
    setupSteps: [
      "In the Dropbox App Console, create a scoped-access app with the files.metadata.read and files.content.read scopes.",
      "Add this site's origin to the app's Chooser / Saver allowed domains.",
      "Copy the app key into VITE_DROPBOX_APP_KEY in the deployment environment and redeploy.",
    ],
    scopeNote:
      "Read-only: the Chooser hands back a temporary direct-download link for each file the user picks; no write access is requested.",
  },
  {
    id: "onedrive",
    label: "OneDrive",
    clientEnvVars: ["VITE_ONEDRIVE_CLIENT_ID"],
    setupSteps: [
      "In Microsoft Entra ID (Azure portal), register an app for personal and organizational Microsoft accounts.",
      "Add this site's origin as a single-page-application redirect URI.",
      "Add the delegated Microsoft Graph permission Files.Read (read-only) and grant consent if your tenant requires it.",
      "Set VITE_ONEDRIVE_CLIENT_ID to the application (client) ID and redeploy.",
    ],
    scopeNote:
      "Read-only: Files.Read lets the picker list and download files; the short-lived download URL it returns needs no further credentials.",
  },
  {
    id: "box",
    label: "Box",
    clientEnvVars: ["VITE_BOX_CLIENT_ID"],
    setupSteps: [
      "In the Box Developer Console, create a Custom App with User Authentication (OAuth 2.0).",
      "Add this site's origin to the app's CORS domains and OAuth redirect URI.",
      "Enable read-only scopes (read all files and folders) — do not enable write scopes.",
      "Set VITE_BOX_CLIENT_ID to the app's client ID in the deployment environment and redeploy.",
    ],
    scopeNote:
      "Read-only: the picker requests read scopes only, and downloads use the user's short-lived access token.",
  },
] as const;

/** True when every env var a provider needs is present and non-empty. */
export function providerConfigured(
  id: CloudProviderId,
  env: Record<string, string | undefined>,
): boolean {
  const provider = CLOUD_PROVIDERS.find((p) => p.id === id);
  if (!provider) return false;
  return provider.clientEnvVars.every((name) => (env[name] ?? "").trim().length > 0);
}

/**
 * Host allowlists for provider-supplied download URLs. A host matches if it
 * equals a listed domain or is a subdomain of it, so lookalikes such as
 * "googleapis.com.evil.example" or "evilgoogleapis.com" never pass.
 */
const ALLOWED_HOSTS: Record<CloudProviderId, readonly string[]> = {
  "google-drive": ["googleapis.com"],
  dropbox: ["dropboxusercontent.com", "dropbox.com"],
  onedrive: [
    "microsoft.com",
    "onedrive.com",
    "onedrive.live.com",
    "sharepoint.com",
    "microsoftpersonalcontent.com",
  ],
  box: ["box.com", "boxcloud.com"],
};

/**
 * SSRF guard: only https URLs on the provider's own hosts, with no embedded
 * credentials and no non-standard port.
 */
export function isAllowedCloudUrl(provider: CloudProviderId, url: string): boolean {
  const allowed = ALLOWED_HOSTS[provider];
  if (!allowed) return false;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:") return false;
  if (parsed.username || parsed.password) return false;
  if (parsed.port && parsed.port !== "443") return false;
  const host = parsed.hostname.toLowerCase();
  return allowed.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

export type CloudItem = {
  id?: string;
  downloadUrl?: string;
};

export type CloudDownloadRequest = {
  url: string;
  headers: Record<string, string>;
};

/**
 * Build the official download request for a picked cloud file.
 * Throws on a missing id/token or a download URL that fails the SSRF guard.
 */
export function cloudDownloadRequest(
  provider: CloudProviderId,
  item: CloudItem,
  accessToken?: string,
): CloudDownloadRequest {
  const token = accessToken?.trim();
  const requireToken = (): string => {
    if (!token) throw new Error(`${provider} download requires an access token.`);
    return token;
  };
  const requireId = (): string => {
    const id = item.id?.trim();
    if (!id) throw new Error(`${provider} download requires a file id.`);
    return id;
  };
  const checkedUrl = (url: string): string => {
    if (!isAllowedCloudUrl(provider, url)) {
      throw new Error(`Refusing to download from a non-${provider} URL: ${url}`);
    }
    return url;
  };

  switch (provider) {
    case "google-drive": {
      const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(requireId())}?alt=media`;
      return { url: checkedUrl(url), headers: { Authorization: `Bearer ${requireToken()}` } };
    }
    case "dropbox": {
      // The Chooser's link is pre-authorized; dl=1 forces a direct download
      // instead of the Dropbox preview page. No auth header is sent.
      if (!item.downloadUrl) throw new Error("dropbox download requires a downloadUrl.");
      const url = new URL(checkedUrl(item.downloadUrl));
      url.searchParams.set("dl", "1");
      return { url: url.toString(), headers: {} };
    }
    case "onedrive": {
      if (item.downloadUrl) {
        // Pre-authenticated, short-lived URL from Microsoft Graph: use as-is.
        return { url: checkedUrl(item.downloadUrl), headers: {} };
      }
      const url = `https://graph.microsoft.com/v1.0/me/drive/items/${encodeURIComponent(requireId())}/content`;
      return { url: checkedUrl(url), headers: { Authorization: `Bearer ${requireToken()}` } };
    }
    case "box": {
      const url = `https://api.box.com/2.0/files/${encodeURIComponent(requireId())}/content`;
      return { url: checkedUrl(url), headers: { Authorization: `Bearer ${requireToken()}` } };
    }
    default:
      throw new Error(`Unknown cloud provider: ${provider}`);
  }
}
