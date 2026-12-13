export { entry_withdrawbody1 as "entry.withdrawBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Withdrawbody1Inputs = {};
/**
* | output |
* | --- |
* | "You come off the roster and aren't asked to confirm your part any more." |
*
* @param {Entry_Withdrawbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_withdrawbody1: ((inputs?: Entry_Withdrawbody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Withdrawbody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
