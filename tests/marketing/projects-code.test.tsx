import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import {
  ProjectsBuyer,
  ProjectsComponentSource,
} from "@/components/ui-pro/projects-buyer";
import { ProjectsAccessProvider } from "@/components/ui-pro/projects-access";
import { ProjectsExperience } from "@/components/ui-pro/projects-experience";
import {
  stageProjectsClaim,
  takeProjectsClaim,
} from "@/components/ui-pro/projects-claim-transfer";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  sessionStorage.clear();
  window.history.replaceState(null, "", window.location.pathname);
});

it("keeps project forms and saved views usable on a separate demo origin", async () => {
  const { unmount } = render(
    <ProjectsExperience demoOrigin={window.location.origin} />,
  );
  expect(screen.queryByTitle("Interactive Projects demo")).toBeNull();
  unmount();
  render(<ProjectsExperience demoOrigin="http://127.0.0.1:4194" />);
  const frame = await screen.findByTitle("Interactive Projects demo");
  expect(new URL(frame.getAttribute("src")!).origin).toBe(
    "http://127.0.0.1:4194",
  );
  expect(frame.getAttribute("sandbox")?.split(" ").sort()).toEqual([
    "allow-forms",
    "allow-same-origin",
    "allow-scripts",
  ]);
});

it("resizes one live preview and preserves its frame when visitors inspect code access", async () => {
  const origin = "http://127.0.0.1:4194";
  render(<ProjectsExperience demoOrigin={origin} />);
  const frame = (await screen.findByTitle(
    "Interactive Projects demo",
  )) as HTMLIFrameElement;
  const mobile = screen.getByRole("button", { name: "Mobile preview" });
  fireEvent.click(mobile);
  expect(mobile).toHaveAttribute("aria-pressed", "true");
  expect(frame.style.width).toBe("360px");
  const open = screen.getByRole("link", { name: "Open demo in a new tab" });
  expect(open).toHaveAttribute("target", "_blank");
  expect(new URL(open.getAttribute("href")!).origin).toBe(origin);
  expect(new URL(open.getAttribute("href")!).searchParams.has("host")).toBe(
    false,
  );

  const reset = screen.getByRole("button", { name: "Reset Projects demo" });
  const theme = screen.getByRole("button", { name: "Dark mode" });
  expect(reset).toBeDisabled();
  const child = frame.contentWindow!;
  const postMessage = vi
    .spyOn(child, "postMessage")
    .mockImplementation(() => {});
  try {
    fireEvent(
      window,
      new MessageEvent("message", {
        source: child,
        origin,
        data: { type: "pycolors-projects:theme", theme: "light" },
      }),
    );
    expect(reset).toBeEnabled();
    fireEvent.click(theme);
    expect(postMessage).toHaveBeenLastCalledWith(
      { type: "pycolors-projects:theme", theme: "dark" },
      origin,
    );
    fireEvent.click(reset);
    expect(postMessage).toHaveBeenLastCalledWith(
      { type: "pycolors-projects:reset" },
      origin,
    );
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Get the code" }), {
      button: 0,
    });
    expect(
      screen.queryByRole("button", { name: "Reset Projects demo" }),
    ).toBeNull();
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Preview" }), {
      button: 0,
    });
    expect(screen.getByTitle("Interactive Projects demo")).toBe(frame);
    expect(
      screen.getByRole("button", { name: "Mobile preview" }),
    ).toHaveAttribute("aria-pressed", "true");
  } finally {
    postMessage.mockRestore();
    window.history.replaceState(null, "", window.location.pathname);
  }
});

