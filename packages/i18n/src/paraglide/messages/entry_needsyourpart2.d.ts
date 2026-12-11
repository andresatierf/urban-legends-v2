export { entry_needsyourpart2 as "entry.needsYourPart" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Needsyourpart2Inputs = {};
/**
* | output |
* | --- |
* | "Needs your part" |
*
* @param {Entry_Needsyourpart2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_needsyourpart2: ((inputs?: Entry_Needsyourpart2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Needsyourpart2Inputs, {
    locale?: "en" | "pt";
}, {}>;
