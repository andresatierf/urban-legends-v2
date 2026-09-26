export { settings_theme as "settings.theme" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_ThemeInputs = {};
/**
* | output |
* | --- |
* | "Theme" |
*
* @param {Settings_ThemeInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const settings_theme: ((inputs?: Settings_ThemeInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_ThemeInputs, {
    locale?: "en" | "pt";
}, {}>;
