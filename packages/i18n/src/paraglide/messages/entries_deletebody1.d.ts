export { entries_deletebody1 as "entries.deleteBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Deletebody1Inputs = {};
/**
* | output |
* | --- |
* | "The entry and all of its evidence are deleted. This can't be undone." |
*
* @param {Entries_Deletebody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_deletebody1: ((inputs?: Entries_Deletebody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Deletebody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
