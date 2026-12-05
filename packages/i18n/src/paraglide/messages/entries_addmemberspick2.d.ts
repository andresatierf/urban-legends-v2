export { entries_addmemberspick2 as "entries.addMembersPick" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Addmemberspick2Inputs = {};
/**
* | output |
* | --- |
* | "Pick at least one Teammate." |
*
* @param {Entries_Addmemberspick2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_addmemberspick2: ((inputs?: Entries_Addmemberspick2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Addmemberspick2Inputs, {
    locale?: "en" | "pt";
}, {}>;
