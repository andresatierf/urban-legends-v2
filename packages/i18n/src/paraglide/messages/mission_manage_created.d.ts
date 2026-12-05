export { mission_manage_created as "mission.manage.created" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_CreatedInputs = {};
/**
* | output |
* | --- |
* | "Mission created." |
*
* @param {Mission_Manage_CreatedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_created: ((inputs?: Mission_Manage_CreatedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_CreatedInputs, {
    locale?: "en" | "pt";
}, {}>;
