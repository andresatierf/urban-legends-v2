export { entries_descriptiontoolong2 as "entries.descriptionTooLong" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entries_Descriptiontoolong2Inputs = {
    max: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Keep the description to {max} characters." |
*
* @param {Entries_Descriptiontoolong2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entries_descriptiontoolong2: ((inputs: Entries_Descriptiontoolong2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entries_Descriptiontoolong2Inputs, {
    locale?: "en" | "pt";
}, {}>;
