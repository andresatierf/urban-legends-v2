export { settings_themedark1 as "settings.themeDark" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Themedark1Inputs = {};
/**
* | output |
* | --- |
* | "Dark" |
*
* @param {Settings_Themedark1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const settings_themedark1: ((inputs?: Settings_Themedark1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Themedark1Inputs, {
    locale?: "en" | "pt";
}, {}>;
