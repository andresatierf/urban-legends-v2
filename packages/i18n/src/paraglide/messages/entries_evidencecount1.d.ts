export { entries_evidencecount1 as "entries.evidenceCount" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Evidencecount1Inputs = {
    count: NonNullable<unknown>;
    max: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{count} of {max} images" |
*
* @param {Entries_Evidencecount1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_evidencecount1: ((inputs: Entries_Evidencecount1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Evidencecount1Inputs, {
    locale?: "en" | "pt";
}, {}>;
