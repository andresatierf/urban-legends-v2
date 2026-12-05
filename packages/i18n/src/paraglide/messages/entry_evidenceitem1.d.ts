export { entry_evidenceitem1 as "entry.evidenceItem" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Evidenceitem1Inputs = {
    index: NonNullable<unknown>;
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Evidence {index} from {name}" |
*
* @param {Entry_Evidenceitem1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_evidenceitem1: ((inputs: Entry_Evidenceitem1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Evidenceitem1Inputs, {
    locale?: "en" | "pt";
}, {}>;
