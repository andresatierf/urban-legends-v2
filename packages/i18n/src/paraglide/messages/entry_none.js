/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_NoneInputs */

const en_entry_none = /** @type {(inputs: Entry_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No entries yet. Record your team's first one.`)
};

const pt_entry_none = /** @type {(inputs: Entry_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem registos. Regista o primeiro da tua equipa.`)
};

/**
* | output |
* | --- |
* | "No entries yet. Record your team's first one." |
*
* @param {Entry_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_none = /** @type {((inputs?: Entry_NoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_NoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_none(inputs)
	return en_entry_none(inputs)
});
export { entry_none as "entry.none" }