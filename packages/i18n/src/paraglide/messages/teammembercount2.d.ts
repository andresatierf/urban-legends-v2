export { teammembercount2 as "teamMemberCount" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teammembercount2Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} member" |
* | "other" | "{count} members" |
*
* @param {Teammembercount2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teammembercount2: ((inputs: Teammembercount2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teammembercount2Inputs, {
    locale?: "en" | "pt";
}, {}>;
