/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ mission: NonNullable<unknown> }} Pushentryapproved2Inputs */

const en_pushentryapproved2 = /** @type {(inputs: Pushentryapproved2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Your entry for ${i?.mission} was approved`)
};

const pt_pushentryapproved2 = /** @type {(inputs: Pushentryapproved2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`A tua entrada para ${i?.mission} foi aprovada`)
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
const pushentryapproved2 = /** @type {((inputs: Pushentryapproved2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Pushentryapproved2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_pushentryapproved2(inputs)
	return en_pushentryapproved2(inputs)
});
export { pushentryapproved2 as "pushEntryApproved" }