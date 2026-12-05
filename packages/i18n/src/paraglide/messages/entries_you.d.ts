export { entries_you as "entries.you" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_YouInputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{name} (you)" |
*
* @param {Entries_YouInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_you: ((inputs: Entries_YouInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_YouInputs, {
    locale?: "en" | "pt";
}, {}>;
