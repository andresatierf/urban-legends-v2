export { entry_whenreason1 as "entry.whenReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Whenreason1Inputs = {};
/**
* | output |
* | --- |
* | "The day and time it happened." |
*
* @param {Entry_Whenreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_whenreason1: ((inputs?: Entry_Whenreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Whenreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
