export { entries_withdrawbody1 as "entries.withdrawBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Withdrawbody1Inputs = {};
/**
* | output |
* | --- |
* | "You come off the roster and aren't asked to fulfil any more." |
*
* @param {Entries_Withdrawbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_withdrawbody1: ((inputs?: Entries_Withdrawbody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Withdrawbody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
