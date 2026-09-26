export { profile_timezoneempty1 as "profile.timezoneEmpty" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Profile_Timezoneempty1Inputs = {};
/**
* | output |
* | --- |
* | "No matching time zone" |
*
* @param {Profile_Timezoneempty1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const profile_timezoneempty1: ((inputs?: Profile_Timezoneempty1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Profile_Timezoneempty1Inputs, {
    locale?: "en" | "pt";
}, {}>;
