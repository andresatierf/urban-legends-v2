export { mission_manage_action_remove as "mission.manage.action.remove" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Action_RemoveInputs = {};
/**
* | output |
* | --- |
* | "Delete draft" |
*
* @param {Mission_Manage_Action_RemoveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_action_remove: ((inputs?: Mission_Manage_Action_RemoveInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Action_RemoveInputs, {
    locale?: "en" | "pt";
}, {}>;
