export { mission_manage_section_whatreason1 as "mission.manage.section.whatReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Section_Whatreason1Inputs = {};
/**
* | output |
* | --- |
* | "What a Team must do to complete it." |
*
* @param {Mission_Manage_Section_Whatreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_section_whatreason1: ((inputs?: Mission_Manage_Section_Whatreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Section_Whatreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
