export { mission_manage_confirmtitle_reopen1 as "mission.manage.confirmTitle.reopen" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Confirmtitle_Reopen1Inputs = {};
/**
* | output |
* | --- |
* | "Reopen this mission?" |
*
* @param {Mission_Manage_Confirmtitle_Reopen1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_confirmtitle_reopen1: ((inputs?: Mission_Manage_Confirmtitle_Reopen1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Confirmtitle_Reopen1Inputs, {
    locale?: "en" | "pt";
}, {}>;
