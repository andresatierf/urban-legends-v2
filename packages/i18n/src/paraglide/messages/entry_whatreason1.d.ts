export { entry_whatreason1 as "entry.whatReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Whatreason1Inputs = {};
/**
* | output |
* | --- |
* | "The Tier it counts for, and anything a Reviewer should know." |
*
* @param {Entry_Whatreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_whatreason1: ((inputs?: Entry_Whatreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Whatreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
