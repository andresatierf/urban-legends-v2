export { competition_status_ended as "competition.status.ended" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Status_EndedInputs = {};
/**
* | output |
* | --- |
* | "Ended" |
*
* @param {Competition_Status_EndedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_status_ended: ((inputs?: Competition_Status_EndedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Status_EndedInputs, {
    locale?: "en" | "pt";
}, {}>;
