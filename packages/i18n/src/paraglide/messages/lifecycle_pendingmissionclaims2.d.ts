export { lifecycle_pendingmissionclaims2 as "lifecycle.pendingMissionClaims" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Pendingmissionclaims2Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} pending mission claim" |
* | "other" | "{count} pending mission claims" |
*
* @param {Lifecycle_Pendingmissionclaims2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_pendingmissionclaims2: ((inputs: Lifecycle_Pendingmissionclaims2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Pendingmissionclaims2Inputs, {
    locale?: "en" | "pt";
}, {}>;
