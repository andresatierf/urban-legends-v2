export { mission_manage_confirmbody_reopen1 as "mission.manage.confirmBody.reopen" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Confirmbody_Reopen1Inputs = {};
/**
* | output |
* | --- |
* | "Teams can claim it again. Players aren't notified again." |
*
* @param {Mission_Manage_Confirmbody_Reopen1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_confirmbody_reopen1: ((inputs?: Mission_Manage_Confirmbody_Reopen1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Confirmbody_Reopen1Inputs, {
    locale?: "en" | "pt";
}, {}>;
