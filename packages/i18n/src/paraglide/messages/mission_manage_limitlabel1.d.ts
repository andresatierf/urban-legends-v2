export { mission_manage_limitlabel1 as "mission.manage.limitLabel" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Limitlabel1Inputs = {};
/**
* | output |
* | --- |
* | "Completions per team" |
*
* @param {Mission_Manage_Limitlabel1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_limitlabel1: ((inputs?: Mission_Manage_Limitlabel1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Limitlabel1Inputs, {
    locale?: "en" | "pt";
}, {}>;
