export { mission_manage_confirmbody_closenonepending3 as "mission.manage.confirmBody.closeNonePending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Confirmbody_Closenonepending3Inputs = {};
/**
* | output |
* | --- |
* | "Teams can no longer claim it. No claims are pending review." |
*
* @param {Mission_Manage_Confirmbody_Closenonepending3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_confirmbody_closenonepending3: ((inputs?: Mission_Manage_Confirmbody_Closenonepending3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Confirmbody_Closenonepending3Inputs, {
    locale?: "en" | "pt";
}, {}>;
