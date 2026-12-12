export { profile_signoutbody2 as "profile.signOutBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Profile_Signoutbody2Inputs = {};
/**
* | output |
* | --- |
* | "You'll need to sign in again to use Urban Legends on this device." |
*
* @param {Profile_Signoutbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const profile_signoutbody2: ((inputs?: Profile_Signoutbody2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Profile_Signoutbody2Inputs, {
    locale?: "en" | "pt";
}, {}>;
