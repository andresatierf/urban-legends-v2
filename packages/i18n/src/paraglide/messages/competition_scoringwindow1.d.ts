export { competition_scoringwindow1 as "competition.scoringWindow" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Scoringwindow1Inputs = {
    start: NonNullable<unknown>;
    end: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Scoring: {start} – {end}" |
*
* @param {Competition_Scoringwindow1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_scoringwindow1: ((inputs: Competition_Scoringwindow1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Scoringwindow1Inputs, {
    locale?: "en" | "pt";
}, {}>;
