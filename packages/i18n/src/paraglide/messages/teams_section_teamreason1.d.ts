export { teams_section_teamreason1 as "teams.section.teamReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Section_Teamreason1Inputs = {};
/**
* | output |
* | --- |
* | "Its name, and who can join it." |
*
* @param {Teams_Section_Teamreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_section_teamreason1: ((inputs?: Teams_Section_Teamreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Section_Teamreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
