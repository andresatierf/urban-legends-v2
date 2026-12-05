export { entries_evidenceitem1 as "entries.evidenceItem" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Evidenceitem1Inputs = {
    index: NonNullable<unknown>;
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Evidence {index} from {name}" |
*
* @param {Entries_Evidenceitem1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_evidenceitem1: ((inputs: Entries_Evidenceitem1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Evidenceitem1Inputs, {
    locale?: "en" | "pt";
}, {}>;
