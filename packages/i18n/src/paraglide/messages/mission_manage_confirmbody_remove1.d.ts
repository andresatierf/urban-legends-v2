export { mission_manage_confirmbody_remove1 as "mission.manage.confirmBody.remove" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Confirmbody_Remove1Inputs = {};
/**
* | output |
* | --- |
* | "The mission is deleted. This can't be undone." |
*
* @param {Mission_Manage_Confirmbody_Remove1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_confirmbody_remove1: ((inputs?: Mission_Manage_Confirmbody_Remove1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Confirmbody_Remove1Inputs, {
    locale?: "en" | "pt";
}, {}>;
