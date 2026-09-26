export { settings_themesystem1 as "settings.themeSystem" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Themesystem1Inputs = {};
/**
* | output |
* | --- |
* | "System" |
*
* @param {Settings_Themesystem1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const settings_themesystem1: ((inputs?: Settings_Themesystem1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Themesystem1Inputs, {
    locale?: "en" | "pt";
}, {}>;
