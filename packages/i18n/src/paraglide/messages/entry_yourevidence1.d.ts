export { entry_yourevidence1 as "entry.yourEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Yourevidence1Inputs = {};
/**
* | output |
* | --- |
* | "Your evidence" |
*
* @param {Entry_Yourevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_yourevidence1: ((inputs?: Entry_Yourevidence1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Yourevidence1Inputs, {
    locale?: "en" | "pt";
}, {}>;
