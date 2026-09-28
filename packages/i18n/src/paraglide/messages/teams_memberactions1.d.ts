export { teams_memberactions1 as "teams.memberActions" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Memberactions1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Actions for {name}" |
*
* @param {Teams_Memberactions1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_memberactions1: ((inputs: Teams_Memberactions1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Memberactions1Inputs, {
    locale?: "en" | "pt";
}, {}>;
