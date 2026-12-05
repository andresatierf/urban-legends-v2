export { entries_withdrawtitle1 as "entries.withdrawTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Withdrawtitle1Inputs = {};
/**
* | output |
* | --- |
* | "Withdraw from this entry?" |
*
* @param {Entries_Withdrawtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_withdrawtitle1: ((inputs?: Entries_Withdrawtitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Withdrawtitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
