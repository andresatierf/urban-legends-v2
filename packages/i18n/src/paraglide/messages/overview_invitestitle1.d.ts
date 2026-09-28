export { overview_invitestitle1 as "overview.invitesTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Invitestitle1Inputs = {};
/**
* | output |
* | --- |
* | "Invitations" |
*
* @param {Overview_Invitestitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_invitestitle1: ((inputs?: Overview_Invitestitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Invitestitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
