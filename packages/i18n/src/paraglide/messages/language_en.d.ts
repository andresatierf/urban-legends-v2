export { language_en as "language.en" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Language_EnInputs = {};
/**
* | output |
* | --- |
* | "English" |
*
* @param {Language_EnInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const language_en: ((inputs?: Language_EnInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Language_EnInputs, {
    locale?: "en" | "pt";
}, {}>;
