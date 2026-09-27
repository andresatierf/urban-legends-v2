export { overview_nextstepbody_ended2 as "overview.nextStepBody.ended" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Nextstepbody_Ended2Inputs = {};
/**
* | output |
* | --- |
* | "Active: end the competition when scoring is over." |
*
* @param {Overview_Nextstepbody_Ended2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_nextstepbody_ended2: ((inputs?: Overview_Nextstepbody_Ended2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Nextstepbody_Ended2Inputs, {
    locale?: "en" | "pt";
}, {}>;