it("keeps the active composition mounted behind its source licence dialog", async () => {
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  render(
    <ProjectsExperience
      demoOrigin="http://127.0.0.1:4194"
      view="board"
      sourcePath="src/project-board.tsx"
      frameTitle="Interactive Kanban"
    />,
  );
  const frame = await screen.findByTitle("Interactive Kanban");
  const trigger = screen.getByRole("button", { name: "Get the code" });
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = await screen.findByRole("dialog", {
    name: "Get the Projects source",
  });
  expect(dialog).toHaveTextContent("€99 excluding tax");
  expect(screen.getByRole("button", { name: "Buy Projects" })).toBeEnabled();
  expect(
    screen.getByRole("link", { name: "I already purchased" }),
  ).toHaveAttribute("href", "/orders/recover");
  expect(window.location.hash).toBe("#code");
  expect(request).not.toHaveBeenCalled();
  fireEvent.keyDown(dialog, { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(window.location.hash).toBe("#preview");
  await waitFor(() => expect(trigger).toHaveFocus());
  expect(screen.getByTitle("Interactive Kanban")).toBe(frame);
});

it("defers a deep-linked editor until its dialog closes and keeps it mounted on the next visit to #code", async () => {
  window.history.replaceState(null, "", "#code");
  render(
    <ProjectsExperience
      demoOrigin="http://127.0.0.1:4194"
      component="project-editor"
      sourcePath="src/project-editor.tsx"
    />,
  );
  expect(await screen.findByRole("dialog")).toBeVisible();
  expect(screen.queryByTitle("Interactive Projects demo")).toBeNull();
  window.history.replaceState(null, "", "#integration");
  fireEvent(window, new HashChangeEvent("hashchange"));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  const frame = await screen.findByTitle("Interactive Projects demo");
  window.history.replaceState(null, "", "#code");
  fireEvent(window, new HashChangeEvent("hashchange"));
  expect(await screen.findByRole("dialog")).toBeVisible();
  expect(frame.closest("[inert]")).not.toBeNull();
  window.history.replaceState(null, "", window.location.pathname);
  fireEvent(window, new HashChangeEvent("hashchange"));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(screen.getByTitle("Interactive Projects demo")).toBe(frame);
  expect(frame.closest("[inert]")).toBeNull();
  expect(window.location.hash).toBe("");
});

it("opens only the selected inline composition and preserves section anchors", async () => {
  window.history.replaceState(null, "", "#code");
  render(
    <>
      <ProjectsExperience
        inline
        demoOrigin={null}
        sourcePath="src/project-board.tsx"
        catalogId="project-board"
      />
      <ProjectsExperience
        inline
        demoOrigin={null}
        sourcePath="src/project-activity.tsx"
        catalogId="project-activity"
      />
    </>,
  );
  expect(document.querySelector("#code")).toBeNull();
  expect(screen.queryByRole("dialog")).toBeNull();
  window.history.replaceState(null, "", "#tracking-and-activity");
  fireEvent.click(screen.getAllByRole("button", { name: "Get the code" })[1]!);
  const dialog = await screen.findByRole("dialog");
  expect(dialog).toHaveAttribute("data-catalog-id", "project-activity");
  expect(window.location.hash).toBe("#tracking-and-activity");
  fireEvent.click(screen.getByRole("button", { name: "Back to preview" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(window.location.hash).toBe("#tracking-and-activity");
});

it("opens a buyer's #code link and requests only their verified composition file", async () => {
  const token = "b".repeat(64),
    revision = "f".repeat(64);
  const version = "0.1.0",
    path = "src/project-board.tsx";
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:4295");
  const request = vi.fn(async (url: URL, init: RequestInit) => {
    expect(init).toMatchObject({
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
    });
    if (!url.searchParams.has("file"))
      return Response.json({
        versions: [
          {
            version,
            revision,
            releasedAt: "2026-03-01T10:00:00.000Z",
            files: [path],
          },
        ],
        updatesUntil: "2027-03-01T10:00:00.000Z",
      });
    expect(url.searchParams.get("file")).toBe(path);
    expect(url.searchParams.get("revision")).toBe(revision);
    return Response.json({
      path,
      revision,
      version,
      content: "Fictional licensed board",
    });
  });
  vi.stubGlobal("fetch", request);
  stageProjectsClaim(token);
  window.history.replaceState(null, "", "#code");
  render(
    <ProjectsAccessProvider>
      <ProjectsExperience demoOrigin={null} sourcePath={path} />
    </ProjectsAccessProvider>,
  );
  expect(await screen.findByText("Fictional licensed board")).toBeVisible();
  expect(screen.getByRole("dialog")).toContainElement(
    screen.getByRole("button", { name: "Copy file" }),
  );
  expect(request).toHaveBeenCalledTimes(2);
  expect(window.location.href).not.toContain(token);
});

it("dismisses preview options with Escape, an action or an outside press", async () => {
  render(<ProjectsExperience demoOrigin="http://127.0.0.1:4194" />);
  const trigger = await screen.findByRole("button", {
    name: "Preview options",
  });
  const commands = screen.getByRole("group", { name: "Preview options" });
  expect(trigger).toHaveAttribute("aria-controls", commands.id);
  fireEvent.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  const open = screen.getByRole("link", { name: "Open demo in a new tab" });
  open.focus();
  fireEvent.keyDown(open, { key: "Escape" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(trigger).toHaveFocus();
  fireEvent.click(trigger);
  fireEvent.click(screen.getByRole("button", { name: "Tablet preview" }));
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(trigger).toHaveFocus();
  fireEvent.click(trigger);
  fireEvent.pointerDown(document.body);
  expect(trigger).toHaveAttribute("aria-expanded", "false");
});

it("consumes the same-tab claim once and ignores expired transfers", () => {
  const credential = "a".repeat(64);
  expect(stageProjectsClaim(credential)).toBe(true);
  expect(takeProjectsClaim()).toBe(credential);
  expect(takeProjectsClaim()).toBe("");
  stageProjectsClaim(credential);
  const clock = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 61_000);
  try {
    expect(takeProjectsClaim()).toBe("");
  } finally {
    clock.mockRestore();
  }
});

it("does not display files when the server refuses a valid-looking claim", async () => {
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:4295");
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response(null, { status: 403 })),
  );
  render(<ProjectsBuyer token={"a".repeat(64)} />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "could not be verified",
  );
  expect(
    screen.queryByRole("button", { name: "Download this version" }),
  ).toBeNull();
});

it("does not request the component file if the Projects access check is refused", async () => {
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:4295");
  const transport = vi
    .fn<(url: URL) => Promise<Response>>()
    .mockResolvedValue(new Response(null, { status: 403 }));
  vi.stubGlobal("fetch", transport);
  render(
    <ProjectsComponentSource
      token={"a".repeat(64)}
      path="src/project-details.tsx"
    />,
  );
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "could not be verified",
  );
  expect(transport).toHaveBeenCalledTimes(1);
  expect(transport.mock.calls[0]?.[0].search).toBe("");
  expect(screen.queryByRole("button", { name: "Copy file" })).toBeNull();
  expect(screen.getByRole("alert")).toHaveTextContent("may have been revoked");
});

it("keeps the existing edition available after its updates end", async () => {
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:4295");
  const version = "0.1.0",
    revision = "f".repeat(64);
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: URL) => {
      const path = url.searchParams.get("file");
      return path
        ? Response.json({
            version,
            revision,
            path,
            content: "Fictional setup guide",
          })
        : Response.json({
            versions: [
              {
                version,
                revision,
                releasedAt: "2001-01-01T10:00:00.000Z",
                files: ["README.md"],
              },
            ],
            updatesUntil: "2002-01-01T10:00:00.000Z",
          });
    }),
  );
  render(<ProjectsBuyer token={"a".repeat(64)} />);
  expect(screen.getByRole("status")).toHaveTextContent(
    "Checking your Projects access",
  );
  expect(
    await screen.findByText(/Versions already covered remain available/),
  ).toBeVisible();
  expect(
    screen.getByRole("button", { name: "Download this version" }),
  ).toBeVisible();
  expect(await screen.findByText("Fictional setup guide")).toBeVisible();
});

