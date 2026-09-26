export { profile_language as "profile.language" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Profile_LanguageInputs = {};
/**
* | output |
* | --- |
* | "Language" |
*
* @param {Profile_LanguageInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const profile_language: ((inputs?: Profile_LanguageInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Profile_LanguageInputs, {
    locale?: "en" | "pt";
}, {}>;
