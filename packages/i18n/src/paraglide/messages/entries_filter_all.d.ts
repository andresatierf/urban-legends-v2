export { entries_filter_all as "entries.filter.all" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Filter_AllInputs = {};
/**
* | output |
* | --- |
* | "All" |
*
* @param {Entries_Filter_AllInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_filter_all: ((inputs?: Entries_Filter_AllInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Filter_AllInputs, {
    locale?: "en" | "pt";
}, {}>;
