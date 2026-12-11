export { mission_filter_all as "mission.filter.all" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Filter_AllInputs = {};
/**
* | output |
* | --- |
* | "All missions" |
*
* @param {Mission_Filter_AllInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_filter_all: ((inputs?: Mission_Filter_AllInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Filter_AllInputs, {
    locale?: "en" | "pt";
}, {}>;
