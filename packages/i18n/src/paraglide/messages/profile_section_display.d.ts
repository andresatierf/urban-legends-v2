export { profile_section_display as "profile.section.display" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Profile_Section_DisplayInputs = {};
/**
* | output |
* | --- |
* | "Display" |
*
* @param {Profile_Section_DisplayInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const profile_section_display: ((inputs?: Profile_Section_DisplayInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Profile_Section_DisplayInputs, {
    locale?: "en" | "pt";
}, {}>;
