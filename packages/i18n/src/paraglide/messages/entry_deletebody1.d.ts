export { entry_deletebody1 as "entry.deleteBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Deletebody1Inputs = {};
/**
* | output |
* | --- |
* | "The entry and all of its evidence are deleted. This can't be undone." |
*
* @param {Entry_Deletebody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_deletebody1: ((inputs?: Entry_Deletebody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Deletebody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
