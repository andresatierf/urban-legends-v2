export { profile_signout1 as "profile.signOut" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Profile_Signout1Inputs = {};
/**
* | output |
* | --- |
* | "Sign out" |
*
* @param {Profile_Signout1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const profile_signout1: ((inputs?: Profile_Signout1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Profile_Signout1Inputs, {
    locale?: "en" | "pt";
}, {}>;
