export { settings_languagept1 as "settings.languagePt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Languagept1Inputs = {};
/**
* | output |
* | --- |
* | "Português" |
*
* @param {Settings_Languagept1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const settings_languagept1: ((inputs?: Settings_Languagept1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Languagept1Inputs, {
    locale?: "en" | "pt";
}, {}>;
