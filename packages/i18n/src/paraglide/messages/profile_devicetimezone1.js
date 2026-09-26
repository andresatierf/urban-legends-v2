/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ zone: NonNullable<unknown> }} Profile_Devicetimezone1Inputs */

const en_profile_devicetimezone1 = /** @type {(inputs: Profile_Devicetimezone1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Device timezone (currently ${i?.zone})`)
};

const pt_profile_devicetimezone1 = /** @type {(inputs: Profile_Devicetimezone1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Fuso horário do dispositivo (atualmente ${i?.zone})`)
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
const profile_devicetimezone1 = /** @type {((inputs: Profile_Devicetimezone1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Profile_Devicetimezone1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_profile_devicetimezone1(inputs)
	return en_profile_devicetimezone1(inputs)
});
export { profile_devicetimezone1 as "profile.deviceTimezone" }