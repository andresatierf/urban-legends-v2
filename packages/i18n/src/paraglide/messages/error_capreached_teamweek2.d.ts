export { error_capreached_teamweek2 as "error.capReached.teamWeek" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Capreached_Teamweek2Inputs = {
    count: NonNullable<unknown>;
    entries: NonNullable<unknown>;
    date: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Your team already has {count} {entries} in the week of {date} (limit: {count} per team per week)." |
*
* @param {Error_Capreached_Teamweek2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_capreached_teamweek2: ((inputs: Error_Capreached_Teamweek2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Capreached_Teamweek2Inputs, {
    locale?: "en" | "pt";
}, {}>;
