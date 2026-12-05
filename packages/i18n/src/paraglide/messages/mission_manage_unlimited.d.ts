export { mission_manage_unlimited as "mission.manage.unlimited" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_UnlimitedInputs = {};
/**
* | output |
* | --- |
* | "Unlimited" |
*
* @param {Mission_Manage_UnlimitedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_unlimited: ((inputs?: Mission_Manage_UnlimitedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_UnlimitedInputs, {
    locale?: "en" | "pt";
}, {}>;
