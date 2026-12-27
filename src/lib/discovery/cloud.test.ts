import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  CLOUD_PROVIDERS,
  cloudDownloadRequest,
  isAllowedCloudUrl,
  providerConfigured,
} from "./cloud.ts";

describe("CLOUD_PROVIDERS registry", () => {
  it("lists all four providers with env vars, setup steps, and scope notes", () => {
    assert.deepEqual(
      CLOUD_PROVIDERS.map((p) => p.id),
      ["google-drive", "dropbox", "onedrive", "box"],
    );
    for (const provider of CLOUD_PROVIDERS) {
      assert.ok(provider.label.length > 0);
      assert.ok(provider.clientEnvVars.length > 0);
      assert.ok(provider.clientEnvVars.every((v) => v.startsWith("VITE_")));
      assert.ok(provider.setupSteps.length >= 2);
      assert.match(provider.scopeNote, /read-only/i);
    }
  });
});

describe("providerConfigured", () => {
  it("requires every env var for the provider, non-empty", () => {
    assert.equal(
      providerConfigured("google-drive", {
        VITE_GOOGLE_CLIENT_ID: "id",
        VITE_GOOGLE_API_KEY: "key",
      }),
      true,
    );
    assert.equal(providerConfigured("google-drive", { VITE_GOOGLE_CLIENT_ID: "id" }), false);
    assert.equal(
      providerConfigured("google-drive", {
        VITE_GOOGLE_CLIENT_ID: "id",
        VITE_GOOGLE_API_KEY: "  ",
      }),
      false,
    );
    assert.equal(providerConfigured("dropbox", { VITE_DROPBOX_APP_KEY: "k" }), true);
    assert.equal(providerConfigured("dropbox", {}), false);
    assert.equal(providerConfigured("onedrive", { VITE_ONEDRIVE_CLIENT_ID: "id" }), true);
    assert.equal(providerConfigured("box", { VITE_BOX_CLIENT_ID: "id" }), true);
    assert.equal(providerConfigured("box", { VITE_ONEDRIVE_CLIENT_ID: "id" }), false);
  });
});

describe("cloudDownloadRequest", () => {
  it("builds the Google Drive media endpoint with a Bearer token", () => {
    const req = cloudDownloadRequest("google-drive", { id: "file 123/x" }, "tok");
    assert.equal(req.url, "https://www.googleapis.com/drive/v3/files/file%20123%2Fx?alt=media");
    assert.deepEqual(req.headers, { Authorization: "Bearer tok" });
    assert.throws(() => cloudDownloadRequest("google-drive", { id: "x" }), /access token/);
    assert.throws(() => cloudDownloadRequest("google-drive", {}, "tok"), /file id/);
  });

  it("turns a Dropbox share link into a direct download with no auth header", () => {
    const req = cloudDownloadRequest(
      "dropbox",
      { downloadUrl: "https://www.dropbox.com/s/abc/report.pdf?dl=0" },
      "ignored-token",
    );
    assert.equal(req.url, "https://www.dropbox.com/s/abc/report.pdf?dl=1");
    assert.deepEqual(req.headers, {});
  });

  it("uses the OneDrive downloadUrl as-is", () => {
    const downloadUrl =
      "https://contoso-my.sharepoint.com/personal/x/_layouts/15/download.aspx?share=abc";
    const req = cloudDownloadRequest("onedrive", { downloadUrl });
    assert.equal(req.url, downloadUrl);
    assert.deepEqual(req.headers, {});
  });

  it("builds the Box content endpoint with a Bearer token", () => {
    const req = cloudDownloadRequest("box", { id: "987" }, "tok");
    assert.equal(req.url, "https://api.box.com/2.0/files/987/content");
    assert.deepEqual(req.headers, { Authorization: "Bearer tok" });
    assert.throws(() => cloudDownloadRequest("box", { id: "987" }), /access token/);
  });
});

describe("isAllowedCloudUrl (SSRF guard)", () => {
  it("allows https on each provider's own hosts and subdomains", () => {
    assert.equal(
      isAllowedCloudUrl("google-drive", "https://www.googleapis.com/drive/v3/files/x"),
      true,
    );
    assert.equal(isAllowedCloudUrl("dropbox", "https://dl.dropboxusercontent.com/s/x"), true);
    assert.equal(isAllowedCloudUrl("dropbox", "https://www.dropbox.com/s/x?dl=1"), true);
    assert.equal(isAllowedCloudUrl("onedrive", "https://graph.microsoft.com/v1.0/me/drive"), true);
    assert.equal(isAllowedCloudUrl("onedrive", "https://contoso.sharepoint.com/x"), true);
    assert.equal(isAllowedCloudUrl("onedrive", "https://onedrive.live.com/x"), true);
    assert.equal(isAllowedCloudUrl("box", "https://api.box.com/2.0/files/1/content"), true);
    assert.equal(isAllowedCloudUrl("box", "https://dl.boxcloud.com/x"), true);
  });

  it("rejects other hosts, lookalikes, http, credentials, and odd ports", () => {
    assert.equal(isAllowedCloudUrl("google-drive", "https://evil.example/x"), false);
    assert.equal(isAllowedCloudUrl("google-drive", "https://googleapis.com.evil.example/x"), false);
    assert.equal(isAllowedCloudUrl("google-drive", "https://evilgoogleapis.com/x"), false);
    assert.equal(isAllowedCloudUrl("dropbox", "https://www.googleapis.com/x"), false);
    assert.equal(isAllowedCloudUrl("box", "http://api.box.com/2.0/files/1/content"), false);
    assert.equal(isAllowedCloudUrl("box", "https://user:pass@api.box.com/x"), false);
    assert.equal(isAllowedCloudUrl("box", "https://api.box.com:8443/x"), false);
    assert.equal(isAllowedCloudUrl("onedrive", "not a url"), false);
    assert.equal(isAllowedCloudUrl("onedrive", "https://169.254.169.254/latest/meta-data"), false);
  });

  it("cloudDownloadRequest throws on a disallowed provider-supplied URL", () => {
    assert.throws(
      () => cloudDownloadRequest("dropbox", { downloadUrl: "https://evil.example/x?dl=1" }),
      /Refusing to download/,
    );
    assert.throws(
      () => cloudDownloadRequest("onedrive", { downloadUrl: "http://contoso.sharepoint.com/x" }),
      /Refusing to download/,
    );
  });
});
