import {
  CircleCheck,
  FormInput,
  MessagesSquare,
  PanelsTopLeft,
  Table2,
} from "lucide-react";

export const uiComponentGroups = [
  {
    id: "forms-actions",
    title: "Forms & actions",
    icon: FormInput,
    description: "Collect input and trigger actions.",
    components: [
      ["Button", "button"],
      ["Input", "input"],
      ["NativeSelect", "native-select"],
      ["Checkbox", "checkbox"],
      ["PasswordInput", "password-input"],
      ["Textarea", "textarea"],
    ],
  },
  {
    id: "data-display",
    title: "Data display",
    icon: Table2,
    description:
      "Group related content, label records and display rows of data.",
    components: [
      ["Card", "card"],
      ["Badge", "badge"],
      ["Table", "table"],
      ["Separator", "separator"],
    ],
  },
  {
    id: "content-feedback",
    title: "Feedback & status",
    icon: CircleCheck,
    description: "Show progress, empty states and the outcome of an action.",
    components: [
      ["Alert", "alert"],
      ["Toast", "toast"],
      ["EmptyState", "empty-state"],
      ["Skeleton", "skeleton"],
    ],
  },
  {
    id: "layout-navigation",
    title: "Navigation & overlays",
    icon: PanelsTopLeft,
    description: "Switch views, browse pages and open contextual controls.",
    components: [
      ["Tabs", "tabs"],
      ["DropdownMenu", "dropdown-menu"],
      ["Pagination", "pagination"],
      ["Dialog", "dialog"],
      ["Sheet", "sheet"],
    ],
  },
  {
    id: "ai-interfaces",
    title: "AI interfaces",
    icon: MessagesSquare,
    description:
      "Compose a prompt, display a conversation and act on a response.",
    components: [
      ["AIComposer", "ai-composer"],
      ["AIConversation", "ai-conversation"],
      ["AIMessage", "ai-message"],
      ["AIMessageActions", "ai-message-actions"],
    ],
  },
] as const;

export const uiComponentCount = uiComponentGroups.reduce(
  (count, group) => count + group.components.length,
  0,
);

export type UiComponentSlug =
  (typeof uiComponentGroups)[number]["components"][number][1];
