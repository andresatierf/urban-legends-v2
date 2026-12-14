export { overview_chartyourteam2 as "overview.chartYourTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Chartyourteam2Inputs = {
    name: NonNullable<unknown>;
    points: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Your team, {name}, has {points}." |
*
* @param {Overview_Chartyourteam2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_chartyourteam2: ((inputs: Overview_Chartyourteam2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Chartyourteam2Inputs, {
    locale?: "en" | "pt";
}, {}>;
