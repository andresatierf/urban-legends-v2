export { entry_addmemberspick2 as "entry.addMembersPick" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Addmemberspick2Inputs = {};
/**
* | output |
* | --- |
* | "Pick at least one Teammate." |
*
* @param {Entry_Addmemberspick2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_addmemberspick2: ((inputs?: Entry_Addmemberspick2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Addmemberspick2Inputs, {
    locale?: "en" | "pt";
}, {}>;
