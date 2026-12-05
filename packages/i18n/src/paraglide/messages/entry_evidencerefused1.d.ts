export { entry_evidencerefused1 as "entry.evidenceRefused" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Evidencerefused1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{name} isn't a JPEG, PNG or WebP image of up to 10 MB." |
*
* @param {Entry_Evidencerefused1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_evidencerefused1: ((inputs: Entry_Evidencerefused1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Evidencerefused1Inputs, {
    locale?: "en" | "pt";
}, {}>;
