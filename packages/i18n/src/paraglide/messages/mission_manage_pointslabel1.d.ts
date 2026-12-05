export { mission_manage_pointslabel1 as "mission.manage.pointsLabel" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Pointslabel1Inputs = {};
/**
* | output |
* | --- |
* | "Points" |
*
* @param {Mission_Manage_Pointslabel1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_pointslabel1: ((inputs?: Mission_Manage_Pointslabel1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Pointslabel1Inputs, {
    locale?: "en" | "pt";
}, {}>;
