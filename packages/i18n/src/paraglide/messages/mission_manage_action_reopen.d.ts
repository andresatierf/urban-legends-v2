export { mission_manage_action_reopen as "mission.manage.action.reopen" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Action_ReopenInputs = {};
/**
* | output |
* | --- |
* | "Reopen" |
*
* @param {Mission_Manage_Action_ReopenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_action_reopen: ((inputs?: Mission_Manage_Action_ReopenInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Action_ReopenInputs, {
    locale?: "en" | "pt";
}, {}>;
