"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Compass,
  Orbit,
  PanelsTopLeft,
  Pencil,
  Triangle,
} from "lucide-react";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@pycolors/ui";
import {
  ProductStyleControls,
  ProductStylePreview,
  ProductStyleSurface,
  useProductPaletteSurface,
} from "@/components/marketing/product-style-preview";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { ComposerSpecimen } from "./components/interactive-specimens";
import styles from "./ui-project-playground.module.css";

const examples = {
  table: "Table",
  dialog: "Dialog",
  "ai-composer": "AIComposer",
} as const;
const statuses = ["Active", "In review", "Draft"] as const;
type ProjectStatus = (typeof statuses)[number];
const projectMarks = { atlas: Compass, orbit: Orbit, studio: Triangle };
type Project = {
  id: keyof typeof projectMarks;
  name: string;
  owner: string;
  status: ProjectStatus;
};
const initialProjects: Project[] = [
  { id: "atlas", name: "Atlas", owner: "Mira Chen", status: "Active" },
  { id: "orbit", name: "Orbit", owner: "Alex Park", status: "In review" },
  { id: "studio", name: "Studio", owner: "Sam Lee", status: "Draft" },
];

function GuideLink({ slug }: { slug: keyof typeof examples }) {
  const t = useCopy();
  return (
    <div className={styles.guide}>
      <Link href={`/docs/ui/${slug}`}>
        {t("Read the {name} guide", { name: examples[slug] })}
        <ArrowUpRight aria-hidden="true" size={14} />
      </Link>
    </div>
  );
}

function ProjectMark({ id }: Pick<Project, "id">) {
  const Icon = projectMarks[id];
  return (
    <span className={styles.mark} data-project={id} aria-hidden="true">
      <Icon size={16} strokeWidth={1.7} />
    </span>
  );
}

function ProjectEditor({
  project,
  onSave,
}: {
  project: Project;
  onSave: (updated: Project) => void;
}) {
  const t = useCopy();
  const paletteSurface = useProductPaletteSurface();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(project.name);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setName(project.name);
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="min-h-10">
          <Pencil aria-hidden="true" className="size-3.5" />
          {t("Edit project")}
        </Button>
      </DialogTrigger>
      <DialogContent {...paletteSurface} className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("Edit project")}</DialogTitle>
          <DialogDescription>
            {t("Changes stay in this preview.")}
          </DialogDescription>
        </DialogHeader>
        <form
          className="mt-5 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const status = new FormData(event.currentTarget).get("status");
            const nextStatus = statuses.find((value) => value === status);
            if (!name.trim() || !nextStatus) return;
            onSave({ ...project, name: name.trim(), status: nextStatus });
            setOpen(false);
          }}
        >
          <Input
            label={t("Project name")}
            aria-label={t("Project name")}
            value={name}
            maxLength={60}
            required
            onChange={(event) => setName(event.currentTarget.value)}
          />
          <label className={styles.field}>
            {t("Status")}
            <select name="status" defaultValue={project.status}>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {t(status)}
                </option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </label>
          <DialogFooter className="mt-1">
            <DialogClose asChild>
              <Button type="button" variant="outline">
                {t("Cancel")}
              </Button>
            </DialogClose>
            <Button type="submit" disabled={!name.trim()}>
              {t("Save changes")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** The playground owns its palette: choosing one never restyles the site. */
export function UiProjectPlayground() {
  return (
    <ProductStylePreview>
      <UiProjectPlaygroundContent />
    </ProductStylePreview>
  );
}

function UiProjectPlaygroundContent() {
  const t = useCopy();
  const [projects, setProjects] = useState(initialProjects);
  const [selectedId, setSelectedId] = useState<Project["id"]>("atlas");
  const selected =
    projects.find((project) => project.id === selectedId) ?? projects[0];
  return (
    <section
      data-graphite-panel
      className={styles.frame}
      aria-labelledby="ui-playground-heading"
    >
      <div className={styles.styleControls}>
        <ProductStyleControls />
      </div>
      <ProductStyleSurface>
        <div className={styles.chrome} data-product-style-contrast>
          <p className={styles.workspace}>
            <PanelsTopLeft size={15} aria-hidden="true" />
            Northstar Studio
          </p>
          <h2 id="ui-playground-heading">{t("Component playground")}</h2>
        </div>
        <Tabs defaultValue="table">
          <div className={styles.toolbar}>
            <h3 className={styles.title}>{t("Projects")}</h3>
            <TabsList
              size="sm"
              className={styles.tabs}
              aria-labelledby="ui-playground-heading"
            >
              {Object.entries(examples).map(([slug, name]) => (
                <TabsTrigger key={slug} value={slug} size="sm">
                  {name}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <TabsContent value="table" className={styles.panel}>
            <div className={styles.tableFrame}>
              <Table aria-label={t("Projects")} className={styles.table}>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("Project")}</TableHead>
                    <TableHead>{t("Status")}</TableHead>
                    <TableHead>{t("Owner")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projects.map((project) => (
                    <TableRow key={project.id}>
                      <TableHead scope="row">
                        <span className={styles.project}>
                          <ProjectMark id={project.id} />
                          {project.name}
                        </span>
                      </TableHead>
                      <TableCell>
                        <span
                          className={styles.status}
                          data-status={project.status}
                        >
                          {t(project.status)}
                        </span>
                      </TableCell>
                      <TableCell>{project.owner}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <GuideLink slug="table" />
          </TabsContent>
          <TabsContent value="dialog" className={styles.panel}>
            <div className={styles.stage}>
              <label className={styles.field}>
                {t("Selected project")}
                <select
                  value={selected.id}
                  onChange={(event) => {
                    const next = projects.find(
                      (project) => project.id === event.currentTarget.value,
                    );
                    if (next) setSelectedId(next.id);
                  }}
                >
                  {projects.map((project) => (
                    <option value={project.id} key={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </label>
              <div className={styles.selection}>
                <div className={styles.details}>
                  <ProjectMark id={selected.id} />
                  <div>
                    <p>{selected.name}</p>
                    <span>
                      {selected.owner} · {t(selected.status)}
                    </span>
                  </div>
                </div>
                <ProjectEditor
                  project={selected}
                  onSave={(updated) =>
                    setProjects((rows) =>
                      rows.map((row) =>
                        row.id === updated.id ? updated : row,
                      ),
                    )
                  }
                />
              </div>
            </div>
            <GuideLink slug="dialog" />
          </TabsContent>
          <TabsContent value="ai-composer" className={styles.panel}>
            <div className={styles.stage}>
              <div>
                <h4 className={styles.composerTitle}>{t("Message")}</h4>
                <p className={styles.hint}>
                  {t("Changes stay in this preview.")}
                </p>
              </div>
              <ComposerSpecimen />
            </div>
            <GuideLink slug="ai-composer" />
          </TabsContent>
        </Tabs>
      </ProductStyleSurface>
    </section>
  );
}
