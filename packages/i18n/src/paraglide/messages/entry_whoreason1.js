/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Whoreason1Inputs */

const en_entry_whoreason1 = /** @type {(inputs: Entry_Whoreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Everyone who took part adds their own evidence.`)
};

const pt_entry_whoreason1 = /** @type {(inputs: Entry_Whoreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Cada participante adiciona as suas próprias provas.`)
};

/**
* | output |
* | --- |
* | "Everyone who took part adds their own evidence." |
*
* @param {Entry_Whoreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_whoreason1 = /** @type {((inputs?: Entry_Whoreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Whoreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_whoreason1(inputs)
	return en_entry_whoreason1(inputs)
});
export { entry_whoreason1 as "entry.whoReason" }