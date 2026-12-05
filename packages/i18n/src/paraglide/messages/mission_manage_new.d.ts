export { mission_manage_new as "mission.manage.new" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_NewInputs = {};
/**
* | output |
* | --- |
* | "New mission" |
*
* @param {Mission_Manage_NewInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_new: ((inputs?: Mission_Manage_NewInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_NewInputs, {
    locale?: "en" | "pt";
}, {}>;
