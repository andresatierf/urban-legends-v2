export { entry_removeimageat2 as "entry.removeImageAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Removeimageat2Inputs = {
    index: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Remove image {index}" |
*
* @param {Entry_Removeimageat2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_removeimageat2: ((inputs: Entry_Removeimageat2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Removeimageat2Inputs, {
    locale?: "en" | "pt";
}, {}>;
