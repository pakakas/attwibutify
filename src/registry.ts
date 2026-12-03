export const ATTR_NAMES = new Set<string>();

export const ATTR_CSS: Record<string, string> = {
  // layout
  "flex": "display: flex",
  "inline-flex": "display: inline-flex",
  "inline-block": "display: inline-block",
  "flex-col": "flex-direction: column",
  "flex-1": "flex: 1",
  "items-center": "align-items: center",
  "items-start": "align-items: flex-start",
  "items-end": "align-items: flex-end",
  "justify-center": "justify-content: center",
  "justify-between": "justify-content: space-between",
  "justify-end": "justify-content: flex-end",
  "min-h-0": "min-height: 0",
  "mt-auto": "margin-top: auto",
  "space-y-4": "margin-top: 1rem", // child combinator handled separately
  "ring-3": "box-shadow: 0 0 0 3px var(--tw-ring-color, currentColor)",
  "pointer-events-none": "pointer-events: none",
  "shrink-0": "flex-shrink: 0",

  // sizing
  "h-screen": "height: 100vh",
  "h-full": "height: 100%",
  "w-full": "width: 100%",
  "w-2": "width: 0.5rem",
  "h-2": "height: 0.5rem",
  "max-w-2xl": "max-width: 42rem",
  "max-w-sm": "max-width: 24rem",
  "min-h-50px": "min-height: 50px",
  "size-full": "width: 100%; height: 100%",
  "sr-only": "position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border-width: 0",
  "animate-spinner-fade": "animation: spinner-fade 1.2s linear infinite",

  // overflow
  "overflow-y-auto": "overflow-y: auto",
  "overflow-visible": "overflow: visible",

  // spacing
  "py-2-5": "padding-top: 0.625rem; padding-bottom: 0.625rem",

  // typography
  "text-xs": "font-size: 0.75rem; line-height: 1rem",
  "text-sm": "font-size: 0.875rem; line-height: 1.25rem",
  "text-lg": "font-size: 1.125rem; line-height: 1.75rem",
  "text-2xl": "font-size: 1.5rem; line-height: 2rem",
  "font-medium": "font-weight: 500",
  "font-semibold": "font-weight: 600",
  "tracking-tight": "letter-spacing: -0.025em",
  "leading-relaxed": "line-height: 1.625",
  "whitespace-pre-wrap": "white-space: pre-wrap",
  "text-center": "text-align: center",
  "capitalize": "text-transform: capitalize",

  // colors
  "bg-background": "background-color: var(--background)",
  "bg-card": "background-color: var(--card)",
  "bg-popover": "background-color: var(--popover)",
  "bg-primary": "background-color: var(--primary)",
  "bg-muted": "background-color: var(--muted)",
  "bg-transparent": "background-color: transparent",
  "bg-blue-500": "background-color: #3b82f6",
  "text-foreground": "color: var(--foreground)",
  "text-card-foreground": "color: var(--card-foreground)",
  "text-primary-foreground": "color: var(--primary-foreground)",
  "text-muted-foreground": "color: var(--muted-foreground)",

  // border
  "border": "border: 1px solid",
  "border-b": "border-bottom: 1px solid",
  "border-0": "border: 0",
  "border-none": "border: none",
  "border-border": "border-color: var(--border)",
  "border-border-40": "border-color: color-mix(in oklab, var(--border) 40%, transparent)",
  "rounded": "border-radius: 0.25rem",
  "rounded-md": "border-radius: 0.375rem",
  "rounded-lg": "border-radius: 0.5rem",
  "rounded-xl": "border-radius: 0.75rem",
  "rounded-3xl": "border-radius: 1.5rem",
  "rounded-full": "border-radius: 9999px",

  // shadow
  "shadow-xs": "box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05)",

  // position
  "absolute": "position: absolute",
  "relative": "position: relative",
  "fixed": "position: fixed",
  "sticky": "position: sticky",
  "inset-0": "inset: 0",
  "mx-auto": "margin-left: auto; margin-right: auto",
  "size-full": "width: 100%; height: 100%",
  "sr-only": "position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border-width: 0",
  "animate-spinner-fade": "animation: spinner-fade 1.2s linear infinite",
  "max-w-5xl": "max-width: 64rem",
  "text-pretty": "text-wrap: pretty",
  "translate-y-px": "translate: 0 1px",

  // misc
  "outline-none": "outline: none",
  "resize-none": "resize: none",
  "animate-pulse": "animation: pulse 2s cubic-bezier(0.4,0,0.6,1) infinite",
};

export const IGNORE = new Set([
]);

export const SPACING_SCALE: Record<string, string> = {
  "0": "0",
  "1": "0.25rem",
  "1.5": "0.375rem",
  "2": "0.5rem",
  "2.5": "0.625rem",
  "3": "0.75rem",
  "3.5": "0.875rem",
  "4": "1rem",
  "5": "1.25rem",
  "6": "1.5rem",
  "8": "2rem",
  "10": "2.5rem",
  "12": "3rem",
  "14": "3.5rem",
  "16": "4rem",
  "20": "5rem",
  "24": "6rem",
  "28": "7rem",
  "32": "8rem",
  "36": "9rem",
  "40": "10rem",
  "44": "11rem",
  "48": "12rem",
  "52": "13rem",
  "56": "14rem",
  "60": "15rem",
  "64": "16rem",
  "72": "18rem",
  "80": "20rem",
  "96": "24rem",
};

// prefix → CSS properties
export const SPACING_PREFIX: Record<string, string[]> = {
  "p": ["padding"],
  "px": ["padding-left", "padding-right"],
  "py": ["padding-top", "padding-bottom"],
  "pt": ["padding-top"],
  "pr": ["padding-right"],
  "pb": ["padding-bottom"],
  "pl": ["padding-left"],
  "m": ["margin"],
  "mx": ["margin-left", "margin-right"],
  "my": ["margin-top", "margin-bottom"],
  "mt": ["margin-top"],
  "mr": ["margin-right"],
  "mb": ["margin-bottom"],
  "ml": ["margin-left"],
  "gap": ["gap"],
};
