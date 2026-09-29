export { overview_invitesheading1 as "overview.invitesHeading" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Invitesheading1Inputs = {};
/**
* | output |
* | --- |
* | "Your invites" |
*
* @param {Overview_Invitesheading1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_invitesheading1: ((inputs?: Overview_Invitesheading1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Invitesheading1Inputs, {
    locale?: "en" | "pt";
}, {}>;
