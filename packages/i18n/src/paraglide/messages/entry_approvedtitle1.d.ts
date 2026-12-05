export { entry_approvedtitle1 as "entry.approvedTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Approvedtitle1Inputs = {};
/**
* | output |
* | --- |
* | "Approved entries" |
*
* @param {Entry_Approvedtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_approvedtitle1: ((inputs?: Entry_Approvedtitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Approvedtitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
