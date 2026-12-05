export { mission_manage_status as "mission.manage.status" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_StatusInputs = {};
/**
* | output |
* | --- |
* | "Status" |
*
* @param {Mission_Manage_StatusInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_status: ((inputs?: Mission_Manage_StatusInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_StatusInputs, {
    locale?: "en" | "pt";
}, {}>;
