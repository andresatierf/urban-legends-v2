import { testRule } from "../../src/harness.ts";
import web from "../../src/web.ts";

const unnamed = [{ messageId: "unnamed" }];

testRule("icon-button-has-label", web.rules["icon-button-has-label"], {
  valid: [
    // A label, from either attribute.
    `<button aria-label="Close"><XIcon /></button>`,
    `<Button aria-labelledby="close-label"><XIcon /></Button>`,
    // Text, or anything that may be text, names it.
    `<Button>Save</Button>`,
    `<Button><Plus /> Add tier</Button>`,
    `<Button>{m["common.save"]()}</Button>`,
    `<button><span>Save</span></button>`,
    // A component given content props may render text.
    `<button type="button"><UserIdentity user={user} /></button>`,
    // A spread may carry the label: best effort, so let it through.
    `<Button {...props}><XIcon /></Button>`,
    // The IconButton primitive requires its label.
    `<IconButton label="Close" icon={<XIcon />} />`,
    // Not a button.
    `<a href="/"><XIcon /></a>`,
  ],
  invalid: [
    { code: `<button><XIcon /></button>`, errors: unnamed },
    {
      code: `<Button variant="ghost" size="icon"><ArrowUp aria-hidden="true" /></Button>`,
      errors: unnamed,
    },
    { code: `<button type="button"><svg viewBox="0 0 1 1" /></button>`, errors: unnamed },
    { code: `<Button title="Close"><XIcon /></Button>`, errors: unnamed },
  ],
});
