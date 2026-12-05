export { entry_needsme1 as "entry.needsMe" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Needsme1Inputs = {};
/**
* | output |
* | --- |
* | "Needs me" |
*
* @param {Entry_Needsme1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_needsme1: ((inputs?: Entry_Needsme1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Needsme1Inputs, {
    locale?: "en" | "pt";
}, {}>;
