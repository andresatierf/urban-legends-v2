export { language_label as "language.label" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Language_LabelInputs = {};
/**
* | output |
* | --- |
* | "Language" |
*
* @param {Language_LabelInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const language_label: ((inputs?: Language_LabelInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Language_LabelInputs, {
    locale?: "en" | "pt";
}, {}>;
