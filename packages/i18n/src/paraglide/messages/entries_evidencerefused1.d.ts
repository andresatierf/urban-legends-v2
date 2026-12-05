export { entries_evidencerefused1 as "entries.evidenceRefused" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Evidencerefused1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{name} isn't a JPEG, PNG or WebP image of up to 10 MB." |
*
* @param {Entries_Evidencerefused1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_evidencerefused1: ((inputs: Entries_Evidencerefused1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Evidencerefused1Inputs, {
    locale?: "en" | "pt";
}, {}>;
