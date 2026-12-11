export { teams_captainnamed1 as "teams.captainNamed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Captainnamed1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Captain {name}" |
*
* @param {Teams_Captainnamed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_captainnamed1: ((inputs: Teams_Captainnamed1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Captainnamed1Inputs, {
    locale?: "en" | "pt";
}, {}>;
