export { mission_manage_none as "mission.manage.none" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_NoneInputs = {};
/**
* | output |
* | --- |
* | "No missions yet. A new mission starts as a draft that Teams don't see." |
*
* @param {Mission_Manage_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_none: ((inputs?: Mission_Manage_NoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_NoneInputs, {
    locale?: "en" | "pt";
}, {}>;
