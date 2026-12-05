export { entries_removeimage1 as "entries.removeImage" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Removeimage1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Remove {name}" |
*
* @param {Entries_Removeimage1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_removeimage1: ((inputs: Entries_Removeimage1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Removeimage1Inputs, {
    locale?: "en" | "pt";
}, {}>;
