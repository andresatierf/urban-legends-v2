export { mission_filter_open as "mission.filter.open" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Filter_OpenInputs = {};
/**
* | output |
* | --- |
* | "Open" |
*
* @param {Mission_Filter_OpenInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_filter_open: ((inputs?: Mission_Filter_OpenInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Filter_OpenInputs, {
    locale?: "en" | "pt";
}, {}>;
