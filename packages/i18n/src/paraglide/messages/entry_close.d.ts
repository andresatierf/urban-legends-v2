export { entry_close as "entry.close" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_CloseInputs = {};
/**
* | output |
* | --- |
* | "Close" |
*
* @param {Entry_CloseInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_close: ((inputs?: Entry_CloseInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_CloseInputs, {
    locale?: "en" | "pt";
}, {}>;
