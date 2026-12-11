"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import { SiteButton as Button } from "@/components/site-button";
import { useCopy } from "@/lib/i18n/use-copy";
import { Link } from "@/lib/i18n/navigation";
import { isLoopbackHostname } from "@/lib/products/projects-preview";
import { ProjectsLink } from "./projects-events";

const editionSchema = z.object({
  version: z.string().min(1),
  revision: z.string().regex(/^[a-f0-9]{64}$/),
  releasedAt: z.iso.datetime(),
  files: z.array(z.string().min(1)).nonempty(),
});
const indexSchema = z.object({
  versions: z.array(editionSchema),
  updatesUntil: z.iso.datetime(),
});
const fileSchema = z.object({
  version: z.string(),
  revision: z.string(),
  path: z.string(),
  content: z.string(),
});
type Edition = z.infer<typeof editionSchema>;
type Index = z.infer<typeof indexSchema>;

class AccessResponseError extends Error {
  constructor(readonly status: number) {
    super();
  }
}

async function requestAccess(
  token: string,
  query: URLSearchParams,
  signal?: AbortSignal,
) {
  const url = new URL(
    "/api/v1/projects/access",
    process.env.NEXT_PUBLIC_API_BASE_URL,
  );
  const local =
    isLoopbackHostname(window.location.hostname) &&
    isLoopbackHostname(url.hostname);
  const production =
    ["https://pycolors.io", "https://www.pycolors.io"].includes(
      window.location.origin,
    ) && url.origin === "https://api.pycolors.io";
  if (!local && !production) throw Error();
  url.search = query.toString();
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
    signal,
  });
  if (!response.ok) throw new AccessResponseError(response.status);
  return response;
}

function SourceFile({
  token,
  edition,
  path,
}: {
  token: string;
  edition: Edition;
  path: string;
}) {
  const t = useCopy();
  const [content, setContent] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [copy, setCopy] = useState<"idle" | "ok" | "error">("idle");
  useEffect(() => {
    const abort = new AbortController();
    const params = new URLSearchParams({
      version: edition.version,
      revision: edition.revision,
      file: path,
    });
    void requestAccess(token, params, abort.signal)
      .then((r) => r.json())
      .then((data) => {
        const file = fileSchema.parse(data);
        if (
          file.version !== edition.version ||
          file.revision !== edition.revision ||
          file.path !== path
        )
          throw Error();
        if (!abort.signal.aborted) setContent(file.content);
      })
      .catch(() => {
        if (!abort.signal.aborted) setFailed(true);
      });
    return () => abort.abort();
  }, [token, edition, path]);
  if (failed)
    return (
      <p role="alert">
        {t(
          "This file is unavailable. Reopen your access link or request a new one.",
        )}
      </p>
    );
  if (content === null) return <p role="status">{t("Loading your file…")}</p>;
  return (
    <div className="min-w-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <code className="break-all text-sm">{path}</code>
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(content);
              setCopy("ok");
            } catch {
              setCopy("error");
            }
          }}
        >
          {t("Copy file")}
        </Button>
      </div>
      <p aria-live="polite" className="text-sm">
        {copy === "ok"
          ? t("File copied.")
          : copy === "error"
            ? t("Select the text to copy it manually.")
            : null}
      </p>
      <pre
        tabIndex={0}
        aria-label={t("File contents")}
        className="max-h-96 overflow-auto rounded-xl border bg-background p-4 text-xs leading-relaxed"
      >
        <code>{content}</code>
      </pre>
    </div>
  );
}

