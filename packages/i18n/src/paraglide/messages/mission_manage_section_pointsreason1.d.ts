export { mission_manage_section_pointsreason1 as "mission.manage.section.pointsReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Section_Pointsreason1Inputs = {};
/**
* | output |
* | --- |
* | "What a completion pays, and how often a Team can complete it." |
*
* @param {Mission_Manage_Section_Pointsreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_section_pointsreason1: ((inputs?: Mission_Manage_Section_Pointsreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Section_Pointsreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
