export { mission_manage_confirmtitle_remove1 as "mission.manage.confirmTitle.remove" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Confirmtitle_Remove1Inputs = {};
/**
* | output |
* | --- |
* | "Delete this draft?" |
*
* @param {Mission_Manage_Confirmtitle_Remove1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_confirmtitle_remove1: ((inputs?: Mission_Manage_Confirmtitle_Remove1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Confirmtitle_Remove1Inputs, {
    locale?: "en" | "pt";
}, {}>;
