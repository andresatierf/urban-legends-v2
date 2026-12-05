export { entries_needsme1 as "entries.needsMe" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Needsme1Inputs = {};
/**
* | output |
* | --- |
* | "Needs me" |
*
* @param {Entries_Needsme1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_needsme1: ((inputs?: Entries_Needsme1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Needsme1Inputs, {
    locale?: "en" | "pt";
}, {}>;
