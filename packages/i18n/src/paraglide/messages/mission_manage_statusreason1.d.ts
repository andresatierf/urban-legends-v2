export { mission_manage_statusreason1 as "mission.manage.statusReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Statusreason1Inputs = {};
/**
* | output |
* | --- |
* | "Teams see an open Mission; a closed one takes no new claims." |
*
* @param {Mission_Manage_Statusreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_statusreason1: ((inputs?: Mission_Manage_Statusreason1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Statusreason1Inputs, {
    locale?: "en" | "pt";
}, {}>;
