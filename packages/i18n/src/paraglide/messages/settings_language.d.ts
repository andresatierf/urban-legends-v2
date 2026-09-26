export { settings_language as "settings.language" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_LanguageInputs = {};
/**
* | output |
* | --- |
* | "Language" |
*
* @param {Settings_LanguageInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const settings_language: ((inputs?: Settings_LanguageInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_LanguageInputs, {
    locale?: "en" | "pt";
}, {}>;
