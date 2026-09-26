export { language_pt as "language.pt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Language_PtInputs = {};
/**
* | output |
* | --- |
* | "Português" |
*
* @param {Language_PtInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const language_pt: ((inputs?: Language_PtInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Language_PtInputs, {
    locale?: "en" | "pt";
}, {}>;
