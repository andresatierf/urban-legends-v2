export { entry_withdrawtitle1 as "entry.withdrawTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Withdrawtitle1Inputs = {};
/**
* | output |
* | --- |
* | "Withdraw from this entry?" |
*
* @param {Entry_Withdrawtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_withdrawtitle1: ((inputs?: Entry_Withdrawtitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Withdrawtitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
