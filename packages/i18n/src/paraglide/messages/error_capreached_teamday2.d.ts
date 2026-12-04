export { error_capreached_teamday2 as "error.capReached.teamDay" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Capreached_Teamday2Inputs = {
    count: NonNullable<unknown>;
    entries: NonNullable<unknown>;
    date: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Your team already has {count} {entries} on {date} (limit: {count} per team per day)." |
*
* @param {Error_Capreached_Teamday2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_capreached_teamday2: ((inputs: Error_Capreached_Teamday2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Capreached_Teamday2Inputs, {
    locale?: "en" | "pt";
}, {}>;
