export { entry_you as "entry.you" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_YouInputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{name} (you)" |
*
* @param {Entry_YouInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_you: ((inputs: Entry_YouInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_YouInputs, {
    locale?: "en" | "pt";
}, {}>;
