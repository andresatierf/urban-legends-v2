export { entries_close as "entries.close" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_CloseInputs = {};
/**
* | output |
* | --- |
* | "Close" |
*
* @param {Entries_CloseInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_close: ((inputs?: Entries_CloseInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_CloseInputs, {
    locale?: "en" | "pt";
}, {}>;
