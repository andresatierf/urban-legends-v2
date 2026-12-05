export { entries_removeimageat2 as "entries.removeImageAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Removeimageat2Inputs = {
    index: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Remove image {index}" |
*
* @param {Entries_Removeimageat2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_removeimageat2: ((inputs: Entries_Removeimageat2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Removeimageat2Inputs, {
    locale?: "en" | "pt";
}, {}>;
