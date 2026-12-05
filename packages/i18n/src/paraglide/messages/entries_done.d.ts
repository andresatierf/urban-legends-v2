export { entries_done as "entries.done" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_DoneInputs = {};
/**
* | output |
* | --- |
* | "Done" |
*
* @param {Entries_DoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_done: ((inputs?: Entries_DoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_DoneInputs, {
    locale?: "en" | "pt";
}, {}>;
