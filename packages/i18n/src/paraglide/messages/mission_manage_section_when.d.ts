export { mission_manage_section_when as "mission.manage.section.when" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Section_WhenInputs = {};
/**
* | output |
* | --- |
* | "When" |
*
* @param {Mission_Manage_Section_WhenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_section_when: ((inputs?: Mission_Manage_Section_WhenInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Section_WhenInputs, {
    locale?: "en" | "pt";
}, {}>;
