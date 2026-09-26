export { profile_theme as "profile.theme" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Profile_ThemeInputs = {};
/**
* | output |
* | --- |
* | "Theme" |
*
* @param {Profile_ThemeInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const profile_theme: ((inputs?: Profile_ThemeInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Profile_ThemeInputs, {
    locale?: "en" | "pt";
}, {}>;
