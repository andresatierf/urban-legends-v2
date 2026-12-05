/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Whotookpart2Inputs */

const en_entry_whotookpart2 = /** @type {(inputs: Entry_Whotookpart2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Who took part`)
};

const pt_entry_whotookpart2 = /** @type {(inputs: Entry_Whotookpart2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Quem participou`)
};

/**
* | output |
* | --- |
* | "Who took part" |
*
* @param {Entry_Whotookpart2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_whotookpart2 = /** @type {((inputs?: Entry_Whotookpart2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Whotookpart2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_whotookpart2(inputs)
	return en_entry_whotookpart2(inputs)
});
export { entry_whotookpart2 as "entry.whoTookPart" }