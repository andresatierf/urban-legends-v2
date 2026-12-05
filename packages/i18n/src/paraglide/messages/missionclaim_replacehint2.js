/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Missionclaim_Replacehint2Inputs */

const en_missionclaim_replacehint2 = /** @type {(inputs: Missionclaim_Replacehint2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The images you add replace the claim's current evidence.`)
};

const pt_missionclaim_replacehint2 = /** @type {(inputs: Missionclaim_Replacehint2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As imagens que adicionares substituem as provas atuais do pedido.`)
};

/**
* | output |
* | --- |
* | "The images you add replace the claim's current evidence." |
*
* @param {Missionclaim_Replacehint2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missionclaim_replacehint2 = /** @type {((inputs?: Missionclaim_Replacehint2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missionclaim_Replacehint2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missionclaim_replacehint2(inputs)
	return en_missionclaim_replacehint2(inputs)
});
export { missionclaim_replacehint2 as "missionClaim.replaceHint" }