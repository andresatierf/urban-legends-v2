export { mission_manage_startsat1 as "mission.manage.startsAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Startsat1Inputs = {};
/**
* | output |
* | --- |
* | "Starts" |
*
* @param {Mission_Manage_Startsat1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_startsat1: ((inputs?: Mission_Manage_Startsat1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Startsat1Inputs, {
    locale?: "en" | "pt";
}, {}>;
