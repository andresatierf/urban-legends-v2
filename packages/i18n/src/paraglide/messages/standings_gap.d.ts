export { standings_gap as "standings.gap" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_GapInputs = {
    gap: NonNullable<unknown>;
    rank: NonNullable<unknown>;
};
/**
* | gap | output |
* | --- | --- |
* | * | "−{gapText} to #{rank}" |
*
* @param {Standings_GapInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_gap: ((inputs: Standings_GapInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_GapInputs, {
    locale?: "en" | "pt";
}, {}>;
