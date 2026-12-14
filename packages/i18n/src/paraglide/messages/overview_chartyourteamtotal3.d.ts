export { overview_chartyourteamtotal3 as "overview.chartYourTeamTotal" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Chartyourteamtotal3Inputs = {
    name: NonNullable<unknown>;
    points: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Your team, {name}, has {points}." |
*
* @param {Overview_Chartyourteamtotal3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_chartyourteamtotal3: ((inputs: Overview_Chartyourteamtotal3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Chartyourteamtotal3Inputs, {
    locale?: "en" | "pt";
}, {}>;
