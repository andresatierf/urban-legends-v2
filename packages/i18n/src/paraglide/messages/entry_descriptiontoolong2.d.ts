export { entry_descriptiontoolong2 as "entry.descriptionTooLong" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Entry_Descriptiontoolong2Inputs = {
    max: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Keep the description to {max} characters." |
*
* @param {Entry_Descriptiontoolong2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const entry_descriptiontoolong2: ((inputs: Entry_Descriptiontoolong2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Entry_Descriptiontoolong2Inputs, {
    locale?: "en" | "pt";
}, {}>;
