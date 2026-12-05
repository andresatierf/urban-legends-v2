/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Seeall1Inputs */

const en_entries_seeall1 = /** @type {(inputs: Entries_Seeall1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`See all`)
};

const pt_entries_seeall1 = /** @type {(inputs: Entries_Seeall1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ver todos`)
};

/**
* | output |
* | --- |
* | "See all" |
*
* @param {Entries_Seeall1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_seeall1 = /** @type {((inputs?: Entries_Seeall1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Seeall1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_seeall1(inputs)
	return en_entries_seeall1(inputs)
});
export { entries_seeall1 as "entries.seeAll" }