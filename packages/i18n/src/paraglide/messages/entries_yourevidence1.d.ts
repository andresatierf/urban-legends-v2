export { entries_yourevidence1 as "entries.yourEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Yourevidence1Inputs = {};
/**
* | output |
* | --- |
* | "Your evidence" |
*
* @param {Entries_Yourevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_yourevidence1: ((inputs?: Entries_Yourevidence1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Yourevidence1Inputs, {
    locale?: "en" | "pt";
}, {}>;
