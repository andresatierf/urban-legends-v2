export { error_capreached_userday2 as "error.capReached.userDay" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Capreached_Userday2Inputs = {
    member: NonNullable<unknown>;
    count: NonNullable<unknown>;
    entries: NonNullable<unknown>;
    date: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{member} already has {count} {entries} on {date} (limit: {count} per person per day)." |
*
* @param {Error_Capreached_Userday2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_capreached_userday2: ((inputs: Error_Capreached_Userday2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Capreached_Userday2Inputs, {
    locale?: "en" | "pt";
}, {}>;
