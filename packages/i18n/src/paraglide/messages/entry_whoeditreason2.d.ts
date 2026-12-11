export { entry_whoeditreason2 as "entry.whoEditReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Whoeditreason2Inputs = {};
/**
* | output |
* | --- |
* | "Removing a member deletes their evidence at once." |
*
* @param {Entry_Whoeditreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_whoeditreason2: ((inputs?: Entry_Whoeditreason2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Whoeditreason2Inputs, {
    locale?: "en" | "pt";
}, {}>;
