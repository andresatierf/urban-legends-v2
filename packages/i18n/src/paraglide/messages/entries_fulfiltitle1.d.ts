export { entries_fulfiltitle1 as "entries.fulfilTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Fulfiltitle1Inputs = {};
/**
* | output |
* | --- |
* | "Fulfil your part" |
*
* @param {Entries_Fulfiltitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_fulfiltitle1: ((inputs?: Entries_Fulfiltitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Fulfiltitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
