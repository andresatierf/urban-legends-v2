export { profile_timezone as "profile.timezone" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Profile_TimezoneInputs = {};
/**
* | output |
* | --- |
* | "Display timezone" |
*
* @param {Profile_TimezoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const profile_timezone: ((inputs?: Profile_TimezoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Profile_TimezoneInputs, {
    locale?: "en" | "pt";
}, {}>;
