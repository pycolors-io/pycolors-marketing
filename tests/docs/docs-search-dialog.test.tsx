import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { FrameworkProvider } from "fumadocs-core/framework";
import { SearchProvider } from "fumadocs-ui/contexts/search";
import { SearchTrigger } from "fumadocs-ui/layouts/shared/slots/search-trigger";
import DocsSearchDialog from "@/components/docs/docs-search-dialog";

const navigate = vi.fn();

function renderSearch() {
  render(
    <FrameworkProvider
      usePathname={() => "/docs"}
      useParams={() => ({})}
      useRouter={() => ({ push: navigate, refresh: vi.fn() })}
    >
      <SearchProvider SearchDialog={DocsSearchDialog}>
        <SearchTrigger />
        <a href="#article">Read article</a>
      </SearchProvider>
    </FrameworkProvider>,
  );
}

beforeEach(() => {
  navigate.mockClear();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json([
        {
          type: "page",
          id: "button",
          content: "Button",
          url: "/docs/ui/button",
        },
      ]),
    ),
  );
});
afterEach(() => vi.unstubAllGlobals());

it.each(["button", "shortcut"])(
  "restores focus after dismissing a search opened with the %s",
  async (source) => {
    renderSearch();
    const opener =
      source === "button"
        ? screen.getByRole("button", { name: "Open Search" })
        : screen.getByRole("link", { name: "Read article" });
    opener.focus();
    if (source === "button") fireEvent.click(opener);
    else fireEvent.keyDown(opener, { key: "k", metaKey: true });

    const input = await screen.findByRole("textbox");
    await waitFor(() => expect(input).toHaveFocus());
    fireEvent.change(input, { target: { value: "Button" } });
    await screen.findByRole("button", { name: "Button" });
    fireEvent.keyDown(input, { key: "Escape" });
    await waitFor(() => expect(opener).toHaveFocus());
  },
);

it("leaves focus with the destination when selecting a result", async () => {
  renderSearch();
  const opener = screen.getByRole("button", { name: "Open Search" });
  opener.focus();
  fireEvent.click(opener);
  const input = await screen.findByRole("textbox");
  fireEvent.change(input, { target: { value: "Button" } });
  fireEvent.click(await screen.findByRole("button", { name: "Button" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  // Radix runs the unmount autofocus callback on the next task.
  await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
  expect(navigate).toHaveBeenCalledWith("/docs/ui/button");
  expect(opener).not.toHaveFocus();
});
