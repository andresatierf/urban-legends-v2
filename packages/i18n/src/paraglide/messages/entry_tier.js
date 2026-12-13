/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_TierInputs */

const en_entry_tier = /** @type {(inputs: Entry_TierInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Tier`)
};

const pt_entry_tier = /** @type {(inputs: Entry_TierInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Escalão`)
};

/**
* | output |
* | --- |
* | "Tier" |
*
* @param {Entry_TierInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_tier = /** @type {((inputs?: Entry_TierInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_TierInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_tier(inputs)
	return en_entry_tier(inputs)
});
export { entry_tier as "entry.tier" }