export { teams_membercount1 as "teams.memberCount" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Membercount1Inputs = {
    count: NonNullable<unknown>;
    max: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{count} / {max}" |
*
* @param {Teams_Membercount1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_membercount1: ((inputs: Teams_Membercount1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Membercount1Inputs, {
    locale?: "en" | "pt";
}, {}>;
