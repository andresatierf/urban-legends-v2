export { missionclaim_linkedcount2 as "missionClaim.linkedCount" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Linkedcount2Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} linked entry" |
* | "other" | "{count} linked entries" |
*
* @param {Missionclaim_Linkedcount2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_linkedcount2: ((inputs: Missionclaim_Linkedcount2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Linkedcount2Inputs, {
    locale?: "en" | "pt";
}, {}>;
