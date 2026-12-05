export { mission_manage_save as "mission.manage.save" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_SaveInputs = {};
/**
* | output |
* | --- |
* | "Save changes" |
*
* @param {Mission_Manage_SaveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_save: ((inputs?: Mission_Manage_SaveInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_SaveInputs, {
    locale?: "en" | "pt";
}, {}>;
