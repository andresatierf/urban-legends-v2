export { competition_count as "competition.count" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_CountInputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} competition" |
* | "other" | "{count} competitions" |
*
* @param {Competition_CountInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_count: ((inputs: Competition_CountInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_CountInputs, {
    locale?: "en" | "pt";
}, {}>;
