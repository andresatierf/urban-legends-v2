export { entries_membersadded1 as "entries.membersAdded" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Membersadded1Inputs = {};
/**
* | output |
* | --- |
* | "Members added. They're asked to fulfil." |
*
* @param {Entries_Membersadded1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_membersadded1: ((inputs?: Entries_Membersadded1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Membersadded1Inputs, {
    locale?: "en" | "pt";
}, {}>;
