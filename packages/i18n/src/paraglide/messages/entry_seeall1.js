/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Seeall1Inputs */

const en_entry_seeall1 = /** @type {(inputs: Entry_Seeall1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`See all`)
};

const pt_entry_seeall1 = /** @type {(inputs: Entry_Seeall1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ver todos`)
};

/**
* | output |
* | --- |
* | "See all" |
*
* @param {Entry_Seeall1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_seeall1 = /** @type {((inputs?: Entry_Seeall1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Seeall1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_seeall1(inputs)
	return en_entry_seeall1(inputs)
});
export { entry_seeall1 as "entry.seeAll" }