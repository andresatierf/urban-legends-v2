// Clerk's hosted components (sign-in, sign-up, the user button) drawn from the
// Coupon tokens (docs/design/tokens.md). Each variable reads the token's CSS
// variable, so the components follow the light and dark themes with the page.
export const clerkAppearance = {
  variables: {
    colorPrimary: "var(--primary)",
    colorPrimaryForeground: "var(--primary-foreground)",
    colorDanger: "var(--destructive)",
    colorSuccess: "var(--success)",
    colorWarning: "var(--warning)",
    colorNeutral: "var(--foreground)",
    colorForeground: "var(--foreground)",
    colorMuted: "var(--muted)",
    colorMutedForeground: "var(--muted-foreground)",
    colorBackground: "var(--card)",
    colorInput: "var(--background)",
    colorInputForeground: "var(--foreground)",
    colorRing: "var(--ring)",
    colorModalBackdrop: "var(--scrim)",
    borderRadius: "var(--radius)",
  },
};
