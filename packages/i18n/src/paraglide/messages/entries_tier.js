/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_TierInputs */

const en_entries_tier = /** @type {(inputs: Entries_TierInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Tier`)
};

const pt_entries_tier = /** @type {(inputs: Entries_TierInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nível`)
};

/**
* | output |
* | --- |
* | "Tier" |
*
* @param {Entries_TierInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_tier = /** @type {((inputs?: Entries_TierInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_TierInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_tier(inputs)
	return en_entries_tier(inputs)
});
export { entries_tier as "entries.tier" }