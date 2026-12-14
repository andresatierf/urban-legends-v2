export { entry_fulfiltitle1 as "entry.fulfilTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Fulfiltitle1Inputs = {};
/**
* | output |
* | --- |
* | "Confirm your part" |
*
* @param {Entry_Fulfiltitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_fulfiltitle1: ((inputs?: Entry_Fulfiltitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Fulfiltitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
