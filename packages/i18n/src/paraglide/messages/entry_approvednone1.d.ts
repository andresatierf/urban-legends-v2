export { entry_approvednone1 as "entry.approvedNone" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Approvednone1Inputs = {};
/**
* | output |
* | --- |
* | "No approved entries yet. Entries show up here once a Reviewer approves them." |
*
* @param {Entry_Approvednone1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_approvednone1: ((inputs?: Entry_Approvednone1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Approvednone1Inputs, {
    locale?: "en" | "pt";
}, {}>;
