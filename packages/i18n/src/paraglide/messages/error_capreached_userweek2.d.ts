export { error_capreached_userweek2 as "error.capReached.userWeek" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Capreached_Userweek2Inputs = {
    member: NonNullable<unknown>;
    count: NonNullable<unknown>;
    entries: NonNullable<unknown>;
    date: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{member} already has {count} {entries} in the week of {date} (limit: {count} per person per week)." |
*
* @param {Error_Capreached_Userweek2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_capreached_userweek2: ((inputs: Error_Capreached_Userweek2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Capreached_Userweek2Inputs, {
    locale?: "en" | "pt";
}, {}>;
