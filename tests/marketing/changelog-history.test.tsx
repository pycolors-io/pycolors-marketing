import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChangelogHistory } from "@/components/marketing/changelog-history";

const releases = [
  {
    id: "release-v1-35-0",
    version: "v1.35.0",
    title: "Guides des éditions Mobile",
    products: ["pro", "ui"],
    note: "Configurations de développement.",
  },
  {
    id: "release-v1-34-0",
    version: "v1.34.0",
    title: "Documentation de l’interface",
    products: ["ui"],
    note: "Amélioration des fenêtres modales.",
  },
  {
    id: "release-v1-33-0",
    version: "v1.33.0",
    title: "Navigation du blog",
    products: [],
    note: "Anciens liens conservés.",
  },
];

function historyContent() {
  return (
    <>
      <a href="#release-v1-33-0">Octobre</a>
      <ChangelogHistory
        listClassName="history"
        products={[
          { key: "pro", label: "Starter Pro" },
          { key: "ui", label: "PyColors UI" },
        ]}
        labels={{
          history: "Historique",
          search: "Chercher",
          placeholder: "Version ou mot-clé…",
          product: "Produit",
          allProducts: "Tous les produits",
          clear: "Effacer",
          noResults: "Aucune version.",
          release: "version",
          releases: "versions",
        }}
        entries={releases.map(({ id, version, title, products, note }) => ({
          id,
          products,
          searchText: version + " " + title,
          row: (
            <article id={id} tabIndex={-1} aria-label={version}>
              <h2>{title}</h2>
              <details>
                <summary>Notes</summary>
                <p>{note}</p>
              </details>
            </article>
          ),
        }))}
      />
    </>
  );
}

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("changelog history", () => {
  it("serves one ordered history with every release and its native notes before hydration", () => {
    const doc = new DOMParser().parseFromString(
      renderToStaticMarkup(historyContent()),
      "text/html",
    );
    expect(doc.querySelectorAll("ol")).toHaveLength(1);
    expect(doc.querySelector("fieldset")?.disabled).toBe(true);
    expect(
      Array.from(
        doc.querySelectorAll("ol > li:not([hidden]) > article"),
        (el) => el.id,
      ),
    ).toEqual(releases.map((x) => x.id));
    expect(
      doc.querySelectorAll("ol > li > article details > summary"),
    ).toHaveLength(3);
  });

  it("combines versions, localized terms in closed details and product families", () => {
    render(historyContent());
    const search = screen.getByRole("searchbox", { name: "Chercher" });
    const product = screen.getByRole("combobox", { name: "Produit" });
    const list = within(screen.getByRole("list", { name: "Historique" }));
    fireEvent.change(product, { target: { value: "ui" } });
    expect(list.getAllByRole("article")).toHaveLength(2);
    fireEvent.change(search, { target: { value: "  FENETRES  v1.34 " } });
    expect(list.getAllByRole("article")).toEqual([
      list.getByRole("article", { name: "v1.34.0" }),
    ]);
    expect(screen.getByRole("status")).toHaveTextContent("1 / 3 versions");
    expect(
      list.getByRole("article", { name: "v1.34.0" }).closest("li"),
    ).toHaveAttribute("data-history-end");
    fireEvent.change(product, { target: { value: "pro" } });
    expect(list.queryAllByRole("article")).toHaveLength(0);
    expect(screen.getByText("Aucune version.")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Effacer" }));
    expect(list.getAllByRole("article")).toHaveLength(3);
    expect(search).toHaveFocus();
  });

  it("reveals an archived release when its already-current fragment is clicked again", () => {
    render(historyContent());
    const old = screen.getByRole("article", { name: "v1.33.0" });
    const notes = old.querySelector("details")!;
    notes.open = true;
    window.history.replaceState(null, "", "#" + old.id);
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "pro" },
    });
    expect(old).not.toBeVisible();
    fireEvent.click(screen.getByRole("link", { name: "Octobre" }));
    expect(old).toBeVisible();
    expect(screen.getByRole("combobox")).toHaveValue("");
    expect(notes.open).toBe(true);
  });

  it("restores and focuses the release on a history fragment change", () => {
    render(historyContent());
    const old = screen.getByRole("article", { name: "v1.33.0" });
    old.scrollIntoView = vi.fn();
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "v1.35" },
    });
    expect(old).not.toBeVisible();
    window.history.replaceState(null, "", "#" + old.id);
    fireEvent(window, new HashChangeEvent("hashchange"));
    expect(old).toHaveFocus();
    expect(old.scrollIntoView).toHaveBeenCalledOnce();
    expect(old).toBeVisible();
  });
});
