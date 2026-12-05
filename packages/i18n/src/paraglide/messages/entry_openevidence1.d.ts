export { entry_openevidence1 as "entry.openEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Openevidence1Inputs = {
    index: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Open evidence {index}" |
*
* @param {Entry_Openevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_openevidence1: ((inputs: Entry_Openevidence1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Openevidence1Inputs, {
    locale?: "en" | "pt";
}, {}>;
