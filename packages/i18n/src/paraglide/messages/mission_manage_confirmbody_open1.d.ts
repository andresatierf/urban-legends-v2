export { mission_manage_confirmbody_open1 as "mission.manage.confirmBody.open" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Confirmbody_Open1Inputs = {};
/**
* | output |
* | --- |
* | "Every Player is notified and Teams can claim it. An opened mission can't be deleted." |
*
* @param {Mission_Manage_Confirmbody_Open1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_confirmbody_open1: ((inputs?: Mission_Manage_Confirmbody_Open1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Confirmbody_Open1Inputs, {
    locale?: "en" | "pt";
}, {}>;
