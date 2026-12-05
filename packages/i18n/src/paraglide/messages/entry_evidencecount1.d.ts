export { entry_evidencecount1 as "entry.evidenceCount" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Evidencecount1Inputs = {
    count: NonNullable<unknown>;
    max: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{count} of {max} images" |
*
* @param {Entry_Evidencecount1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_evidencecount1: ((inputs: Entry_Evidencecount1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Evidencecount1Inputs, {
    locale?: "en" | "pt";
}, {}>;
