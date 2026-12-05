export { entries_fulfilled as "entries.fulfilled" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_FulfilledInputs = {};
/**
* | output |
* | --- |
* | "Fulfilled" |
*
* @param {Entries_FulfilledInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_fulfilled: ((inputs?: Entries_FulfilledInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_FulfilledInputs, {
    locale?: "en" | "pt";
}, {}>;
