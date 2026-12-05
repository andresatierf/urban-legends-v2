export { entry_filter_needsme1 as "entry.filter.needsMe" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Filter_Needsme1Inputs = {};
/**
* | output |
* | --- |
* | "Needs me" |
*
* @param {Entry_Filter_Needsme1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_filter_needsme1: ((inputs?: Entry_Filter_Needsme1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Filter_Needsme1Inputs, {
    locale?: "en" | "pt";
}, {}>;
