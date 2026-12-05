export { entries_openevidence1 as "entries.openEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Openevidence1Inputs = {
    index: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Open evidence {index}" |
*
* @param {Entries_Openevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_openevidence1: ((inputs: Entries_Openevidence1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Openevidence1Inputs, {
    locale?: "en" | "pt";
}, {}>;
