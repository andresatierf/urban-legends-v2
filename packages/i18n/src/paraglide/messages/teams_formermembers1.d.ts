export { teams_formermembers1 as "teams.formerMembers" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Formermembers1Inputs = {};
/**
* | output |
* | --- |
* | "Former members" |
*
* @param {Teams_Formermembers1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_formermembers1: ((inputs?: Teams_Formermembers1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Formermembers1Inputs, {
    locale?: "en" | "pt";
}, {}>;
