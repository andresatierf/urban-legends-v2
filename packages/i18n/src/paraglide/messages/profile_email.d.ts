export { profile_email as "profile.email" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Profile_EmailInputs = {};
/**
* | output |
* | --- |
* | "Email" |
*
* @param {Profile_EmailInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const profile_email: ((inputs?: Profile_EmailInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Profile_EmailInputs, {
    locale?: "en" | "pt";
}, {}>;
