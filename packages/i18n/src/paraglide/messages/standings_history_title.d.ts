export { standings_history_title as "standings.history.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Standings_History_TitleInputs = {};
/**
* | output |
* | --- |
* | "Points over time" |
*
* @param {Standings_History_TitleInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const standings_history_title: ((inputs?: Standings_History_TitleInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Standings_History_TitleInputs, {
    locale?: "en" | "pt";
}, {}>;
