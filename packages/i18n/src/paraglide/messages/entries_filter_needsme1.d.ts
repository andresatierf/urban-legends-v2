export { entries_filter_needsme1 as "entries.filter.needsMe" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Filter_Needsme1Inputs = {};
/**
* | output |
* | --- |
* | "Needs me" |
*
* @param {Entries_Filter_Needsme1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_filter_needsme1: ((inputs?: Entries_Filter_Needsme1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Filter_Needsme1Inputs, {
    locale?: "en" | "pt";
}, {}>;
