export { settings_languageen1 as "settings.languageEn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Languageen1Inputs = {};
/**
* | output |
* | --- |
* | "English" |
*
* @param {Settings_Languageen1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const settings_languageen1: ((inputs?: Settings_Languageen1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Languageen1Inputs, {
    locale?: "en" | "pt";
}, {}>;
