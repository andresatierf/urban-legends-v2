export { mission_manage_confirmbody_close1 as "mission.manage.confirmBody.close" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Manage_Confirmbody_Close1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "Teams can no longer claim it. {count} claim is still pending review." |
* | "other" | "Teams can no longer claim it. {count} claims are still pending review." |
*
* @param {Mission_Manage_Confirmbody_Close1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_manage_confirmbody_close1: ((inputs: Mission_Manage_Confirmbody_Close1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Manage_Confirmbody_Close1Inputs, {
    locale?: "en" | "pt";
}, {}>;
