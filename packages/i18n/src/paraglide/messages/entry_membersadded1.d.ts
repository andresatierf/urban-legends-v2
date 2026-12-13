export { entry_membersadded1 as "entry.membersAdded" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Membersadded1Inputs = {};
/**
* | output |
* | --- |
* | "Members added. They're asked to confirm their part." |
*
* @param {Entry_Membersadded1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_membersadded1: ((inputs?: Entry_Membersadded1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Membersadded1Inputs, {
    locale?: "en" | "pt";
}, {}>;
