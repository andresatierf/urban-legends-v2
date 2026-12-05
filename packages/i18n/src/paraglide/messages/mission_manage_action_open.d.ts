export { mission_manage_action_open as "mission.manage.action.open" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Action_OpenInputs = {};
/**
* | output |
* | --- |
* | "Open" |
*
* @param {Mission_Manage_Action_OpenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_action_open: ((inputs?: Mission_Manage_Action_OpenInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Action_OpenInputs, {
    locale?: "en" | "pt";
}, {}>;
