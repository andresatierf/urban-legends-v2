export { pushentryapproved2 as "pushEntryApproved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Pushentryapproved2Inputs = {
    mission: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Your entry for {mission} was approved" |
*
* @param {Pushentryapproved2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const pushentryapproved2: ((inputs: Pushentryapproved2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Pushentryapproved2Inputs, {
    locale?: "en" | "pt";
}, {}>;
