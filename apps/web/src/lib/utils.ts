import { createCn } from "cn/config";

// styles.css replaces Tailwind's type, weight and shadow scales with the design ones
// (docs/design/tokens.md#scales); without these groups `text-body` would merge as a colour.
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: ["caption", "body", "lead", "title", "heading"] }],
      "font-weight": [{ font: ["regular", "semibold"] }],
      shadow: [{ shadow: ["elevation"] }],
    },
  },
});
