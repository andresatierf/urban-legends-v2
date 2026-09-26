/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Noneopenbody2Inputs */

const en_competition_noneopenbody2 = /** @type {(inputs: Competition_Noneopenbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`There's no competition open to you right now. Switch to a past one, or check back when registration opens.`)
};

const pt_competition_noneopenbody2 = /** @type {(inputs: Competition_Noneopenbody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Não tens nenhuma competição aberta neste momento. Muda para uma anterior ou volta quando as inscrições abrirem.`)
};

/**
* | output |
* | --- |
* | "There's no competition open to you right now. Switch to a past one, or check back when registration opens." |
*
* @param {Competition_Noneopenbody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_noneopenbody2 = /** @type {((inputs?: Competition_Noneopenbody2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Noneopenbody2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_noneopenbody2(inputs)
	return en_competition_noneopenbody2(inputs)
});
export { competition_noneopenbody2 as "competition.noneOpenBody" }