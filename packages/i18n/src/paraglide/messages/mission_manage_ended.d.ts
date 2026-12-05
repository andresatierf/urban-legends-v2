export { mission_manage_ended as "mission.manage.ended" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_EndedInputs = {};
/**
* | output |
* | --- |
* | "This competition has ended, so its missions can no longer change." |
*
* @param {Mission_Manage_EndedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_ended: ((inputs?: Mission_Manage_EndedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_EndedInputs, {
    locale?: "en" | "pt";
}, {}>;
