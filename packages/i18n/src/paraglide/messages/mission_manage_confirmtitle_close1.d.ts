export { mission_manage_confirmtitle_close1 as "mission.manage.confirmTitle.close" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Confirmtitle_Close1Inputs = {};
/**
* | output |
* | --- |
* | "Close this mission?" |
*
* @param {Mission_Manage_Confirmtitle_Close1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_confirmtitle_close1: ((inputs?: Mission_Manage_Confirmtitle_Close1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Confirmtitle_Close1Inputs, {
    locale?: "en" | "pt";
}, {}>;
