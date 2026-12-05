export { mission_manage_removed as "mission.manage.removed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_RemovedInputs = {};
/**
* | output |
* | --- |
* | "Mission deleted." |
*
* @param {Mission_Manage_RemovedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_removed: ((inputs?: Mission_Manage_RemovedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_RemovedInputs, {
    locale?: "en" | "pt";
}, {}>;
