export { competition_status_active as "competition.status.active" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Status_ActiveInputs = {};
/**
* | output |
* | --- |
* | "Active" |
*
* @param {Competition_Status_ActiveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_status_active: ((inputs?: Competition_Status_ActiveInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Status_ActiveInputs, {
    locale?: "en" | "pt";
}, {}>;
