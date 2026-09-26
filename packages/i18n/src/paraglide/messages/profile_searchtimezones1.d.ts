export { profile_searchtimezones1 as "profile.searchTimezones" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Profile_Searchtimezones1Inputs = {};
/**
* | output |
* | --- |
* | "Search time zones" |
*
* @param {Profile_Searchtimezones1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const profile_searchtimezones1: ((inputs?: Profile_Searchtimezones1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Profile_Searchtimezones1Inputs, {
    locale?: "en" | "pt";
}, {}>;
