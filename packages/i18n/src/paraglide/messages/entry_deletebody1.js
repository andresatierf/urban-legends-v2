/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Deletebody1Inputs */

const en_entry_deletebody1 = /** @type {(inputs: Entry_Deletebody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The entry and all of its evidence are deleted. This can't be undone.`)
};

const pt_entry_deletebody1 = /** @type {(inputs: Entry_Deletebody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O registo e todas as suas provas são apagados. Não é possível desfazer.`)
};

/**
* | output |
* | --- |
* | "The entry and all of its evidence are deleted. This can't be undone." |
*
* @param {Entry_Deletebody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_deletebody1 = /** @type {((inputs?: Entry_Deletebody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Deletebody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_deletebody1(inputs)
	return en_entry_deletebody1(inputs)
});
export { entry_deletebody1 as "entry.deleteBody" }