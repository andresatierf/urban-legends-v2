export { missions_status_draft as "missions.status.draft" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_Status_DraftInputs = {};
/**
* | output |
* | --- |
* | "Draft" |
*
* @param {Missions_Status_DraftInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_status_draft: ((inputs?: Missions_Status_DraftInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_Status_DraftInputs, {
    locale?: "en" | "pt";
}, {}>;
