/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Newcompetition_Blankdescription2Inputs */

const en_newcompetition_blankdescription2 = /** @type {(inputs: Newcompetition_Blankdescription2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`One tier, a two-person group rule, manual review and no caps. You set up the rest in Configuration.`)
};

const pt_newcompetition_blankdescription2 = /** @type {(inputs: Newcompetition_Blankdescription2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Um escalão, uma regra de grupo de duas pessoas, revisão manual e sem limites. O resto define-se na Configuração.`)
};

/**
* | output |
* | --- |
* | "One tier, a two-person group rule, manual review and no caps. You set up the rest in Configuration." |
*
* @param {Newcompetition_Blankdescription2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const newcompetition_blankdescription2 = /** @type {((inputs?: Newcompetition_Blankdescription2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Newcompetition_Blankdescription2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_newcompetition_blankdescription2(inputs)
	return en_newcompetition_blankdescription2(inputs)
});
export { newcompetition_blankdescription2 as "newCompetition.blankDescription" }