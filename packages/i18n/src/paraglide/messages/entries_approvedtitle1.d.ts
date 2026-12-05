export { entries_approvedtitle1 as "entries.approvedTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Approvedtitle1Inputs = {};
/**
* | output |
* | --- |
* | "Approved entries" |
*
* @param {Entries_Approvedtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_approvedtitle1: ((inputs?: Entries_Approvedtitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Approvedtitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
