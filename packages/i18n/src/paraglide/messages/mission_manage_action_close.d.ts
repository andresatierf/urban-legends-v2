export { mission_manage_action_close as "mission.manage.action.close" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Action_CloseInputs = {};
/**
* | output |
* | --- |
* | "Close" |
*
* @param {Mission_Manage_Action_CloseInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_action_close: ((inputs?: Mission_Manage_Action_CloseInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Action_CloseInputs, {
    locale?: "en" | "pt";
}, {}>;
