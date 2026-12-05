/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Changedmeanwhile1Inputs */

const en_entry_changedmeanwhile1 = /** @type {(inputs: Entry_Changedmeanwhile1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`This entry changed in the meantime. Check it and try again.`)
};

const pt_entry_changedmeanwhile1 = /** @type {(inputs: Entry_Changedmeanwhile1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Este registo mudou entretanto. Verifica-o e tenta de novo.`)
};

/**
* | output |
* | --- |
* | "This entry changed in the meantime. Check it and try again." |
*
* @param {Entry_Changedmeanwhile1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_changedmeanwhile1 = /** @type {((inputs?: Entry_Changedmeanwhile1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Changedmeanwhile1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_changedmeanwhile1(inputs)
	return en_entry_changedmeanwhile1(inputs)
});
export { entry_changedmeanwhile1 as "entry.changedMeanwhile" }