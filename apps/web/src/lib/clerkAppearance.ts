// Clerk's hosted components (sign-in, sign-up, the user button) drawn from the
// Coupon tokens (docs/design/tokens.md). Each value reads the token's CSS
// variable, so the components follow the light and dark themes with the page.

// Clerk's buttons and card carry a sheen gradient and shadows by default. The page
// is flat (docs/design/principles.md 1 and 3): in-page surfaces get no shadow and
// nothing gets a gradient, so these overrides strip both.
const flat = { backgroundImage: "none", boxShadow: "none" };

// Clerk draws focus as a box-shadow on its variant selector; the focus contract
// (docs/design/accessibility-web.md#focus-indicator) is a 2px --ring outline, offset 2px.
const focusRing = {
  "&:focus, &[data-variant][data-color]:focus": { boxShadow: "none" },
  "&:focus-visible": { outline: "2px solid var(--ring)", outlineOffset: "2px" },
};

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
  elements: {
    // The sign-in and sign-up card sits in the page: a hairline, no shadow.
    cardBox: { ...flat, border: "1px solid var(--border)" },
    card: flat,
    // docs/design/components.md#button: the primary variant is a flat --primary fill,
    // with the hover and pressed mixes of the app's own Button.
    formButtonPrimary: {
      ...flat,
      backgroundColor: "var(--primary)",
      color: "var(--primary-foreground)",
      borderRadius: "var(--radius)",
      "&::after": { display: "none" },
      // Clerk sets the solid primary button's shadow on this attribute selector,
      // which outranks the element class alone.
      '&[data-variant="solid"][data-color="primary"]': flat,
      "&:hover": {
        ...flat,
        backgroundColor: "color-mix(in oklch, var(--primary), var(--foreground) 12%)",
      },
      "&:active": {
        ...flat,
        backgroundColor: "color-mix(in oklch, var(--primary), var(--foreground) 20%)",
      },
      ...focusRing,
    },
    // The outline variant: a hairline instead of Clerk's shadow ring. Only width and
    // style are set: Clerk's button redefines --border for itself, so the colour is
    // left to Clerk's own neutral border, the one its inputs beside it draw.
    socialButtonsBlockButton: {
      ...flat,
      "&[data-variant][data-color]": { ...flat, borderWidth: "1px", borderStyle: "solid" },
      ...focusRing,
    },
  },
};
