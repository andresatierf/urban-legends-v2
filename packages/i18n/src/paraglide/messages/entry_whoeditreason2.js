/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Whoeditreason2Inputs */

const en_entry_whoeditreason2 = /** @type {(inputs: Entry_Whoeditreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Removing a member deletes their evidence at once.`)
};

const pt_entry_whoeditreason2 = /** @type {(inputs: Entry_Whoeditreason2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Remover um membro apaga logo as suas provas.`)
};

/**
* | output |
* | --- |
* | "Removing a member deletes their evidence at once." |
*
* @param {Entry_Whoeditreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_whoeditreason2 = /** @type {((inputs?: Entry_Whoeditreason2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Whoeditreason2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_whoeditreason2(inputs)
	return en_entry_whoeditreason2(inputs)
});
export { entry_whoeditreason2 as "entry.whoEditReason" }