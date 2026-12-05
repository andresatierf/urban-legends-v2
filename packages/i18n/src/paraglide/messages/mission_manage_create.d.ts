export { mission_manage_create as "mission.manage.create" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_CreateInputs = {};
/**
* | output |
* | --- |
* | "Create mission" |
*
* @param {Mission_Manage_CreateInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_create: ((inputs?: Mission_Manage_CreateInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_CreateInputs, {
    locale?: "en" | "pt";
}, {}>;
