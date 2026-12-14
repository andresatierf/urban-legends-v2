export { entry_fulfilledat1 as "entry.fulfilledAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Fulfilledat1Inputs = {
    date: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Confirmed {date}" |
*
* @param {Entry_Fulfilledat1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_fulfilledat1: ((inputs: Entry_Fulfilledat1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Fulfilledat1Inputs, {
    locale?: "en" | "pt";
}, {}>;
