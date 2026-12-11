export { mission_filter_closed as "mission.filter.closed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Filter_ClosedInputs = {};
/**
* | output |
* | --- |
* | "Closed" |
*
* @param {Mission_Filter_ClosedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_filter_closed: ((inputs?: Mission_Filter_ClosedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Filter_ClosedInputs, {
    locale?: "en" | "pt";
}, {}>;
