export { mission_manage_section_points as "mission.manage.section.points" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Section_PointsInputs = {};
/**
* | output |
* | --- |
* | "Reward" |
*
* @param {Mission_Manage_Section_PointsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_section_points: ((inputs?: Mission_Manage_Section_PointsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Section_PointsInputs, {
    locale?: "en" | "pt";
}, {}>;
