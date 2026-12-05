export { mission_status_open as "mission.status.open" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Status_OpenInputs = {};
/**
* | output |
* | --- |
* | "Open" |
*
* @param {Mission_Status_OpenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_status_open: ((inputs?: Mission_Status_OpenInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Status_OpenInputs, {
    locale?: "en" | "pt";
}, {}>;
