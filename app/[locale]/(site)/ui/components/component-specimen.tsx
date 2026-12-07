import { BadgeCheck, Folder, Inbox, SlidersHorizontal } from "lucide-react";
import {
  AIConversation,
  AIMessage,
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  Checkbox,
  EmptyState,
  Input,
  NativeSelect,
  PasswordInput,
  Separator,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TableHead,
  TableHeader,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from "@pycolors/ui";
import { RenameProjectDialog } from "@/components/docs/ui-usage/rename-project-dialog";
import { SaveToastExample } from "@/components/docs/ui-usage/save-toast-example";
import { CheckboxMenuPreview } from "@/content/docs/previews/dropdown-menu-previews";
import type { UiComponentSlug } from "@/lib/docs/ui-component-groups";
import { useCopy } from "@/lib/i18n/use-copy";
import {
  ComposerSpecimen,
  CopySpecimen,
  PageSpecimen,
  PinSpecimen,
} from "./interactive-specimens";
import styles from "./components.module.css";

export function ComponentSpecimen({ slug }: { slug: UiComponentSlug }) {
  const t = useCopy();
  switch (slug) {
    case "button":
      return <PinSpecimen />;
    case "input":
      return (
        <Input label={t("Project name")} placeholder={t("Design system")} />
      );
    case "native-select":
      return (
        <label className="grid w-full max-w-60 gap-2 text-sm font-medium">
          {t("Status")}
          <NativeSelect defaultValue="draft">
            <option value="draft">{t("Draft")}</option>
            <option value="review">{t("In review")}</option>
            <option value="published">{t("Published")}</option>
          </NativeSelect>
        </label>
      );
    case "textarea":
      return (
        <Textarea
          label={t("Description")}
          size="sm"
          placeholder={t("Add a description")}
          resize="none"
        />
      );
    case "ai-composer":
      return <ComposerSpecimen />;
    case "ai-message-actions":
      return <CopySpecimen />;
    case "checkbox":
      return (
        <label className={styles.check}>
          <Checkbox defaultChecked />
          {t("Email notifications")}
        </label>
      );
    case "password-input":
      return (
        <PasswordInput
          label={t("Password")}
          defaultValue="PyColors"
          autoComplete="off"
        />
      );
    case "dropdown-menu":
      return (
        <CheckboxMenuPreview contentClassName="pycolors-product-preview" />
      );
    case "card":
      return (
        <Card className="w-full max-w-60 shadow-sm">
          <CardContent className="flex items-center gap-3 p-4">
            <Folder
              className="size-5 text-muted-foreground"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold">{t("Design system")}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("Workspace")}
              </p>
            </div>
          </CardContent>
        </Card>
      );
    case "ai-message":
      return (
        <ol className={styles.messages}>
          <AIMessage author={t("Assistant")}>
            {t("Your draft is ready.")}
          </AIMessage>
        </ol>
      );
    case "badge":
      return (
        <div className={styles.badges}>
          <Badge variant="outline">{t("Draft")}</Badge>
          <Badge variant="secondary">{t("In review")}</Badge>
          <Badge>{t("Published")}</Badge>
        </div>
      );
    case "alert":
      return (
        <Alert
          ariaLive="off"
          className="flex w-fit items-center gap-2 bg-background"
        >
          <BadgeCheck aria-hidden="true" className="size-4" />
          <AlertDescription>{t("Changes saved")}</AlertDescription>
        </Alert>
      );
    case "toast":
      return <SaveToastExample />;
    case "empty-state":
      return (
        <EmptyState
          className="bg-background p-4"
          ariaLive="off"
          icon={<Inbox className="size-5" aria-hidden="true" />}
          title={t("No projects yet")}
        />
      );
    case "skeleton":
      return (
        <div className={styles.skeleton} role="img" aria-label={t("Loading")}>
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="grid grow gap-2">
            <Skeleton className="h-2.5 w-3/4" />
            <Skeleton className="h-2 w-full" />
          </div>
        </div>
      );
    case "dialog":
      return (
        <RenameProjectDialog
          contentClassName={`${styles.dialog} pycolors-product-preview`}
        />
      );
    case "sheet":
      return (
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline">
              <SlidersHorizontal aria-hidden="true" />
              {t("Open filters")}
            </Button>
          </SheetTrigger>
          <SheetContent className={`${styles.sheet} pycolors-product-preview`}>
            <SheetHeader>
              <SheetTitle>{t("Filters")}</SheetTitle>
              <SheetDescription>
                {t("Choose which projects to show.")}
              </SheetDescription>
            </SheetHeader>
            <label className={styles.check}>
              <Checkbox defaultChecked />
              {t("Active projects")}
            </label>
            <SheetClose asChild>
              <Button variant="outline">{t("Done")}</Button>
            </SheetClose>
          </SheetContent>
        </Sheet>
      );
    case "tabs":
      return (
        <Tabs
          defaultValue="overview"
          className="grid justify-items-center gap-2"
        >
          <TabsList aria-label={t("Preview")}>
            <TabsTrigger value="overview">{t("Overview")}</TabsTrigger>
            <TabsTrigger value="activity">{t("Activity")}</TabsTrigger>
          </TabsList>
          <TabsContent
            value="overview"
            className="text-xs text-muted-foreground"
          >
            {t("Active projects")}
          </TabsContent>
          <TabsContent
            value="activity"
            className="text-xs text-muted-foreground"
          >
            {t("Recent changes")}
          </TabsContent>
        </Tabs>
      );
    case "table":
      return (
        <Table aria-label={t("Projects")} className="bg-background text-xs">
          <TableHeader>
            <TableRow>
              <TableHead>{t("Project name")}</TableHead>
              <TableHead className="text-right">{t("Status")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>{t("Design system")}</TableCell>
              <TableCell className="text-right">{t("Active")}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>{t("Website")}</TableCell>
              <TableCell className="text-right">{t("Draft")}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      );
    case "pagination":
      return <PageSpecimen />;
    case "separator":
      return (
        <div className={styles.separated}>
          <span>{t("Projects")}</span>
          <Separator />
          <span>{t("Archived")}</span>
        </div>
      );
    case "ai-conversation":
      return (
        <AIConversation
          label={t("Example conversation")}
          messagesLabel={t("Messages")}
          jumpLabel={t("Jump to latest")}
          viewportClassName="h-28"
          className="w-full bg-background"
        >
          <AIMessage author={t("You")}>{t("What's new?")}</AIMessage>
          <AIMessage author={t("Assistant")}>
            {t("Your draft is ready.")}
          </AIMessage>
        </AIConversation>
      );
  }
}
