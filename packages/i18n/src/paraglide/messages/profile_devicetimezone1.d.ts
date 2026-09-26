export { profile_devicetimezone1 as "profile.deviceTimezone" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Profile_Devicetimezone1Inputs = {
    zone: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Device timezone (currently {zone})" |
*
* @param {Profile_Devicetimezone1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const profile_devicetimezone1: ((inputs: Profile_Devicetimezone1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Profile_Devicetimezone1Inputs, {
    locale?: "en" | "pt";
}, {}>;
