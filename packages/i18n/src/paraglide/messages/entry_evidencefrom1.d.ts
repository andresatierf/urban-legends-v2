export { entry_evidencefrom1 as "entry.evidenceFrom" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Evidencefrom1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Evidence from {name}" |
*
* @param {Entry_Evidencefrom1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_evidencefrom1: ((inputs: Entry_Evidencefrom1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Evidencefrom1Inputs, {
    locale?: "en" | "pt";
}, {}>;