it("distinguishes an expired link from an accessible purchase with no release", async () => {
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:4295");
  const transport = vi
    .fn()
    .mockResolvedValue(new Response(null, { status: 410 }));
  vi.stubGlobal("fetch", transport);
  const { unmount } = render(<ProjectsBuyer token={"a".repeat(64)} />);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "This access link has expired",
  );
  unmount();
  transport.mockResolvedValue(
    Response.json({ versions: [], updatesUntil: "2099-01-01T10:00:00.000Z" }),
  );
  render(<ProjectsBuyer token={"b".repeat(64)} />);
  expect(
    await screen.findByText(
      "There is no downloadable Projects version for this access yet.",
    ),
  ).toBeVisible();
  expect(
    screen.queryByRole("button", { name: "Download this version" }),
  ).toBeNull();
});

it("only displays the selected edition and file, even if a different revision is returned", async () => {
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:4295");
  const token = "b".repeat(64),
    revision = "f".repeat(64),
    version = "0.2.0";
  const transport = vi.fn(async (url: URL, init: RequestInit) => {
    expect(init).toMatchObject({
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
      redirect: "error",
    });
    const file = url.searchParams.get("file");
    if (!file)
      return Response.json({
        versions: [
          {
            version,
            revision,
            releasedAt: "2026-03-01T10:00:00.000Z",
            files: ["README.md", "example.ts"],
          },
        ],
        updatesUntil: "2027-03-01T10:00:00.000Z",
      });
    expect(url.searchParams.get("revision")).toBe(revision);
    expect(url.searchParams.get("version")).toBe(version);
    return Response.json({
      path: file,
      version,
      revision: file === "README.md" ? revision : "0".repeat(64),
      content: file === "README.md" ? "Purchased guide" : "Wrong revision",
    });
  });
  vi.stubGlobal("fetch", transport);
  render(<ProjectsBuyer token={token} />);
  expect(await screen.findByText("Purchased guide")).toBeVisible();
  fireEvent.change(screen.getByLabelText("Pack file"), {
    target: { value: "example.ts" },
  });
  await waitFor(() =>
    expect(screen.getByRole("alert")).toHaveTextContent("file is unavailable"),
  );
  expect(screen.queryByText("Purchased guide")).toBeNull();
  expect(screen.queryByText("Wrong revision")).toBeNull();
});
