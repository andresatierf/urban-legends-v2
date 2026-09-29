/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Standings_Emptybody1Inputs */

const en_standings_emptybody1 = /** @type {(inputs: Standings_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Teams appear here, ranked by points, once they are created.`)
};

const pt_standings_emptybody1 = /** @type {(inputs: Standings_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As equipas aparecem aqui, ordenadas por pontos, assim que forem criadas.`)
};

/**
* | output |
* | --- |
* | "Teams appear here, ranked by points, once they are created." |
*
* @param {Standings_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_emptybody1 = /** @type {((inputs?: Standings_Emptybody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_Emptybody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_emptybody1(inputs)
	return en_standings_emptybody1(inputs)
});
export { standings_emptybody1 as "standings.emptyBody" }