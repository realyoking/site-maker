export type ComponentSpec = {
  id: string;
  name: string;
  category: string;
  description: string;
  props: string[];
  accessibility: string[];
  states: string[];
  prompt: string;
};

export const componentCatalog: ComponentSpec[] = [
  {
    id: "button-primary",
    name: "Primary Button",
    category: "Actions",
    description: "High-emphasis action button.",
    props: ["label", "disabled", "loading", "type"],
    accessibility: ["keyboard focus", "visible focus", "aria-disabled"],
    states: ["default", "hover", "focus", "disabled", "loading"],
    prompt: "Create a polished accessible primary action button with loading state."
  },
  {
    id: "button-secondary",
    name: "Secondary Button",
    category: "Actions",
    description: "Low-emphasis action button.",
    props: ["label", "disabled", "type"],
    accessibility: ["keyboard focus", "visible focus"],
    states: ["default", "hover", "focus", "disabled"],
    prompt: "Create a restrained secondary button with accessible focus styling."
  },
  {
    id: "text-input",
    name: "Text Input",
    category: "Forms",
    description: "Validated single-line text input.",
    props: ["label", "placeholder", "value", "error", "hint"],
    accessibility: ["label association", "describedby", "invalid state"],
    states: ["empty", "filled", "focus", "error", "disabled"],
    prompt: "Create an accessible text input with validation and helper text."
  },
  {
    id: "multi-choice",
    name: "Multi Choice",
    category: "Forms",
    description: "Selectable checkbox group.",
    props: ["options", "value", "min", "max"],
    accessibility: ["fieldset", "legend", "keyboard support"],
    states: ["none", "partial", "complete", "disabled"],
    prompt: "Create a polished multi-choice fieldset with accessible selection states."
  },
  {
    id: "todo-list",
    name: "Todo List",
    category: "Data",
    description: "Client-side task list.",
    props: ["items", "persist", "filter"],
    accessibility: ["labelled input", "button labels", "live updates"],
    states: ["empty", "items", "completed", "filtered"],
    prompt: "Create a useful todo list with add, complete, delete and persistence."
  },
  {
    id: "modal",
    name: "Modal Dialog",
    category: "Overlays",
    description: "Keyboard-friendly modal.",
    props: ["open", "title", "description", "actions"],
    accessibility: ["dialog role", "focus management", "escape close"],
    states: ["closed", "open", "submitting"],
    prompt: "Create an accessible modal with focus behavior and escape handling."
  }
];
