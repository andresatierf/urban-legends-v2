export { entry_removeimage1 as "entry.removeImage" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Removeimage1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Remove {name}" |
*
* @param {Entry_Removeimage1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_removeimage1: ((inputs: Entry_Removeimage1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Removeimage1Inputs, {
    locale?: "en" | "pt";
}, {}>;
