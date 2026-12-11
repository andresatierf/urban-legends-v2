/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Proofreason1Inputs */

const en_entry_proofreason1 = /** @type {(inputs: Entry_Proofreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Photos that show your part.`)
};

const pt_entry_proofreason1 = /** @type {(inputs: Entry_Proofreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fotografias que mostram a tua parte.`)
};

/**
* | output |
* | --- |
* | "Photos that show your part." |
*
* @param {Entry_Proofreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_proofreason1 = /** @type {((inputs?: Entry_Proofreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Proofreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_proofreason1(inputs)
	return en_entry_proofreason1(inputs)
});
export { entry_proofreason1 as "entry.proofReason" }