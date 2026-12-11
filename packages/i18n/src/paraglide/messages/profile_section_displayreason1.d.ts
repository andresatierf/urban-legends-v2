export { profile_section_displayreason1 as "profile.section.displayReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Profile_Section_Displayreason1Inputs = {};
/**
* | output |
* | --- |
* | "How dates, words and colours appear to you." |
*
* @param {Profile_Section_Displayreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const profile_section_displayreason1: ((inputs?: Profile_Section_Displayreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Profile_Section_Displayreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