function EditionFiles({ token, edition }: { token: string; edition: Edition }) {
  const t = useCopy();
  const [path, setPath] = useState(
    edition.files.includes("README.md") ? "README.md" : edition.files[0],
  );
  const [download, setDownload] = useState<"idle" | "pending" | "failed">(
    "idle",
  );
  async function getArchive() {
    setDownload("pending");
    try {
      const params = new URLSearchParams({
        version: edition.version,
        revision: edition.revision,
        download: "1",
      });
      const response = await requestAccess(token, params);
      const url = URL.createObjectURL(await response.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `pycolors-projects-${edition.version}.zip`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      setDownload("idle");
    } catch {
      setDownload("failed");
    }
  }
  return (
    <div className="grid min-w-0 gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={getArchive} disabled={download === "pending"}>
          {download === "pending"
            ? t("Preparing your download…")
            : t("Download this version")}
        </Button>
        <ProjectsLink
          action="integration"
          href="/docs/guides/projects"
          className="text-sm underline underline-offset-4"
        >
          {t("Read the Projects integration guide")}
        </ProjectsLink>
      </div>
      {download === "failed" && (
        <p role="alert">
          {t("The download could not be verified. Try your access link again.")}
        </p>
      )}
      <label className="grid min-w-0 gap-1 text-sm font-medium">
        {t("Pack file")}
        <select
          className="min-w-0 rounded-md border bg-background p-2"
          value={path}
          onChange={(e) => setPath(e.target.value)}
        >
          {edition.files.map((file) => (
            <option key={file}>{file}</option>
          ))}
        </select>
      </label>
      <SourceFile key={path} token={token} edition={edition} path={path} />
    </div>
  );
}

function useProjectsIndex(token: string) {
  const [index, setIndex] = useState<Index | null>(null);
  const [error, setError] = useState<number | null>(null);
  useEffect(() => {
    const abort = new AbortController();
    void requestAccess(token, new URLSearchParams(), abort.signal)
      .then((r) => r.json())
      .then((data) => {
        const verified = indexSchema.parse(data);
        if (!abort.signal.aborted) setIndex(verified);
      })
      .catch((cause: unknown) => {
        if (!abort.signal.aborted)
          setError(cause instanceof AccessResponseError ? cause.status : 0);
      });
    return () => abort.abort();
  }, [token]);
  return { index, error };
}

function AccessError({ status }: { status: number }) {
  const t = useCopy();
  return (
    <div role="alert" className="grid gap-2">
      <p>{t("Projects access could not be verified.")}</p>
      {status === 403 && (
        <p>
          {t(
            "This access may have been revoked or may not cover Projects. If a new link does not work, contact purchase support.",
          )}
        </p>
      )}
      {status === 410 && <p>{t("This access link has expired.")}</p>}
      <Link className="underline" href="/orders/recover">
        {t("Request a new access link")}
      </Link>
      {status === 403 && (
        <Link className="underline" href="/orders/support">
          {t("Contact support")}
        </Link>
      )}
    </div>
  );
}

export function ProjectsComponentSource({
  token,
  path,
}: {
  token: string;
  path: string;
}) {
  const t = useCopy();
  const { index, error } = useProjectsIndex(token);
  if (error !== null) return <AccessError status={error} />;
  if (!index) return <p role="status">{t("Checking your Projects access…")}</p>;
  const edition = index.versions.find((version) =>
    version.files.includes(path),
  );
  if (!edition)
    return (
      <p role="status">
        {t("This file is unavailable in your eligible versions.")}
      </p>
    );
  return (
    <SourceFile
      key={edition.revision + path}
      token={token}
      edition={edition}
      path={path}
    />
  );
}

export function ProjectsBuyer({ token }: { token: string }) {
  const t = useCopy();
  const { index, error } = useProjectsIndex(token);
  const [selected, setSelected] = useState("");
  if (error !== null) return <AccessError status={error} />;
  if (!index) return <p role="status">{t("Checking your Projects access…")}</p>;
  const edition =
    index.versions.find((v) => v.revision === selected) ?? index.versions[0];
  const updatesEnded = Date.parse(index.updatesUntil) <= Date.now();
  return (
    <div className="grid min-w-0 gap-4">
      <h3 className="text-xl font-semibold">
        {t("Your Projects source pack")}
      </h3>
      <p className="text-sm">
        {t(
          "Access verified. Start with README.md in the ZIP and open the included React example.",
        )}
      </p>
      <p className="text-sm">
        {t(
          updatesEnded
            ? "Your updates ended on {value0}. Versions already covered remain available."
            : "Updates are included through {value0}.",
          {
            value0:
              new Intl.DateTimeFormat(t.locale, {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "UTC",
              }).format(new Date(index.updatesUntil)) + " UTC",
          },
        )}
      </p>
      {edition ? (
        <>
          <label className="grid gap-1 text-sm font-medium">
            {t("Eligible version")}
            <select
              className="rounded-md border bg-background p-2"
              value={edition.revision}
              onChange={(e) => setSelected(e.target.value)}
            >
              {index.versions.map((v) => (
                <option key={v.revision} value={v.revision}>
                  {v.version}
                </option>
              ))}
            </select>
          </label>
          <EditionFiles
            key={edition.revision}
            token={token}
            edition={edition}
          />
        </>
      ) : (
        <p role="status">
          {t("There is no downloadable Projects version for this access yet.")}
        </p>
      )}
    </div>
  );
}
