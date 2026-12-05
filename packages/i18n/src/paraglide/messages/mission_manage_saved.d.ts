export { mission_manage_saved as "mission.manage.saved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_SavedInputs = {};
/**
* | output |
* | --- |
* | "Mission saved." |
*
* @param {Mission_Manage_SavedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_saved: ((inputs?: Mission_Manage_SavedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_SavedInputs, {
    locale?: "en" | "pt";
}, {}>;
