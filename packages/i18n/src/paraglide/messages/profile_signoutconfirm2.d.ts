export { profile_signoutconfirm2 as "profile.signOutConfirm" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Profile_Signoutconfirm2Inputs = {};
/**
* | output |
* | --- |
* | "Sign out?" |
*
* @param {Profile_Signoutconfirm2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const profile_signoutconfirm2: ((inputs?: Profile_Signoutconfirm2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Profile_Signoutconfirm2Inputs, {
    locale?: "en" | "pt";
}, {}>;
