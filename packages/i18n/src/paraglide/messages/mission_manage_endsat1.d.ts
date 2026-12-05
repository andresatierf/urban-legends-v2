export { mission_manage_endsat1 as "mission.manage.endsAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Endsat1Inputs = {};
/**
* | output |
* | --- |
* | "Ends" |
*
* @param {Mission_Manage_Endsat1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_endsat1: ((inputs?: Mission_Manage_Endsat1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Endsat1Inputs, {
    locale?: "en" | "pt";
}, {}>;
