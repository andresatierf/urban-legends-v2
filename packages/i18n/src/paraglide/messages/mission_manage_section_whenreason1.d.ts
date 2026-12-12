export { mission_manage_section_whenreason1 as "mission.manage.section.whenReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Section_Whenreason1Inputs = {};
/**
* | output |
* | --- |
* | "Teams can claim it only inside this window." |
*
* @param {Mission_Manage_Section_Whenreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_section_whenreason1: ((inputs?: Mission_Manage_Section_Whenreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Section_Whenreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
