/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Fulfiltitle1Inputs */

const en_entries_fulfiltitle1 = /** @type {(inputs: Entries_Fulfiltitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fulfil your part`)
};

const pt_entries_fulfiltitle1 = /** @type {(inputs: Entries_Fulfiltitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Completa a tua parte`)
};

/**
* | output |
* | --- |
* | "Fulfil your part" |
*
* @param {Entries_Fulfiltitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_fulfiltitle1 = /** @type {((inputs?: Entries_Fulfiltitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Fulfiltitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_fulfiltitle1(inputs)
	return en_entries_fulfiltitle1(inputs)
});
export { entries_fulfiltitle1 as "entries.fulfilTitle" }