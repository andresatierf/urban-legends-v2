export { entry_filter_all as "entry.filter.all" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Filter_AllInputs = {};
/**
* | output |
* | --- |
* | "All" |
*
* @param {Entry_Filter_AllInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_filter_all: ((inputs?: Entry_Filter_AllInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Filter_AllInputs, {
    locale?: "en" | "pt";
}, {}>;
