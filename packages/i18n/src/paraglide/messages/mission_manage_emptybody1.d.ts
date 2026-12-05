export { mission_manage_emptybody1 as "mission.manage.emptyBody" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Emptybody1Inputs = {};
/**
* | output |
* | --- |
* | "A new mission starts as a draft that Teams don't see." |
*
* @param {Mission_Manage_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_emptybody1: ((inputs?: Mission_Manage_Emptybody1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Emptybody1Inputs, {
    locale?: "en" | "pt";
}, {}>;
