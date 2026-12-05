export { entries_evidencefrom1 as "entries.evidenceFrom" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Evidencefrom1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Evidence from {name}" |
*
* @param {Entries_Evidencefrom1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_evidencefrom1: ((inputs: Entries_Evidencefrom1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Evidencefrom1Inputs, {
    locale?: "en" | "pt";
}, {}>;
