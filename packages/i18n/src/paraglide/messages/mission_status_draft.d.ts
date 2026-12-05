export { mission_status_draft as "mission.status.draft" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Status_DraftInputs = {};
/**
* | output |
* | --- |
* | "Draft" |
*
* @param {Mission_Status_DraftInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_status_draft: ((inputs?: Mission_Status_DraftInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Status_DraftInputs, {
    locale?: "en" | "pt";
}, {}>;
