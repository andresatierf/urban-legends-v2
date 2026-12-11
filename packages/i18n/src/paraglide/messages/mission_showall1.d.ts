export { mission_showall1 as "mission.showAll" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Showall1Inputs = {};
/**
* | output |
* | --- |
* | "Show all missions" |
*
* @param {Mission_Showall1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_showall1: ((inputs?: Mission_Showall1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Showall1Inputs, {
    locale?: "en" | "pt";
}, {}>;
