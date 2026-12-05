export { mission_manage_title as "mission.manage.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_TitleInputs = {};
/**
* | output |
* | --- |
* | "Title" |
*
* @param {Mission_Manage_TitleInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_title: ((inputs?: Mission_Manage_TitleInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_TitleInputs, {
    locale?: "en" | "pt";
}, {}>;
