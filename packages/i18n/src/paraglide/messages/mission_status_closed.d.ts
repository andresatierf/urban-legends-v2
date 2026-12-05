export { mission_status_closed as "mission.status.closed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Status_ClosedInputs = {};
/**
* | output |
* | --- |
* | "Closed" |
*
* @param {Mission_Status_ClosedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_status_closed: ((inputs?: Mission_Status_ClosedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Status_ClosedInputs, {
    locale?: "en" | "pt";
}, {}>;
