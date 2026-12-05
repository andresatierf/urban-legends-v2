export { entry_fulfilled as "entry.fulfilled" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_FulfilledInputs = {};
/**
* | output |
* | --- |
* | "Fulfilled" |
*
* @param {Entry_FulfilledInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_fulfilled: ((inputs?: Entry_FulfilledInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_FulfilledInputs, {
    locale?: "en" | "pt";
}, {}>;
