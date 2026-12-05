/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_FulfilInputs */

const en_entry_fulfil = /** @type {(inputs: Entry_FulfilInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fulfil`)
};

const pt_entry_fulfil = /** @type {(inputs: Entry_FulfilInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Completar`)
};

/**
* | output |
* | --- |
* | "Fulfil" |
*
* @param {Entry_FulfilInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_fulfil = /** @type {((inputs?: Entry_FulfilInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_FulfilInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_fulfil(inputs)
	return en_entry_fulfil(inputs)
});
export { entry_fulfil as "entry.fulfil" }