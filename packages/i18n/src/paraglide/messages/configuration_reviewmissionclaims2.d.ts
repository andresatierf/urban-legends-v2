export { configuration_reviewmissionclaims2 as "configuration.reviewMissionClaims" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Reviewmissionclaims2Inputs = {};
/**
* | output |
* | --- |
* | "Mission claims" |
*
* @param {Configuration_Reviewmissionclaims2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_reviewmissionclaims2: ((inputs?: Configuration_Reviewmissionclaims2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Reviewmissionclaims2Inputs, {
    locale?: "en" | "pt";
}, {}>;
