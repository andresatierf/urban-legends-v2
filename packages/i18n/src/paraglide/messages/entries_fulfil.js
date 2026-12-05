/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_FulfilInputs */

const en_entries_fulfil = /** @type {(inputs: Entries_FulfilInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fulfil`)
};

const pt_entries_fulfil = /** @type {(inputs: Entries_FulfilInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Completar`)
};

/**
* | output |
* | --- |
* | "Fulfil" |
*
* @param {Entries_FulfilInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_fulfil = /** @type {((inputs?: Entries_FulfilInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_FulfilInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_fulfil(inputs)
	return en_entries_fulfil(inputs)
});
export { entries_fulfil as "entries.fulfil" }